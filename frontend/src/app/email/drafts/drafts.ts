import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MailService, Mail } from '../../Services/mail.service';
import { ComposeService } from '../../Services/compose.service';

@Component({
  selector: 'app-drafts',
  standalone: true,
  templateUrl: './drafts.html',
  styleUrls: ['./drafts.css'],
  imports: [CommonModule]
})
export class DraftsComponent implements OnInit {
  private mailService = inject(MailService);
  private composeService = inject(ComposeService);
  private router = inject(Router);

  drafts: Mail[] = [];
  isLoading = false;
  currentUserId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!, 10) : 1;
  editingDraftId: number | null = null;

  ngOnInit(): void {
    this.loadDrafts();
  }

  loadDrafts(): void {
    this.isLoading = true;
    this.mailService.paginateBySearch(this.currentUserId, 'draft', '', { method: 'byDate', sortBy: 'desc' }, 1)
      .subscribe({
        next: (response) => {
          this.drafts = response.mails;
          this.isLoading = false;
          console.log('📧 Drafts loaded:', this.drafts);
        },
        error: (error) => {
          console.error('❌ Error loading drafts:', error);
          this.isLoading = false;
        }
      });
  }

  openDraft(draft: Mail): void {
    // Open compose window with the draft for editing
    this.composeService.openWithDraft(draft);
  }

  editDraft(draft: Mail, event: Event): void {
    event.stopPropagation();
    this.composeService.openWithDraft(draft);
  }

  deleteDraft(draftId: number, event: Event): void {
    event.stopPropagation();
    
    if (confirm('Are you sure you want to delete this draft?')) {
      this.mailService.deleteEmail(this.currentUserId, draftId).subscribe({
        next: () => {
          console.log('✅ Draft deleted');
          this.loadDrafts();
        },
        error: (error) => {
          console.error('❌ Error deleting draft:', error);
          alert('Failed to delete draft');
        }
      });
    }
  }
  sendDraft(draft: Mail, event: Event): void {
    event.stopPropagation();
    if (confirm('Send this email?')) {
      this.mailService.sendEmail(this.currentUserId, draft.mailId).subscribe({
        next: () => {
          console.log('✅ Email sent');
          alert('Email sent successfully!');
          this.loadDrafts();
        },
        error: (error) => {
          console.error('❌ Error sending email:', error);
          const backendMessage = error.error || error.message || 'Unknown error occurred';
          alert(backendMessage);
        }
      });
    }
  }

  getRecipientsText(draft: Mail): string {
    if (!draft.receivers || draft.receivers.length === 0) {
      return '(No recipients)';
    }
    return draft.receivers.map(r => r.email).join(', ');
  }

  getPreviewText(draft: Mail): string {
    if (!draft.body || draft.body.trim() === '') {
      return '(No content)';
    }
    return draft.body.substring(0, 100) + (draft.body.length > 100 ? '...' : '');
  }

  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  }

  getPriorityLabel(priority: number): string {
    switch(priority) {
      case 1: return 'Low';
      case 2: return 'Normal';
      case 3: return 'High';
      case 4: return 'Urgent';
      default: return 'Normal';
    }
  }

  getPriorityClass(priority: number): string {
    switch(priority) {
      case 1: return 'priority-low';
      case 2: return 'priority-normal';
      case 3: return 'priority-high';
      case 4: return 'priority-urgent';
      default: return 'priority-normal';
    }
  }
}

