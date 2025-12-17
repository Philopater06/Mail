import { Component, inject, signal } from '@angular/core';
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

export class Compose {
  protected readonly composeService = inject(ComposeService);
  private mailService = inject(MailService);
  private fb = inject(FormBuilder);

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

  composeForm = this.fb.group({
    receiverEmails: ['', [Validators.required, this.multipleEmailsValidator.bind(this)]],
    subject: ['', Validators.required],
    body: ['', Validators.required],
    priority: [2] // Default priority: Normal
  });

  selectedFiles: File[] = [];
  isSending = signal(false);

  onFileSelected(event: any): void {
    if (event.target.files) {
      this.selectedFiles = Array.from(event.target.files);
      console.log(`📎 ${this.selectedFiles.length} files selected`);
    }
  }

  close(): void {
    this.composeService.close();
  }

  onBackdropClick(event: MouseEvent): void {
    // Close only if clicking directly on the backdrop
    if ((event.target as HTMLElement).classList.contains('compose-backdrop')) {
      this.close();
    }
  }

  /**
   * Saves email as draft using backend endpoint: POST /draft/makeDraft/{userId}
   */
  saveDraft(): void {
    if (this.composeForm.invalid) {
      const errors = this.getFormErrors();
      alert("Please fix the following:\n" + errors.join('\n'));
      return;
    }
    
    const currentUserId = 1;
    const formValue = this.composeForm.value;

    // Split comma-separated emails into array
    const emailsArray = formValue.receiverEmails!.split(',').map(e => e.trim()).filter(e => e);

    const draftData = {
      receiverEmails: emailsArray,
      subject: formValue.subject,
      body: formValue.body,
      priority: formValue.priority ?? 2, // Default to Normal if not set
      isDraft: true
    };

    console.log('💾 Saving draft...');
    this.composeService.saveDraft(currentUserId, draftData, this.selectedFiles).subscribe({
      next: (response) => {
        console.log('✅ Draft saved successfully:', response);
        this.close();
        this.composeForm.reset();
        this.selectedFiles = [];
        alert("Draft saved successfully");
      },
      error: (error) => {
        console.error('❌ Error saving draft:', error);
        const errorMsg = typeof error.error === 'string' ? error.error : error.error?.message;
        alert(errorMsg || 'Failed to save draft.');
      }
    });
  }

  /**
   * Sends email immediately - First saves as draft, then sends it
   * Uses endpoints: POST /draft/makeDraft/{userId} + POST /mail/sendEmail/{userId}
   */
  sendEmail(): void {
    if (this.composeForm.invalid) {
      const errors = this.getFormErrors();
      alert("Please fix the following:\n" + errors.join('\n'));
      return;
    }

    if (this.isSending()) {
      return; // Prevent double sending
    }

    this.isSending.set(true);
    const currentUserId = 1;
    const formValue = this.composeForm.value;

    // Split comma-separated emails into array
    const emailsArray = formValue.receiverEmails!.split(',').map(e => e.trim()).filter(e => e);

    const emailData = {
      receiverEmails: emailsArray,
      subject: formValue.subject,
      body: formValue.body,
      priority: formValue.priority ?? 2, // Default to Normal if not set
      isDraft: true // Must be true initially, then converted to sent via sendEmail endpoint
    };

    console.log('📤 Sending email...');
    
    // First, create the draft
    this.composeService.saveDraft(currentUserId, emailData, this.selectedFiles).subscribe({
      next: (draftResponse: any) => {
        console.log('✅ Draft created:', draftResponse);
        
        // Extract mailId from response (assuming backend returns it)
        // Adjust based on actual backend response structure
        const mailId = draftResponse.mailId || draftResponse.id || draftResponse;
        
        if (typeof mailId === 'number') {
          // Now send the draft
          this.mailService.sendEmail(currentUserId, mailId).subscribe({
            next: (sendResponse) => {
              console.log('✅ Email sent successfully:', sendResponse);
              this.isSending.set(false);
              this.close();
              this.composeForm.reset();
              this.selectedFiles = [];
              alert("Email sent successfully!");
            },
            error: (sendError) => {
              console.error('❌ Error sending email:', sendError);
              this.isSending.set(false);
              alert('Failed to send email: ' + (sendError.error?.message || sendError.message));
            }
          });
        } else {
          console.log('✅ Email sent directly (draft not required)');
          this.isSending.set(false);
          this.close();
          this.composeForm.reset();
          this.selectedFiles = [];
          alert("Email sent successfully!");
        }
      },
      error: (error) => {
        console.error('❌ Error creating draft for sending:', error);
        this.isSending.set(false);
        const errorMsg = typeof error.error === 'string' ? error.error : error.error?.message;
        alert(errorMsg || 'Failed to send email.');
      }
    });
  }

  /**
   * Helper method to get human-readable form errors
   */
  private getFormErrors(): string[] {
    const errors: string[] = [];
    
    if (this.composeForm.get('receiverEmails')?.hasError('required')) {
      errors.push('- Recipients are required');
    }
    if (this.composeForm.get('receiverEmails')?.hasError('invalidEmail')) {
      errors.push('- One or more email addresses are invalid');
    }
    if (this.composeForm.get('subject')?.hasError('required')) {
      errors.push('- Subject is required');
    }
    if (this.composeForm.get('body')?.hasError('required')) {
      errors.push('- Message body is required');
    }
    
    return errors.length > 0 ? errors : ['- Please fill in all required fields'];
  }
}
