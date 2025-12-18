import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LabelService } from '../../Services/label.service';
import { Mail, User } from '../../Services/mail.service';

@Component({
  selector: 'app-label-list',
  standalone: true,
  templateUrl: './list.html',
  styleUrls: ['./list.css'],
  imports: [CommonModule, RouterModule]
})
export class LabelListComponent implements OnInit {
  private labelService = inject(LabelService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mails: Mail[] = [];
  isLoading = true;
  labelName = '';
  userId = 1;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const labelName = params.get('labelName');
      if (labelName) {
        this.labelName = labelName;
        this.loadMails();
      }
    });
  }

  loadMails() {
    this.isLoading = true;
    console.log('Loading mails for label:', this.labelName);
    this.labelService.getMailsByLabel(this.userId, this.labelName).subscribe({
      next: (mails) => {
        console.log('Received mails:', mails);
        console.log('Mails length:', mails?.length);
        console.log('Mails array:', JSON.stringify(mails));
        this.mails = Array.isArray(mails) ? mails : [];
        this.isLoading = false;
        this.cdr.detectChanges();
        console.log('After assignment - mails.length:', this.mails.length);
        console.log('After assignment - isLoading:', this.isLoading);
      },
      error: (err) => {
        console.error('Error loading mails for label:', err);
        alert('Failed to load emails: ' + (err.error || err.message));
        this.mails = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openEmail(mailId: number) {
    this.router.navigate(['/email/label', this.labelName, mailId]);
  }

  getDisplayUser(mail: Mail): string {
    // Labels can contain emails from both sent and received
    // Show sender name for received emails, receiver name for sent emails
    if (mail.sender?.email === 'youremail@example.com') {
      // This is a sent email - show receiver
      const receiverName = mail.receivers?.[0]?.fullName || mail.receivers?.[0]?.email || 'No Receiver';
      return `To: ${receiverName}`;
    }
    // This is a received email - show sender
    return mail.sender?.fullName || mail.sender?.email || 'Unknown Sender';
  }

  getPriorityStyle(priority: number) {
    switch(priority) {
      case 1: return { backgroundColor: '#4caf50' };
      case 2: return { backgroundColor: '#2196f3' };
      case 3: return { backgroundColor: '#ff9800' };
      case 4: return { backgroundColor: '#f44336' };
      default: return { backgroundColor: '#9e9e9e' };
    }
  }
}
