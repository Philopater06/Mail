import { Component, inject, signal, effect, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComposeService } from '../Services/compose.service';
import { MailService } from '../Services/mail.service';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';

@Component({
  selector: 'app-compose',
  standalone: true,
  templateUrl: './compose.html',
  styleUrls: ['./compose.css'],
  imports: [CommonModule, ReactiveFormsModule]
})
export class Compose implements OnInit {
  protected readonly composeService = inject(ComposeService);
  private mailService = inject(MailService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  // Form definition
  composeForm = this.fb.group({
    receiverEmails: ['', [Validators.required, this.multipleEmailsValidator.bind(this)]],
    subject: ['', Validators.required],
    body: ['', Validators.required],
    priority: [2]
  });

  selectedFiles: File[] = [];
  isSending = signal(false);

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
  }

  ngOnInit(): void {
    // Initial check if opened with a recipient
    const initialRecipient = this.composeService.recipientEmail();
    if (initialRecipient) {
      this.composeForm.patchValue({ receiverEmails: initialRecipient }, { emitEvent: false });
    }
  }

  // --- VALIDATORS & HANDLERS ---

  multipleEmailsValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const emails = control.value.split(',').map((e: string) => e.trim());
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    for (const email of emails) {
      if (email && !emailPattern.test(email)) return { invalidEmail: true };
    }
    return null;
  }

  onFileSelected(event: any): void {
    if (event.target.files) {
      this.selectedFiles = Array.from(event.target.files);
    }
  }

  close(): void {
    this.composeService.close();
    // Optional: Reset form on close to prevent "ghost" data when opening next time
    this.composeForm.reset({ priority: 2 });
    this.selectedFiles = [];
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('compose-backdrop')) {
      this.close();
    }
  }

  // --- BACKEND ACTIONS ---

  saveDraft(): void {
    if (this.composeForm.invalid) {
      alert("Please fix the errors:\n" + this.getFormErrors().join('\n'));
      return;
    }
    const currentUserId = 1;
    const formValue = this.composeForm.value;
    const emailsArray = formValue.receiverEmails!.split(',').map(e => e.trim()).filter(e => e);

    const draftData = {
      receiverEmails: emailsArray,
      subject: formValue.subject,
      body: formValue.body,
      priority: formValue.priority ?? 2,
      isDraft: true
    };

    this.composeService.saveDraft(currentUserId, draftData, this.selectedFiles).subscribe({
      next: () => {
        alert("Draft saved successfully");
        this.close();
      },
      error: (err) => alert('Failed to save draft.')
    });
  }

  sendEmail(): void {
    if (this.composeForm.invalid || this.isSending()) return;

    this.isSending.set(true);
    const currentUserId = 1;
    const formValue = this.composeForm.value;
    const emailsArray = formValue.receiverEmails!.split(',').map(e => e.trim()).filter(e => e);

    const emailData = {
      receiverEmails: emailsArray,
      subject: formValue.subject,
      body: formValue.body,
      priority: formValue.priority ?? 2,
      isDraft: true
    };

    this.composeService.saveDraft(currentUserId, emailData, this.selectedFiles).subscribe({
      next: (draftResponse: any) => {
        const mailId = draftResponse.mailId || draftResponse.id || draftResponse;
        if (typeof mailId === 'number') {
          this.mailService.sendEmail(currentUserId, mailId).subscribe({
            next: () => {
              this.isSending.set(false);
              alert("Email sent successfully!");
              this.close();
            },
            error: () => this.isSending.set(false)
          });
        }
      },
      error: () => this.isSending.set(false)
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