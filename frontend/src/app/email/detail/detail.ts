import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MailService, Mail, User } from '../../Services/mail.service';
import { TrashService } from '../../Services/trash.service';
import { ComposeService } from '../../Services/compose.service';
import { LabelService } from '../../Services/label.service';
import { Label } from '../../models/label.model';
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
  private labelService = inject(LabelService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  email: Mail | null = null;
  isLoading = true;
  currentFolder = 'inbox';
  labels: Label[] = [];
  mailHasLabel = false;

  readonly userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;

  ngOnInit() {
    // Get email ID from route params
    this.route.paramMap.subscribe(params => {
      const emailId = params.get('id');
      const mailbox = params.get('mailbox');
      const labelName = params.get('labelName');
      
      if (emailId) {
        this.currentFolder = labelName || mailbox || 'inbox';
        this.mailHasLabel = !!labelName;
        this.loadEmailDetails(parseInt(emailId));
      }
    });
    
    // Load labels
    this.labelService.getAllLabels(this.userId).subscribe({
      next: (labels) => {
        this.labels = labels;
      },
      error: (err) => {
        console.error('Failed to load labels:', err);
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
    if (this.mailHasLabel) {
      // Navigate back to label view
      this.router.navigate(['/label', this.currentFolder]);
    } else {
      // Navigate back to folder view
      this.router.navigate([`/folder/${this.currentFolder}`]);
    }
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

  addToLabel() {
    if (!this.email || this.labels.length === 0) {
      alert('No labels available. Please create a label first.');
      return;
    }

    const systemFolders = ['inbox', 'sent', 'draft', 'trash', 'received'];
    const isInSystemFolder = systemFolders.includes(this.currentFolder);

    if (this.mailHasLabel) {
      // Email is in a label - move to another label
      this.moveToLabel();
      return;
    }

    if (isInSystemFolder) {
      this.addMailToLabel();
    }
  }

  private moveToLabel() {
    // Filter out the current label
    const otherLabels = this.labels.filter(l => l.labelName !== this.currentFolder);
    
    if (otherLabels.length === 0) {
      alert('No other labels available to move to.');
      return;
    }

    const labelOptions = otherLabels.map((l, i) => `${i + 1}. ${l.labelName}`).join('\n');
    const selection = prompt(`Move to which label?\n\n${labelOptions}\n\nEnter number or name:`);
    
    if (!selection) return;

    let targetLabel: Label | undefined;
    const num = parseInt(selection);
    if (!isNaN(num) && num > 0 && num <= otherLabels.length) {
      targetLabel = otherLabels[num - 1];
    } else {
      targetLabel = otherLabels.find(l => l.labelName.toLowerCase() === selection.toLowerCase());
    }

    if (!targetLabel) {
      alert('Invalid label selected');
      return;
    }

    // Find the current label object
    const currentLabel = this.labels.find(l => l.labelName === this.currentFolder);
    if (!currentLabel) {
      alert('Current label not found');
      return;
    }

    const request = {
      mailId: this.email!.mailId,
      oldLabelId: currentLabel.labelId,
      newLabelId: targetLabel.labelId
    };

    this.labelService.moveMailToLabel(this.userId, request).subscribe({
      next: () => {
        alert(`Email moved from "${this.currentFolder}" to "${targetLabel!.labelName}"`);
        this.router.navigate(['/label', targetLabel!.labelName]);
      },
      error: (err) => {
        let errorMsg = 'Failed to move email';
        if (typeof err.error === 'string') {
          errorMsg = err.error;
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        alert(errorMsg);
      }
    });
  }

  private addMailToLabel() {
    const labelOptions = this.labels.map((l, i) => `${i + 1}. ${l.labelName}`).join('\n');
    const selection = prompt(`Select a label:\n\n${labelOptions}\n\nEnter number or name:`);
    
    if (!selection) return;

    let label: Label | undefined;
    const num = parseInt(selection);
    if (!isNaN(num) && num > 0 && num <= this.labels.length) {
      label = this.labels[num - 1];
    } else {
      label = this.labels.find(l => l.labelName.toLowerCase() === selection.toLowerCase());
    }

    if (!label) {
      alert('Invalid label selected');
      return;
    }

    console.log('📧 Adding email to label:', {
      userId: this.userId,
      labelId: label.labelId,
      mailId: this.email!.mailId
    });

    this.labelService.addMailToLabel(this.userId, label.labelId, this.email!.mailId).subscribe({
      next: (response) => {
        console.log('✅ Email added to label successfully:', response);
        alert(`✅ Email added to label "${label!.labelName}"`);
      },
      error: (err) => {
        console.error('❌ Error adding email to label:', err);
        console.error('Error details:', {
          status: err.status,
          statusText: err.statusText,
          error: err.error,
          message: err.message
        });
        
        let errorMsg = err.error;
        // Check for specific error messages from backend
        // if (typeof err.error === 'string') {
        //   if (err.error.includes('already exists')) {
        //     errorMsg = `ℹ️ This email is already in the "${label!.labelName}" label`;
        //   } else if (err.error.includes('Mail not found')) {
        //     errorMsg = '❌ Email not found. It may have been deleted.';
        //   } else if (err.error.includes('Label not found')) {
        //     errorMsg = '❌ Label not found. It may have been deleted.';
        //   } else if (err.error.includes('Access denied')) {
        //     errorMsg = '❌ You do not have permission to modify this label.';
        //   } else {
        //     errorMsg = err.error;
        //   }
        // } else if (err.error?.message) {
        //   errorMsg = err.error.message;
        // } else if (err.message) {
        //   errorMsg = err.message;
        // }
        
        alert(errorMsg);
      }
    });
  }
}
