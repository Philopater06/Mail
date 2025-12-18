import { Component, inject,effect, signal, OnDestroy, OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComposeService } from '../Services/compose.service';
import { MailService } from '../Services/mail.service';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-compose',
  standalone: true,
  templateUrl: './compose.html',
  styleUrls: ['./compose.css'],
  imports: [CommonModule, ReactiveFormsModule]
})

export class Compose implements OnInit, OnDestroy {
  protected readonly composeService = inject(ComposeService);
  private mailService = inject(MailService);
  private fb = inject(FormBuilder);



  // Auto-save state
  private autoSaveSubject = new Subject<void>();
  protected currentDraftId: number | null = null;
  private hasUnsavedChanges = false;
  autoSaveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  lastSavedTime = signal<string | null>(null);


  constructor() {
     /**
     * REACTIVE PREFILL LOGIC
     * Using effect in constructor to ensure it catches the very first signal update.
     */
    effect(() => {
      const isOpen = this.composeService.isOpen();
      const recipient = this.composeService.recipientEmail();

      if (isOpen && recipient) {
        // Use setTimeout to push the form update to the next tick,
        // ensuring the Reactive Form is fully ready to be patched.
        setTimeout(() => {
          const current = (this.composeForm.value.receiverEmails ?? '').trim();
          const next = recipient.trim();

          const list = current
            ? current.split(',').map(e => e.trim()).filter(e => e)
            : [];

          if (!list.includes(next)) {
            list.push(next);
          }

          const updated = list.join(', ');
          
          this.composeForm.patchValue({ 
            receiverEmails: updated 
          }, { emitEvent: false });
          
          this.cdr.detectChanges();
        });
      }
    });

    effect(() => {
      const draft = this.composeService.editingDraft();
      
      // If a draft exists in the signal, load it
      if (draft) {
        // We can use untracked() if we want to be very safe, 
        // but simple usage is fine here since loadDraftForEditing doesn't read other signals
        this.loadDraftForEditing(draft);
      } else {
        // If draft is null (e.g. user clicked "Compose" for new email), reset the form
        // Wrap in setTimeout to avoid "ExpressionChangedAfterItHasBeenChecked" errors during change detection
        setTimeout(() => this.resetForm(), 0); 
      }
    });
  }
  // Custom validator for multiple comma-separated emails
  multipleEmailsValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    
    const emails = control.value.split(',').map((e: string) => e.trim());
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    for (const email of emails) {
      if (email && !emailPattern.test(email)) {
        return { invalidEmail: true };
      }
    }
    
