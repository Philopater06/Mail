import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { EmailService } from '../email.service';
import { 
  EmailListItem, 
  PaginatedResponse, 
  SortField, 
  SortDirection, 
  EmailPriority,
  FilterOptions,
  SearchParams
} from '../../models/email.model';

@Component({
  selector: 'app-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './list.html',
  styleUrls: ['./list.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListComponent implements OnInit {
  private emailService = inject(EmailService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Current folder
  protected currentFolder = signal('inbox');
  protected isPriorityMode = signal(false);

  // Email list data
  protected emails = signal<EmailListItem[]>([]);
  protected totalCount = signal(0);
  protected currentPage = signal(1);
  protected totalPages = signal(1);
  protected hasNext = signal(false);
  protected hasPrevious = signal(false);
  protected pageSize = 10;

  // Selection
  protected selectedEmails = signal<Set<string>>(new Set());
  protected selectAll = signal(false);

  // Sorting
  protected sortField = signal<SortField>(SortField.DATE);
  protected sortDirection = signal<SortDirection>(SortDirection.DESC);
  protected readonly SortField = SortField;
  protected readonly SortDirection = SortDirection;

  // Filtering
  protected showFilters = signal(false);
  protected filterUnread = signal<boolean | undefined>(undefined);
  protected filterStarred = signal<boolean | undefined>(undefined);
  protected filterHasAttachments = signal<boolean | undefined>(undefined);
  protected filterPriority = signal<EmailPriority | undefined>(undefined);
  protected filterSender = signal('');
  protected filterRecipient = signal('');
  protected filterSubject = signal('');
  protected filterBody = signal('');
  protected filterDate = signal<string>('');

  // Search
  protected searchQuery = signal('');
  protected isSearching = signal(false);

  // UI state
  protected loading = signal(false);
  protected refreshing = signal(false);
  protected showBulkActions = computed(() => this.selectedEmails().size > 0);

  // Enums for template
  protected readonly EmailPriority = EmailPriority;

  ngOnInit() {
    // Get folder from route
    this.route.params.subscribe(params => {
      const folderId = params['folderId'] || 'inbox';
      this.currentFolder.set(folderId);
      this.isPriorityMode.set(params['mode'] === 'priority');
      this.loadEmails();
    });

    // React to query params for search/sort/filters coming from header
    this.route.queryParams.subscribe(query => {
      const q = query['q'] || '';
      this.searchQuery.set(q);
      this.isSearching.set(Boolean(q && q.length > 0));

      if (query['sort'] !== undefined && query['sort'] !== null) {
        const val = query['sort'] as SortField;
        this.sortField.set(val);

        // determine sort direction: explicit param 'sortDir' or sensible default
        if (query['sortDir'] === 'asc' || query['sortDir'] === 'desc') {
          this.sortDirection.set(query['sortDir'] === 'asc' ? SortDirection.ASC : SortDirection.DESC);
        } else {
          this.sortDirection.set(val === SortField.DATE ? SortDirection.DESC : SortDirection.ASC);
        }
      }

      // Read filter params (if present) and set internal filters
      this.filterUnread.set(query['unread'] === '1' ? true : undefined);
      this.filterStarred.set(query['starred'] === '1' ? true : undefined);
      this.filterHasAttachments.set(query['attachments'] === '1' ? true : undefined);
      this.filterPriority.set(query['priority'] !== undefined ? (query['priority'] === '' ? undefined : +query['priority']) : undefined);
      this.filterSender.set(query['sender'] || '');
      this.filterRecipient.set(query['recipient'] || '');
      this.filterSubject.set(query['subject'] || '');
      this.filterBody.set(query['body'] || '');
      this.filterDate.set(query['date'] || '');

      this.showFilters.set(query['filters'] === '1');

      // If searching, perform search, otherwise reload
      if (this.isSearching()) {
        this.performSearch();
      } else {
        this.currentPage.set(1);
        this.loadEmails();
      }
    });
  }

  /**
   * Load emails with current filters and pagination
   */
  loadEmails() {
    this.loading.set(true);
    this.selectedEmails.set(new Set());
    this.selectAll.set(false);

    const pagination = {
      page: this.currentPage(),
      pageSize: this.pageSize
    };

    const sort = {
      field: this.sortField(),
      direction: this.sortDirection()
    };

    const filter = this.buildFilterOptions();

    // Check if in search mode
    if (this.isSearching() && this.searchQuery()) {
      this.performSearch();
      return;
    }

    // Check if priority mode
    if (this.isPriorityMode()) {
      this.emailService.getPriorityInbox(pagination).subscribe({
        next: (response) => this.handleEmailResponse(response),
        error: (err) => this.handleError(err)
      });
      return;
    }

    // Regular folder load
    this.emailService.getEmailsByFolder(
      this.currentFolder(),
      pagination,
      sort,
      filter
    ).subscribe({
      next: (response) => this.handleEmailResponse(response),
      error: (err) => this.handleError(err)
    });
  }

  /**
   * Perform search
   */
  performSearch() {
    if (!this.searchQuery()) return;

    const searchParams: SearchParams = {
      query: this.searchQuery(),
      searchIn: ['subject', 'body', 'sender', 'recipients']
    };

    const pagination = {
      page: this.currentPage(),
      pageSize: this.pageSize
    };

    this.emailService.searchEmails(searchParams, pagination).subscribe({
      next: (response) => this.handleEmailResponse(response),
      error: (err) => this.handleError(err)
    });
  }

  /**
   * Handle email response
   */
  private handleEmailResponse(response: PaginatedResponse<EmailListItem>) {
    this.emails.set(response.data);
    this.totalCount.set(response.totalCount);
    this.currentPage.set(response.currentPage);
    this.totalPages.set(response.totalPages);
    this.hasNext.set(response.hasNext);
    this.hasPrevious.set(response.hasPrevious);
    this.loading.set(false);
    this.refreshing.set(false);
  }

  /**
   * Handle error
   */
  private handleError(err: any) {
    console.error('Failed to load emails:', err);
    this.loading.set(false);
    this.refreshing.set(false);
  }

  /**
   * Build filter options from current state
   */
  private buildFilterOptions(): FilterOptions {
    const filter: FilterOptions = {};
    
    if (this.filterUnread() !== undefined) filter.isRead = !this.filterUnread();
    if (this.filterStarred() !== undefined) filter.isStarred = this.filterStarred();
    if (this.filterHasAttachments() !== undefined) filter.hasAttachments = this.filterHasAttachments();
    if (this.filterPriority() !== undefined) filter.priority = this.filterPriority();
    if (this.filterSender()) filter.sender = this.filterSender();
    if (this.filterRecipient()) filter.recipient = this.filterRecipient();
    if (this.filterSubject()) filter.subject = this.filterSubject();
    if (this.filterBody()) filter.body = this.filterBody();
    if (this.filterDate()) {
      const date = new Date(this.filterDate());
      if (!isNaN(date.getTime())) {
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        filter.dateFrom = start;
        filter.dateTo = end;
      }
    }

    return filter;
  }

  /**
   * Toggle email selection
   */
  toggleEmailSelection(emailId: string) {
    const selected = new Set(this.selectedEmails());
    if (selected.has(emailId)) {
      selected.delete(emailId);
    } else {
      selected.add(emailId);
    }
    this.selectedEmails.set(selected);
    this.selectAll.set(selected.size === this.emails().length);
  }

  /**
   * Toggle select all
   */
  toggleSelectAll() {
    const newValue = !this.selectAll();
    this.selectAll.set(newValue);
    
    if (newValue) {
      const allIds = new Set(this.emails().map(e => e.id));
      this.selectedEmails.set(allIds);
    } else {
      this.selectedEmails.set(new Set());
    }
  }

  /**
   * Check if email is selected
   */
  isSelected(emailId: string): boolean {
    return this.selectedEmails().has(emailId);
  }

  /**
   * Navigate to email detail
   */
  viewEmail(emailId: string) {
    this.router.navigate(['/email', emailId]);
  }

  /**
   * Refresh emails
   */
  refresh() {
    this.refreshing.set(true);
    this.loadEmails();
  }

  /**
   * Change sort
   */
  changeSort(field: SortField) {
    if (this.sortField() === field) {
      // Toggle direction
      this.sortDirection.set(
        this.sortDirection() === SortDirection.ASC ? SortDirection.DESC : SortDirection.ASC
      );
    } else {
      this.sortField.set(field);
      this.sortDirection.set(SortDirection.DESC);
    }
    this.currentPage.set(1);
    this.loadEmails();
  }

  /**
   * Toggle filters panel
   */
  toggleFilters() {
    // toggle via query params so header and route stay in sync
    const current = this.route.snapshot.queryParamMap.get('filters') === '1';
    this.router.navigate([], { relativeTo: this.route, queryParams: { filters: current ? null : '1' }, queryParamsHandling: 'merge' });
  }

  /**
   * Apply filters
   */
  applyFilters() {
    // reflect current filters in query params so they are shareable and kept in sync
    const qp: any = {};
    qp['filters'] = '1';
    qp['unread'] = this.filterUnread() === true ? '1' : null;
    qp['starred'] = this.filterStarred() === true ? '1' : null;
    qp['attachments'] = this.filterHasAttachments() === true ? '1' : null;
    qp['priority'] = this.filterPriority() !== undefined ? this.filterPriority() : null;
    qp['sender'] = this.filterSender() || null;
    qp['recipient'] = this.filterRecipient() || null;
    qp['subject'] = this.filterSubject() || null;
    qp['body'] = this.filterBody() || null;
    qp['date'] = this.filterDate() || null;
    this.currentPage.set(1);
    this.router.navigate([], { relativeTo: this.route, queryParams: qp, queryParamsHandling: 'merge' });
  }

  /**
   * Clear filters
   */
  clearFilters() {
    this.filterUnread.set(undefined);
    this.filterStarred.set(undefined);
    this.filterHasAttachments.set(undefined);
    this.filterPriority.set(undefined);
    this.filterSender.set('');
    this.filterRecipient.set('');
    this.filterSubject.set('');
    this.filterBody.set('');
    this.filterDate.set('');
    this.currentPage.set(1);
    // remove filter-related query params
    const qp: any = { filters: null, unread: null, starred: null, attachments: null, priority: null, sender: null, recipient: null, subject: null, body: null, date: null };
    this.router.navigate([], { relativeTo: this.route, queryParams: qp, queryParamsHandling: 'merge' });
  }

  /**
   * Search
   */
  search() {
    if (!this.searchQuery().trim()) {
      this.isSearching.set(false);
      this.loadEmails();
      return;
    }
    
    this.isSearching.set(true);
    this.currentPage.set(1);
    this.loadEmails();
  }

  /**
   * Clear search
   */
  clearSearch() {
    this.searchQuery.set('');
    this.isSearching.set(false);
    this.loadEmails();
  }

  /**
   * Pagination
   */
  nextPage() {
    if (this.hasNext()) {
      this.currentPage.update(p => p + 1);
      this.loadEmails();
    }
  }

  previousPage() {
    if (this.hasPrevious()) {
      this.currentPage.update(p => p - 1);
      this.loadEmails();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadEmails();
    }
  }

  /**
   * Bulk actions
   */
  bulkMarkAsRead() {
    const ids = Array.from(this.selectedEmails());
    this.emailService.markAsRead(ids, true).subscribe({
      next: () => {
        this.loadEmails();
      },
      error: (err) => console.error('Failed to mark as read:', err)
    });
  }

  bulkMarkAsUnread() {
    const ids = Array.from(this.selectedEmails());
    this.emailService.markAsRead(ids, false).subscribe({
      next: () => {
        this.loadEmails();
      },
      error: (err) => console.error('Failed to mark as unread:', err)
    });
  }

  bulkStar() {
    const ids = Array.from(this.selectedEmails());
    this.emailService.toggleStar(ids, true).subscribe({
      next: () => {
        this.loadEmails();
      },
      error: (err) => console.error('Failed to star:', err)
    });
  }

  bulkDelete() {
    if (!confirm(`Delete ${this.selectedEmails().size} emails?`)) {
      return;
    }

    const ids = Array.from(this.selectedEmails());
    this.emailService.deleteEmails(ids).subscribe({
      next: () => {
        this.loadEmails();
      },
      error: (err) => console.error('Failed to delete:', err)
    });
  }

  /**
   * Toggle star on single email
   */
  toggleStar(emailId: string, event: Event) {
    event.stopPropagation();
    const email = this.emails().find(e => e.id === emailId);
    if (email) {
      this.emailService.toggleStar([emailId], !email.isStarred).subscribe({
        next: () => {
          this.loadEmails();
        },
        error: (err) => console.error('Failed to toggle star:', err)
      });
    }
  }

  /**
   * Format timestamp
   */
  formatTime(timestamp: Date): string {
    const now = new Date();
    const emailDate = new Date(timestamp);
    const diff = now.getTime() - emailDate.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 24) {
      return emailDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (hours < 48) {
      return 'Yesterday';
    } else if (hours < 168) {
      return emailDate.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return emailDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  }

  /**
   * Get priority badge color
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

  /**
   * Math helper for template
   */
  protected readonly Math = Math;
}
