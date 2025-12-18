import { Component, inject, OnInit, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LabelService } from '../../Services/label.service';
import { MailService, Mail, PaginatedDto, MailFilterDto, SortStrategyDto } from '../../Services/mail.service';

@Component({
  selector: 'app-label-list',
  standalone: true,
  templateUrl: './list.html',
  styleUrls: ['./list.css'],
  imports: [CommonModule, RouterModule, FormsModule]
})
export class LabelListComponent implements OnInit {
  private labelService = inject(LabelService);
  private mailService = inject(MailService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mails: Mail[] = [];
  isLoading = true;
  labelName = '';
  currentPage: number = 1;
  totalPages: number = 1;
  
  // Search and filter states
  searchWord = signal('');
  isFilterMode = signal(false);
  showFilterPanel = signal(false);
  
  // Filter criteria
  filterCriteria: MailFilterDto = {
    sender: '',
    receiver: '',
    subject: '',
    body: '',
    priority: 0,
    attachment: false,
    createdDate: '',
    sorting: { method: 'byDate', sortBy: 'desc' }
  };

  // Sorting options
  sortMethod: 'byDate' | 'byPriority' = 'byDate';
  sortOrder: 'asc' | 'desc' = 'desc';

  readonly userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;

  ngOnInit() {
    console.log('Label list component initialized with userId:', this.userId);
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
    this.mails = [];

    if (this.isFilterMode()) {
      this.loadMailsByFilter();
    } else {
      this.loadMailsBySearch();
    }
  }

  private loadMailsBySearch() {
    const sorting: SortStrategyDto = {
      method: this.sortMethod,
      sortBy: this.sortOrder
    };

    this.mailService.paginateBySearch(
      this.userId,
      this.labelName, // Pass label name as type
      this.searchWord(),
      sorting,
      this.currentPage
    ).subscribe({
      next: (data: PaginatedDto) => {
        this.mails = data.mails;
        this.totalPages = data.totalPages;
        this.isLoading = false;
        console.log(`✅ Loaded label ${this.labelName} emails via SEARCH`, this.mails);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error loading emails by search:', err);
        this.mails = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private loadMailsByFilter() {
    this.filterCriteria.sorting = {
      method: this.sortMethod,
      sortBy: this.sortOrder
    };

    this.mailService.paginateByFilter(
      this.userId,
      this.labelName, // Pass label name as type
      this.filterCriteria,
      this.currentPage
    ).subscribe({
      next: (data: PaginatedDto) => {
        this.mails = data.mails;
        this.totalPages = data.totalPages;
        this.isLoading = false;
        console.log(`✅ Loaded label ${this.labelName} emails via FILTER`, this.mails);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error loading emails by filter:', err);
        this.mails = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSearch(word: string) {
    this.searchWord.set(word);
    this.isFilterMode.set(false);
    this.filterCriteria = {
      sender: '', receiver: '', subject: '', body: '',
      priority: 0, attachment: false, createdDate: '',
      sorting: { method: this.sortMethod, sortBy: this.sortOrder }
    };
    this.showFilterPanel.set(false);
    this.currentPage = 1;
    this.loadMails();
  }

  toggleFilterPanel() {
    this.showFilterPanel.update(value => !value);
  }

  applyFilters() {
    const cleanedFilters: MailFilterDto = {
      sender: this.filterCriteria.sender?.trim() || '',
      receiver: this.filterCriteria.receiver?.trim() || '',
      subject: this.filterCriteria.subject?.trim() || '',
      body: this.filterCriteria.body?.trim() || '',
      priority: this.filterCriteria.priority || 0,
      attachment: this.filterCriteria.attachment || false,
      createdDate: this.filterCriteria.createdDate || '',
      sorting: { method: this.sortMethod, sortBy: this.sortOrder }
    };

    const hasFilters = cleanedFilters.sender || cleanedFilters.receiver || 
                      cleanedFilters.subject || cleanedFilters.body || 
                      (cleanedFilters.priority && cleanedFilters.priority > 0) ||
                      cleanedFilters.attachment || cleanedFilters.createdDate;

    if (hasFilters) {
      this.filterCriteria = cleanedFilters;
      this.isFilterMode.set(true);
      this.searchWord.set('');
      this.currentPage = 1;
      this.loadMails();
    } else {
      alert('Please enter at least one filter criterion');
    }
  }

  resetFilters() {
    this.filterCriteria = {
      sender: '', receiver: '', subject: '', body: '',
      priority: 0, attachment: false, createdDate: '',
      sorting: { method: this.sortMethod, sortBy: this.sortOrder }
    };
    this.isFilterMode.set(false);
    this.searchWord.set('');
    this.showFilterPanel.set(false);
    this.currentPage = 1;
    this.loadMails();
  }

  onSortChange() {
    this.currentPage = 1;
    this.loadMails();
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadMails();
    }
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
