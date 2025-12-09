import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EmailService } from '../email/email.service';
import { ComposeService } from '../compose.service';
import { effect } from '@angular/core';
import { 
  ComposeEmailRequest, 
  EmailPriority, 
  Attachment 
} from '../models/email.model';

@Component({
  selector: 'app-compose',
  templateUrl: './compose.html',
  styleUrls: ['./compose.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, CommonModule],
})
export class ComposeComponent {
  protected readonly composeService = inject(ComposeService);
  protected readonly emailService = inject(EmailService);

  // Email data
  protected subject = signal('');
  protected body = signal('');
  protected recipients = signal('');
  protected cc = signal('');
  protected bcc = signal('');
  protected priority = signal(EmailPriority.NORMAL);
  protected attachments = signal<Attachment[]>([]);
  
  // UI state
  protected showCc = signal(false);
  protected showBcc = signal(false);
  protected isSending = signal(false);
  protected uploadingFiles = signal(false);

  // Priority options for dropdown
  protected readonly EmailPriority = EmailPriority;
  protected readonly priorityOptions = [
    { value: EmailPriority.URGENT, label: 'Urgent', color: '#d93025' },
    { value: EmailPriority.HIGH, label: 'High', color: '#f9ab00' },
    { value: EmailPriority.NORMAL, label: 'Normal', color: '#1a73e8' },
    { value: EmailPriority.LOW, label: 'Low', color: '#5f6368' }
  ];

  constructor() {
    effect(() => {
      const draft = this.composeService.draftEmail();
      if (draft) {
        this.subject.set(draft.subject || '');
        this.body.set(draft.body || '');
        this.recipients.set(draft.recipients?.join(', ') || '');
        this.cc.set(draft.cc?.join(', ') || '');
        this.bcc.set(draft.bcc?.join(', ') || '');
        this.priority.set(draft.priority || EmailPriority.NORMAL);
        this.attachments.set(draft.attachments || []);
        
        if (draft.cc && draft.cc.length > 0) this.showCc.set(true);
        if (draft.bcc && draft.bcc.length > 0) this.showBcc.set(true);
      }
    });
  }

  /**
   * Send email
   */
  async send() {
    if (!this.recipients() || !this.subject()) {
      alert('Please fill in recipients and subject');
      return;
    }

    this.isSending.set(true);

    const emailData: ComposeEmailRequest = {
      subject: this.subject(),
      body: this.body(),
      recipients: this.parseEmailList(this.recipients()),
      cc: this.cc() ? this.parseEmailList(this.cc()) : undefined,
      bcc: this.bcc() ? this.parseEmailList(this.bcc()) : undefined,
      attachments: this.attachments().map(a => a.file!).filter(f => f),
      priority: this.priority()
    };

    this.emailService.sendEmail(emailData).subscribe({
      next: () => {
        this.isSending.set(false);
        this.composeService.close();
        this.resetForm();
      },
      error: (err) => {
        console.error('Failed to send email:', err);
        alert('Failed to send email. Please try again.');
        this.isSending.set(false);
      }
    });
  }

  /**
   * Save as draft
   */
  saveDraft() {
    if (!this.subject() && !this.body() && !this.recipients()) {
      return;
    }

    const draftData = {
      subject: this.subject(),
      body: this.body(),
      recipients: this.parseEmailList(this.recipients()),
      cc: this.cc() ? this.parseEmailList(this.cc()) : undefined,
      bcc: this.bcc() ? this.parseEmailList(this.bcc()) : undefined,
      attachments: this.attachments(),
      priority: this.priority()
    };

    this.emailService.saveDraft(draftData).subscribe({
      next: () => {
        console.log('Draft saved');
      },
      error: (err) => {
        console.error('Failed to save draft:', err);
      }
    });
  }

  /**
   * Close compose window
   */
  close() {
    if (this.subject() || this.body() || this.recipients()) {
      const confirmClose = confirm('Save as draft before closing?');
      if (confirmClose) {
        this.saveDraft();
      }
    }
    this.composeService.close();
    this.resetForm();
  }

  /**
   * Handle file selection for attachments
   */
  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.uploadingFiles.set(true);
      const files = Array.from(input.files);
      
      // Upload each file
      const uploadPromises = files.map(file => 
        this.emailService.uploadAttachment(file).toPromise()
      );

      Promise.all(uploadPromises).then(attachments => {
        const validAttachments = attachments.filter(a => a) as Attachment[];
        this.attachments.update(current => [...current, ...validAttachments]);
        this.uploadingFiles.set(false);
        
        // Reset input
        input.value = '';
      }).catch(err => {
        console.error('Failed to upload attachments:', err);
        alert('Failed to upload some attachments');
        this.uploadingFiles.set(false);
      });
    }
  }

  /**
   * Remove attachment
   */
  removeAttachment(attachmentId: string) {
    this.attachments.update(current => 
      current.filter(a => a.id !== attachmentId)
    );
    
    // If attachment was already uploaded to server, delete it
    this.emailService.deleteAttachment(attachmentId).subscribe({
      error: (err) => console.error('Failed to delete attachment:', err)
    });
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Toggle CC field
   */
  toggleCc() {
    this.showCc.set(!this.showCc());
  }

  /**
   * Toggle BCC field
   */
  toggleBcc() {
    this.showBcc.set(!this.showBcc());
  }

  /**
   * Parse comma-separated email list
   */
  private parseEmailList(emailString: string): string[] {
    return emailString
      .split(',')
      .map(email => email.trim())
      .filter(email => email.length > 0);
  }

  /**
   * Reset form
   */
  private resetForm() {
    this.subject.set('');
    this.body.set('');
    this.recipients.set('');
    this.cc.set('');
    this.bcc.set('');
    this.priority.set(EmailPriority.NORMAL);
    this.attachments.set([]);
    this.showCc.set(false);
    this.showBcc.set(false);
  }
}
