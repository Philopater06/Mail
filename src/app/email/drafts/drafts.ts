import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmailService } from '../email.service';
import { ComposeService } from '../../compose.service';
import { DraftEmail } from '../../models/email.model';

@Component({
  selector: 'app-drafts',
  templateUrl: './drafts.html',
  styleUrls: ['./drafts.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class DraftsComponent implements OnInit {
  protected readonly emailService = inject(EmailService);
  protected readonly composeService = inject(ComposeService);

  protected drafts = signal<DraftEmail[]>([]);
  protected loading = signal(true);

  ngOnInit() {
    this.loadDrafts();
  }

  loadDrafts() {
    this.loading.set(true);
    this.emailService.getDrafts().subscribe({
      next: (drafts) => {
        this.drafts.set(drafts);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load drafts:', err);
        this.loading.set(false);
      }
    });
  }

  openDraft(draft: DraftEmail) {
    this.composeService.open(draft);
  }

  deleteDraft(draftId: string, event: Event) {
    event.stopPropagation();
    if (confirm('Delete this draft?')) {
      this.emailService.deleteDraft(draftId).subscribe({
        next: () => {
          this.loadDrafts();
        },
        error: (err) => {
          console.error('Failed to delete draft:', err);
          alert('Failed to delete draft');
        }
      });
    }
  }

  formatTime(date: Date): string {
    const now = new Date();
    const draftDate = new Date(date);
    const diff = now.getTime() - draftDate.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 1) {
      return 'Just now';
    } else if (hours < 24) {
      return draftDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else {
      return draftDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  }
}
