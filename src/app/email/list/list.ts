import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MailService, Mail, PaginatedDto } from '../../Services/mail.service';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './list.html',
  styleUrls: ['./list.css'] // Make sure this points to your file
})
export class ListComponent implements OnInit {
  private mailService = inject(MailService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  emailList: Mail[] = [];
  currentFolder: string = 'inbox';
  currentPage: number = 1;
  totalPages: number = 1;
  isLoading: boolean = false;


  readonly userId = 1; 

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.currentFolder = params.get('mailbox') || 'inbox';
      this.currentPage = 1;
      this.loadEmails();
    });
  }

  loadEmails() {
    this.isLoading = true; 
    this.emailList = [];
    
    this.mailService.getEmails(this.userId, this.currentFolder, this.currentPage)
      .subscribe({
        next: (data: PaginatedDto) => {
          this.emailList = data.mails;
          this.totalPages = data.totalPages;
          this.isLoading = false;
          console.log(`Loaded ${this.currentFolder}`, this.emailList);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading mails:', err);
          this.isLoading = false;
        }
      });
  }

  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages) {
      this.currentPage = newPage;
      this.loadEmails();
    }
  }

 
  getDisplayUser(mail: Mail): string {
    if (this.currentFolder === 'sent' || this.currentFolder === 'draft') {
      const receiverName = mail.receivers?.[0]?.name || 'No Receiver';
      return `To: ${receiverName}`;
    }
    return mail.sender?.name || 'Unknown Sender';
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