    return null;
  }

  private cdr = inject(ChangeDetectorRef);

  // Form definition
  composeForm = this.fb.group({
    receiverEmails: ['', [Validators.required, this.multipleEmailsValidator.bind(this)]],
    subject: [''],
    body: [''],
    priority: [2]
  });

  selectedFiles: File[] = [];
  isSending = signal(false);

  ngOnInit(): void {
        // Initial check if opened with a recipient
    const initialRecipient = this.composeService.recipientEmail();
    if (initialRecipient) {
      this.composeForm.patchValue({ receiverEmails: initialRecipient }, { emitEvent: false });
    }
    // Set up auto-save with 0.5-second debounce
    this.autoSaveSubject.pipe(
      debounceTime(500),
      // distinctUntilChanged()
    ).subscribe(() => {
      this.performAutoSave();
    });

    // Listen to form changes
    this.composeForm.valueChanges.subscribe(() => {
      // Only mark as unsaved if we have an active draft ID or actual content
      // This prevents the "reset" from immediately triggering an "unsaved" state
      if (this.composeForm.dirty) {
        this.hasUnsavedChanges = true;
        this.triggerAutoSave();
      }
    });

    // // Check if editing existing draft
    // const editingDraft = this.composeService.editingDraft();
    // if (editingDraft) {
    //   this.loadDraftForEditing(editingDraft);
    // }
  }

  private loadDraftForEditing(draft: any): void {
    console.log('📝 Loading draft for editing:', draft);
    
    // Set the draft ID
    this.currentDraftId = draft.mailId;

    // Populate form with draft data
    const receiversEmails = draft.receivers?.map((r: any) => r.email).join(', ') || '';
    
    this.composeForm.patchValue({
      receiverEmails: receiversEmails,
      subject: draft.subject || '',
      body: draft.body || '',
      priority: draft.priority || 2
    });

    // Clear selected files since attachments are already saved in the draft
    // User can add new files if needed, but we don't want to re-upload existing ones
    this.selectedFiles = [];
    
    this.hasUnsavedChanges = false;
    this.autoSaveStatus.set('idle');
  }

  ngOnDestroy(): void {
    this.autoSaveSubject.complete();
  }

  /**
   * Trigger auto-save (debounced)
   */
  private triggerAutoSave(): void {
    this.autoSaveSubject.next();
  }

  /**
   * Check if form has any content worth saving
   */
  private hasContent(): boolean {
    const formValue = this.composeForm.value;
    return !!(
      (formValue.receiverEmails && formValue.receiverEmails.trim()) ||
      (formValue.subject && formValue.subject.trim()) ||
      (formValue.body && formValue.body.trim()) ||
      this.selectedFiles.length > 0
    );
  }

  /**
   * Perform auto-save operation
   */
  private performAutoSave(): void {
    if (!this.hasContent() || this.isSending()) {
      return;
    }

    this.autoSaveStatus.set('saving');
    const currentUserId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;
    const formValue = this.composeForm.value;

    // Prepare email data with optional fields
    const emailsArray = formValue.receiverEmails 
      ? formValue.receiverEmails.split(',').map((e: string) => e.trim()).filter((e: string) => e)
      : [];

    const draftData = {
      receiverEmails: emailsArray.length > 0 ? emailsArray : undefined,
      subject: formValue.subject || undefined,
      body: formValue.body || undefined,
      priority: formValue.priority ?? 2,
      isDraft: true
    };

    console.log('💾 Auto-saving draft...', { draftId: this.currentDraftId, data: draftData });

    if (this.currentDraftId) {
      // Update existing draft - only send files if there are NEW files to add
      // Empty array means no new files, backend will preserve existing attachments
      this.composeService.editDraft(currentUserId, this.currentDraftId, draftData, this.selectedFiles).subscribe({
        next: (response) => {
          console.log('✅ Draft updated:', response);
          this.autoSaveStatus.set('saved');
          this.hasUnsavedChanges = false;
          this.updateLastSavedTime();
          // Clear selected files after successful save to prevent duplication
          this.selectedFiles = [];
          this.composeService.notifyRefresh();
        },
        error: (error) => {
          console.error('❌ Error updating draft:', error);
          this.autoSaveStatus.set('error');
        }
      });
    } else {
      // Create new draft
      this.composeService.saveDraft(currentUserId, draftData, this.selectedFiles).subscribe({
        next: (response: any) => {
          console.log('✅ Draft created:', response);
          this.currentDraftId = response.mailId || response.id;
          this.autoSaveStatus.set('saved');
          this.hasUnsavedChanges = false;
          this.updateLastSavedTime();
          // Clear selected files after successful save to prevent duplication
          this.selectedFiles = [];
          this.composeService.notifyRefresh();
        },
        error: (error) => {
          console.error('❌ Error creating draft:', error);
          this.autoSaveStatus.set('error');
        }
      });
    }
  }

  private updateLastSavedTime(): void {
    const now = new Date();
    this.lastSavedTime.set(now.toLocaleTimeString());
  }

  onFileSelected(event: any): void {
    if (event.target.files) {
      this.selectedFiles = Array.from(event.target.files);
      console.log(`📎 ${this.selectedFiles.length} files selected`);
      this.hasUnsavedChanges = true;
      this.triggerAutoSave(); // Auto-save when files are attached
    }
  }

  close(): void {
    if (this.hasUnsavedChanges && this.hasContent()) {
      const confirmed = confirm('You have unsaved changes. Do you want to save before closing?');
      if (confirmed) {
        this.performAutoSave();
        // relod the page after saving
      }
    }
    this.resetForm();
    this.composeService.close();
  }

  private resetForm(): void {
    this.composeForm.reset({ priority: 2 });
    this.selectedFiles = [];
    this.currentDraftId = null;
    this.hasUnsavedChanges = false;
    this.autoSaveStatus.set('idle');
    this.lastSavedTime.set(null);
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('compose-backdrop')) {
      this.close();
    }
  }

  /**
   * Validates if all required fields are filled for sending
   */
  private validateForSending(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const formValue = this.composeForm.value;

    if (!formValue.receiverEmails || !formValue.receiverEmails.trim()) {
      errors.push('- Recipients are required');
    } else if (this.composeForm.get('receiverEmails')?.hasError('invalidEmail')) {
      errors.push('- One or more email addresses are invalid');
    }

    // Subject and body are now optional - can be empty

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Sends email - validates first, offers to update draft if invalid
   */
  sendEmail(): void {
    const validation = this.validateForSending();
    
    if (!validation.isValid) {
      const message = "Cannot send email. Missing required fields:\n" + validation.errors.join('\n') + "\n\nWould you like to save as draft and complete it later?";
      const shouldSaveDraft = confirm(message);
      
      if (shouldSaveDraft) {
        this.performAutoSave();
      }
      return;
    }

    if (this.isSending()) {
      return; // Prevent double sending
    }

    this.isSending.set(true);
    const currentUserId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;
    const formValue = this.composeForm.value;

    // Split comma-separated emails into array
    const emailsArray = formValue.receiverEmails!.split(',').map((e: string) => e.trim()).filter((e: string) => e);

    const emailData = {
      receiverEmails: emailsArray,
      subject: formValue.subject,
      body: formValue.body,
      priority: formValue.priority ?? 2,
      isDraft: true
    };

    console.log('📤 Sending email...');
    
    // Use existing draft if available, otherwise create new one
    if (this.currentDraftId) {
      // Update draft first, then send
      this.composeService.editDraft(currentUserId, this.currentDraftId, emailData, this.selectedFiles).subscribe({
        next: () => {
          this.sendDraftEmail(currentUserId, this.currentDraftId!);
        },
        error: (error) => {
          console.error('❌ Error updating draft for sending:', error);
          this.isSending.set(false);
          alert('Failed to send email: ' + (error.error?.message || error.message));
        }
      });
    } else {
      // Create draft first, then send
      this.composeService.saveDraft(currentUserId, emailData, this.selectedFiles).subscribe({
        next: (draftResponse: any) => {
          console.log('✅ Draft created:', draftResponse);
          const mailId = draftResponse.mailId || draftResponse.id;
          
          if (typeof mailId === 'number') {
            this.sendDraftEmail(currentUserId, mailId);
          } else {
            console.error('Invalid mailId received:', draftResponse);
            this.isSending.set(false);
            alert('Failed to send email: Invalid response from server');
          }
        },
        error: (error) => {
          console.error('❌ Error creating draft for sending:', error);
          this.isSending.set(false);
          alert('Failed to send email: ' + (error.error?.message || error.message));
        }
      });
    }
  }

  private sendDraftEmail(userId: number, mailId: number): void {
    this.mailService.sendEmail(userId, mailId).subscribe({
      next: (sendResponse) => {
        console.log('✅ Email sent successfully:', sendResponse);
        this.isSending.set(false);
        this.resetForm();
        this.close();
        this.composeService.notifyRefresh();
        alert("Email sent successfully!");
        
      },
      error: (sendError) => {
        console.error('❌ Error sending email:', sendError);
        this.isSending.set(false);
        alert('Failed to send email: ' + (sendError.error?.message || sendError.message));
      }
    });
  }
    private getFormErrors(): string[] {
    const errors: string[] = [];
    const ctrl = this.composeForm.get('receiverEmails');
    if (ctrl?.hasError('required')) errors.push('- Recipients are required');
    if (ctrl?.hasError('invalidEmail')) errors.push('- Invalid email address');
    if (this.composeForm.get('subject')?.hasError('required')) errors.push('- Subject is required');
    if (this.composeForm.get('body')?.hasError('required')) errors.push('- Message is required');
    return errors;
  }
}