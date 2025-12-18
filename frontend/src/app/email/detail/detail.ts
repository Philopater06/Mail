import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MailService, Mail, User } from '../../Services/mail.service';
import { TrashService } from '../../Services/trash.service';
import { ComposeService } from '../../Services/compose.service';
import { timeout, catchError, of } from 'rxjs';

@Component({
  selector: 'app-detail',
  standalone: true,
  templateUrl: './detail.html',
  styleUrls: ['./detail.css'],
  imports: [CommonModule]
})
export class DetailComponent implements OnInit {
  private mailService = inject(MailService);
  private trashService = inject(TrashService);
  private composeService = inject(ComposeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  email: Mail | null = null;
  isLoading = true;
  currentFolder = 'inbox';

  readonly userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;

  ngOnInit() {
    // Get email ID from route params
    this.route.paramMap.subscribe(params => {
      const emailId = params.get('id');
      const mailbox = params.get('mailbox');
      
      if (emailId) {
        this.currentFolder = mailbox || 'inbox';
        this.loadEmailDetails(parseInt(emailId));
      }
    });
  }

  /**
   * Loads email by searching through all emails
   * In a real app, you'd have a backend endpoint like GET /mail/detail/{mailId}
   */
  loadEmailDetails(mailId: number) {
    this.isLoading = true;
    
    // Search through first 3 pages only to prevent infinite loading
    this.searchForEmail(mailId, 1, 3);
  }

  private searchForEmail(mailId: number, page: number, maxPages: number = 3) {
    // Prevent infinite searching - stop after maxPages
    if (page > maxPages) {
      this.email = null;
      this.isLoading = false;
      console.log('❌ Email not found in first', maxPages, 'pages');
      return;
    }

    console.log(`🔍 Searching for email ${mailId} on page ${page}/${maxPages}`);

    this.mailService.paginateBySearch(
      this.userId,
      this.currentFolder,
      '',
      { method: 'byDate', sortBy: 'desc' },
      page
    ).pipe(
      timeout(5000), // 5 second timeout per request
      catchError(err => {
        console.error('❌ Request timeout or error:', err);
        return of(null);
      })
    ).subscribe({
      next: (data) => {
        if (!data) {
          // Timeout or error occurred
          this.email = null;
          this.isLoading = false;
          this.cdr.detectChanges(); // Force UI update
          alert('Failed to load email. Please check if backend is running on http://localhost:8081');
          return;
        }

        const foundEmail = data.mails.find(m => m.mailId === mailId);
        
        if (foundEmail) {
          this.email = foundEmail;
          this.isLoading = false;
          console.log('✅ Email details loaded:', this.email);
          console.log('📎 Attachments:', this.email.attachments);
          console.log('📎 Attachments count:', this.email.attachments?.length || 0);
          this.cdr.detectChanges(); // Force UI update
        } else if (page < data.totalPages && page < maxPages) {
          // Try next page (up to maxPages)
          this.searchForEmail(mailId, page + 1, maxPages);
        } else {
          // Email not found
          this.email = null;
          this.isLoading = false;
          console.log('❌ Email not found');
          this.cdr.detectChanges(); // Force UI update
        }
      },
      error: (err) => {
        console.error('❌ Error loading email details:', err);
        this.email = null;
        this.isLoading = false;
        this.cdr.detectChanges(); // Force UI update
        alert('Error loading email: ' + (err.message || 'Unknown error'));
      }
    });
  }

  /**
   * Move email to trash and navigate back
   */
  moveToTrash() {
    if (!this.email) return;

    this.trashService.moveToTrash(this.userId, this.email.mailId).subscribe({
      next: () => {
        console.log('✅ Email moved to trash');
        this.router.navigate([`/folder/${this.currentFolder}`]);
      },
      error: (err) => {
        console.error('❌ Error moving to trash:', err);
      }
    });
  }



  editDraft() {
  if (!this.email) return;

  console.log('✏️ Opening draft for editing:', this.email.mailId);
  
  // We assume your ComposeService has a method to set the signal 
  // and open the modal (e.g., openDraft, setDraft, or similar).
  // This triggers the effect() in your Compose component.
  this.composeService.openWithDraft(this.email);
}

  /**
   * Delete email permanently
   */
  deleteEmail() {
    if (!this.email) return;

    if (confirm('Are you sure you want to permanently delete this email?')) {
      this.mailService.deleteEmail(this.userId, this.email.mailId).subscribe({
        next: () => {
          console.log('✅ Email deleted permanently');
          this.router.navigate([`/folder/${this.currentFolder}`]);
        },
        error: (err) => {
          console.error('❌ Error deleting email:', err);
        }
      });
    }
  }

  deleteDraft() {
    if (!this.email) return;

    if (confirm('Are you sure you want to permanently delete this draft?')) {
      this.mailService.deleteDraft(this.userId, this.email.mailId).subscribe({
        next: () => {
          console.log('✅ Draft deleted permanently');
          this.router.navigate([`/folder/${this.currentFolder}`]);
        },
        error: (err) => {
          console.error('❌ Error deleting draft:', err);
        }
      });
    }
  }

  /**
   * Restore email from trash
   */
  restoreFromTrash() {
    if (!this.email) return;

    this.trashService.restoreFromTrash(this.userId, this.email.mailId).subscribe({
      next: () => {
        console.log('✅ Email restored from trash');
        this.router.navigate([`/folder/${this.currentFolder}`]);
      },
      error: (err) => {
        console.error('❌ Error restoring from trash:', err);
      }
    });
  }

  /**
   * Send draft email
   */
  sendDraft() {
    if (!this.email) return;

    if (confirm('Send this email?')) {
      this.mailService.sendEmail(this.userId, this.email.mailId).subscribe({
        next: () => {
          console.log('✅ Draft sent successfully');
          alert("Email sent successfully!");
          this.router.navigate(['/folder/sent']);
        },
        error: (err) => {
          console.error('❌ Error sending draft:', err);
          const backendMessage = err.error || err.message || 'Unknown error occurred';
          
          alert(backendMessage); 
        }
      });
    }
  }

  /**
   * Navigate back to list
   */
  goBack() {
    this.router.navigate([`/folder/${this.currentFolder}`]);
     this.cdr.detectChanges();
  }

  getPriorityLabel(priority: number): string {
    switch(priority) {
      case 1: return 'Low';
      case 2: return 'Normal';
      case 3: return 'High';
      case 4: return 'Urgent';
      default: return 'Unknown';
    }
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

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  getInitial(name?: string): string {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  }

  getReceiversList(receivers?: User[]): string {
    if (!receivers || receivers.length === 0) return 'No recipients';
    return receivers.map(r => r.email).join(', ');
  }

  downloadAttachment(attachment: any) {
    if (!attachment || !attachment.id) {
      console.error('Invalid attachment');
      return;
    }

    // Call backend to download attachment
    this.mailService.downloadAttachment(this.userId, attachment.id).subscribe({
      next: (blob) => {
        // Create a download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.fileName || 'attachment';
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Attachment downloaded:', attachment.fileName);
      },
      error: (err) => {
        console.error('❌ Error downloading attachment:', err);
        alert('Failed to download attachment');
      }
    });
  }
}
