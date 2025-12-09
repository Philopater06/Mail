import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmailService } from '../email.service';
import { ComposeService } from '../../compose.service';
import { Email, EmailPriority } from '../../models/email.model';
import { switchMap, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-detail',
  imports: [AsyncPipe, RouterLink, CommonModule],
  templateUrl: './detail.html',
  styleUrls: ['./detail.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private emailService = inject(EmailService);
  private composeService = inject(ComposeService);

  protected currentEmailId = signal<string>('');
  protected readonly EmailPriority = EmailPriority;

  email: Observable<Email | undefined> = this.route.params.pipe(
    switchMap(params => {
      this.currentEmailId.set(params['id']);
      return this.emailService.getEmailById(params['id']);
    }),
    tap(email => {
      // Mark as read when opened
      if (email && !email.isRead) {
        this.emailService.markAsRead([email.id], true).subscribe();
      }
    })
  );

  /**
   * Toggle star status
   */
  toggleStar() {
    const emailId = this.currentEmailId();
    if (emailId) {
      this.emailService.getEmailById(emailId).subscribe(email => {
        if (email) {
          this.emailService.toggleStar([emailId], !email.isStarred).subscribe({
            next: () => {
              // Reload email to show updated star status
              this.email = this.emailService.getEmailById(emailId);
            },
            error: (err) => console.error('Failed to toggle star:', err)
          });
        }
      });
    }
  }

  /**
   * Delete email
   */
  deleteEmail() {
    if (!confirm('Move this email to trash?')) {
      return;
    }

    const emailId = this.currentEmailId();
    if (emailId) {
      this.emailService.deleteEmails([emailId]).subscribe({
        next: () => {
          this.router.navigate(['/inbox']);
        },
        error: (err) => {
          console.error('Failed to delete email:', err);
          alert('Failed to delete email');
        }
      });
    }
  }

  /**
   * Reply to email
   */
  reply() {
    this.emailService.getEmailById(this.currentEmailId()).subscribe(email => {
      if (email) {
        this.composeService.open({
          recipients: [email.senderEmail],
          subject: 'Re: ' + email.subject,
          body: '\n\n---\nOn ' + this.formatTimestamp(email.timestamp) + ', ' + email.sender + ' wrote:\n> ' + email.body.split('\n').join('\n> ')
        });
      }
    });
  }

  /**
   * Download attachment
   */
  downloadAttachment(attachmentId: string) {
    this.emailService.downloadAttachment(attachmentId).subscribe({
      next: (blob) => {
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'attachment';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Failed to download attachment:', err);
        alert('Failed to download attachment');
      }
    });
  }

  /**
   * Format timestamp for display
   */
  formatTimestamp(timestamp: Date): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 24) {
      return date.toLocaleString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } else if (hours < 168) { // Less than a week
      return date.toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    }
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
   * Get priority color
   */
  getPriorityColor(priority: EmailPriority): string {
    switch (priority) {
      case EmailPriority.URGENT: return '#d93025';
      case EmailPriority.HIGH: return '#f9ab00';
      case EmailPriority.NORMAL: return '#1a73e8';
      case EmailPriority.LOW: return '#5f6368';
      default: return '#5f6368';
    }
  }

  /**
   * Get priority label
   */
  getPriorityLabel(priority: EmailPriority): string {
    switch (priority) {
      case EmailPriority.URGENT: return 'Urgent';
      case EmailPriority.HIGH: return 'High';
      case EmailPriority.NORMAL: return 'Normal';
      case EmailPriority.LOW: return 'Low';
      default: return 'Normal';
    }
  }
}
