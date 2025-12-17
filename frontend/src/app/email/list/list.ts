import { Component, inject, OnInit, ChangeDetectorRef,OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MailService, Mail, PaginatedDto, MailFilterDto, SortStrategyDto } from '../../Services/mail.service';
import { TrashService } from '../../Services/trash.service';
import { ComposeService } from '../../Services/compose.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './list.html',
  styleUrls: ['./list.css']
})
export class ListComponent implements OnInit,OnDestroy {
  private mailService = inject(MailService);
  private trashService = inject(TrashService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private composeService = inject(ComposeService);
  private refreshSubscription: Subscription | undefined;

  emailList: Mail[] = [];
  currentFolder: string = 'inbox';
  currentPage: number = 1;
  totalPages: number = 1;
  isLoading: boolean = false;
  
  // Bulk selection states
  selectedEmails: Set<number> = new Set();
  selectAll: boolean = false;

  // Search and filter states
  searchWord = signal('');
  isFilterMode = signal(false);
  showFilterPanel = signal(false);
  
  // Filter criteria - Backend expects all fields with default values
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

  readonly userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!, 10) : 1;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.currentFolder = params.get('mailbox') || 'inbox';
      this.currentPage = 1;
      this.resetFilters();
      this.clearSelection(); // Clear selection when changing folders
      this.loadEmails();
    });
    this.refreshSubscription = this.composeService.refreshNeeded$.subscribe(() => {
      console.log('🔄 List detected change in drafts/emails. Reloading...');
      this.loadEmails();
    });
  }


  ngOnDestroy() {
    // Clean up to prevent memory leaks
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }
  /**
   * Main method to load emails - decides whether to use search or filter endpoint
   * Default: Uses paginateBySearch (search endpoint)
   * When filters applied: Uses paginateByFilter (filter endpoint)
   */
  loadEmails() {
    this.isLoading = true;
    this.emailList = [];

    if (this.isFilterMode()) {
      // User has applied filters - call paginateByFilter endpoint
      this.loadEmailsByFilter();
    } else {
      // Default mode - call paginateBySearch endpoint
      this.loadEmailsBySearch();
    }
  }


  /**
   * Calls backend endpoint: POST /display/paginateBySearch/{userId}
   * Used for default view and when user searches by keyword
   */
  private loadEmailsBySearch() {
    const sorting: SortStrategyDto = {
      method: this.sortMethod,
      sortBy: this.sortOrder
    };

    this.mailService.paginateBySearch(
      this.userId,
      this.currentFolder,
      this.searchWord(),
      sorting,
      this.currentPage
    ).subscribe({
      next: (data: PaginatedDto) => {
        this.emailList = data.mails;
        this.totalPages = data.totalPages;
        this.isLoading = false;
        console.log(`✅ Loaded ${this.currentFolder} emails via SEARCH`, this.emailList);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error loading emails by search:', err);
        this.isLoading = false;
      }
    });
  }

  /**
   * Calls backend endpoint: POST /display/paginateByFilter/{userId}
   * Used when user applies specific filters
   */
  private loadEmailsByFilter() {
    // Update sorting in filter criteria
    this.filterCriteria.sorting = {
      method: this.sortMethod,
      sortBy: this.sortOrder
    };

    this.mailService.paginateByFilter(
      this.userId,
      this.currentFolder,
      this.filterCriteria,
      this.currentPage
    ).subscribe({
      next: (data: PaginatedDto) => {
        this.emailList = data.mails;
        this.totalPages = data.totalPages;
        this.isLoading = false;
        console.log(`✅ Loaded ${this.currentFolder} emails via FILTER`, this.emailList);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error loading emails by filter:', err);
        this.isLoading = false;
      }
    });
  }

  /**
   * Called when user types in search box
   */
  onSearch(word: string) {
    this.searchWord.set(word);
    this.isFilterMode.set(false); // Switch to search mode
    this.currentPage = 1;
    this.loadEmails();
  }

  /**
   * Toggle filter panel visibility
   */
  toggleFilterPanel() {
    this.showFilterPanel.update(value => !value);
  }

  /**
   * Called when user applies filters
   */
  applyFilters() {
    // Backend expects all fields to be present, so provide default values
    const cleanedFilters: MailFilterDto = {
      sender: this.filterCriteria.sender?.trim() || '',
      receiver: this.filterCriteria.receiver?.trim() || '',
      subject: this.filterCriteria.subject?.trim() || '',
      body: this.filterCriteria.body?.trim() || '',
      priority: this.filterCriteria.priority || 0, // 0 means no priority filter
      attachment: this.filterCriteria.attachment || false,
      createdDate: this.filterCriteria.createdDate || '',
      sorting: {
        method: this.sortMethod,
        sortBy: this.sortOrder
      }
    };

    // Check if any actual filters are applied (not just defaults)
    const hasFilters = 
      cleanedFilters.sender || 
      cleanedFilters.receiver || 
      cleanedFilters.subject || 
      cleanedFilters.body || 
      (cleanedFilters.priority && cleanedFilters.priority > 0) ||
      cleanedFilters.attachment ||
      cleanedFilters.createdDate;

    if (hasFilters) {
      this.filterCriteria = cleanedFilters;
      this.isFilterMode.set(true); // Switch to filter mode
      this.currentPage = 1;
      this.loadEmails();
      console.log('🔍 Applying filters:', cleanedFilters);
    } else {
      alert('Please enter at least one filter criterion');
    }
  }

  /**
   * Reset all filters and return to search mode
   */
  resetFilters() {
    this.filterCriteria = {
      sender: '',
      receiver: '',
      subject: '',
      body: '',
      priority: 0,
      attachment: false,
      createdDate: '',
      sorting: { method: 'byDate', sortBy: 'desc' }
    };
    this.searchWord.set('');
    this.isFilterMode.set(false);
    this.showFilterPanel.set(false);
    this.sortMethod = 'byDate';
    this.sortOrder = 'desc';
    console.log('🔄 Filters reset');
  }

  /**
   * Change sorting method and reload
   */
  changeSorting(method: 'byDate' | 'byPriority', order: 'asc' | 'desc') {
    this.sortMethod = method;
    this.sortOrder = order;
    this.currentPage = 1;
    this.loadEmails();
  }

  /**
   * Pagination control
   */
  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages) {
      this.currentPage = newPage;
      this.loadEmails();
    }
  }

  /**
   * Move email to trash - calls backend endpoint
   */
  moveToTrash(mailId: number) {
    this.trashService.moveToTrash(this.userId, mailId).subscribe({
      next: (response) => {
        console.log('✅ Email moved to trash', response);
        this.loadEmails(); // Reload the list
      },
      error: (err) => {
        console.error('❌ Error moving to trash:', err);
      }
    });
  }

  /**
   * Restore email from trash - calls backend endpoint
   */
  restoreFromTrash(mailId: number) {
    this.trashService.restoreFromTrash(this.userId, mailId).subscribe({
      next: (response) => {
        console.log('✅ Email restored from trash', response);
        this.loadEmails(); // Reload the list
      },
      error: (err) => {
        console.error('❌ Error restoring from trash:', err);
      }
    });
  }

  /**
   * Delete email permanently - calls backend endpoint
   */
  deleteEmail(mailId: number) {
    if (confirm('Are you sure you want to permanently delete this email?')) {
      this.mailService.deleteEmail(this.userId, mailId).subscribe({
        next: (response) => {
          console.log('✅ Email deleted permanently', response);
          this.loadEmails(); // Reload the list
        },
        error: (err) => {
          console.error('❌ Error deleting email:', err);
        }
      });
    }
  }

  deleteDraft(mailId: number) {
    if (confirm('Are you sure you want to permanently delete this draft?')) {
      this.mailService.deleteDraft(this.userId, mailId).subscribe({
        next: (response) => {
          console.log('✅ Draft deleted permanently', response);
          this.loadEmails(); // Reload the list
        },
        error: (err) => {
          console.error('❌ Error deleting draft :', err);
        }
      });
    }
  }

  
  editDraft(mail: Mail) {
    this.composeService.openWithDraft(mail);
  }


  /**
   * Send draft email - calls backend endpoint
   */
  sendDraft(mailId: number, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    if (confirm('Send this email?')) {
      this.mailService.sendEmail(this.userId, mailId).subscribe({
        next: (response) => {
          console.log('✅ Draft sent successfully', response);
          alert("Email sent successfully!");
          this.loadEmails();
        },
        error: (err) => {
          console.error('❌ Error sending draft:', err);
          const backendMessage = err.error || err.message || 'Unknown error occurred';
          alert(backendMessage); 
        }
      });
    }
  }

  getDisplayUser(mail: Mail): string {
    if (this.currentFolder === 'sent' || this.currentFolder === 'draft') {
      const receiverName = mail.receivers?.[0]?.fullName || 'No Receiver';
      return `To: ${receiverName}`;
    }
    // For inbox, received, trash - show sender
    return mail.sender?.fullName || 'Unknown Sender';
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

  // ========== BULK SELECTION METHODS ==========

  /**
   * Toggle selection for a single email
   */
  toggleEmailSelection(mailId: number, event: Event) {
    event.stopPropagation();
    if (this.selectedEmails.has(mailId)) {
      this.selectedEmails.delete(mailId);
    } else {
      this.selectedEmails.add(mailId);
    }
    this.updateSelectAllState();
  }

  /**
   * Check if an email is selected
   */
  isEmailSelected(mailId: number): boolean {
    return this.selectedEmails.has(mailId);
  }

  /**
   * Toggle select all emails on current page
   */
  toggleSelectAll() {
    if (this.selectAll) {
      // Deselect all
      this.clearSelection();
    } else {
      // Select all on current page
      this.emailList.forEach(mail => {
        this.selectedEmails.add(mail.mailId);
      });
      this.selectAll = true;
    }
  }

  /**
   * Update select all checkbox state based on individual selections
   */
  private updateSelectAllState() {
    const allSelected = this.emailList.every(mail => this.selectedEmails.has(mail.mailId));
    this.selectAll = allSelected && this.emailList.length > 0;
  }

  /**
   * Clear all selections
   */
  clearSelection() {
    this.selectedEmails.clear();
    this.selectAll = false;
  }

  /**
   * Get count of selected emails
   */
  getSelectedCount(): number {
    return this.selectedEmails.size;
  }

  /**
   * Check if any emails are selected
   */
  hasSelection(): boolean {
    return this.selectedEmails.size > 0;
  }

  // ========== BULK OPERATIONS ==========

  /**
   * Bulk delete - permanently delete selected emails
   * Used when in trash or draft folders
   */
  bulkDelete() {
    const count = this.getSelectedCount();
    if (count === 0) {
      alert('Please select emails to delete');
      return;
    }

    const folderName = this.currentFolder === 'draft' ? 'drafts' : 'emails';
    if (!confirm(`Are you sure you want to permanently delete ${count} ${folderName}?`)) {
      return;
    }

    const selectedIds = Array.from(this.selectedEmails);
    let completed = 0;
    let errors = 0;

    selectedIds.forEach(mailId => {
      const deleteObservable = this.currentFolder === 'draft' 
        ? this.mailService.deleteDraft(this.userId, mailId)
        : this.mailService.deleteEmail(this.userId, mailId);

      deleteObservable.subscribe({
        next: (response) => {
          completed++;
          console.log(`✅ Deleted email ${mailId}`, response);
          
          if (completed + errors === selectedIds.length) {
            this.finalizeBulkOperation(completed, errors, 'deleted');
          }
        },
        error: (err) => {
          errors++;
          console.error(`❌ Error deleting email ${mailId}:`, err);
          
          if (completed + errors === selectedIds.length) {
            this.finalizeBulkOperation(completed, errors, 'deleted');
          }
        }
      });
    });
  }

  /**
   * Bulk move to trash - move selected emails to trash
   * Used for inbox/sent folders
   */
  bulkMoveToTrash() {
    const count = this.getSelectedCount();
    if (count === 0) {
      alert('Please select emails to move to trash');
      return;
    }

    if (!confirm(`Move ${count} email(s) to trash?`)) {
      return;
    }

    const selectedIds = Array.from(this.selectedEmails);
    let completed = 0;
    let errors = 0;

    selectedIds.forEach(mailId => {
      this.trashService.moveToTrash(this.userId, mailId).subscribe({
        next: (response) => {
          completed++;
          console.log(`✅ Moved email ${mailId} to trash`, response);
          
          if (completed + errors === selectedIds.length) {
            this.finalizeBulkOperation(completed, errors, 'moved to trash');
          }
        },
        error: (err) => {
          errors++;
          console.error(`❌ Error moving email ${mailId} to trash:`, err);
          
          if (completed + errors === selectedIds.length) {
            this.finalizeBulkOperation(completed, errors, 'moved to trash');
          }
        }
      });
    });
  }

  /**
   * Bulk restore from trash
   */
  bulkRestoreFromTrash() {
    const count = this.getSelectedCount();
    if (count === 0) {
      alert('Please select emails to restore');
      return;
    }

    if (!confirm(`Restore ${count} email(s) from trash?`)) {
      return;
    }

    const selectedIds = Array.from(this.selectedEmails);
    let completed = 0;
    let errors = 0;

    selectedIds.forEach(mailId => {
      this.trashService.restoreFromTrash(this.userId, mailId).subscribe({
        next: (response) => {
          completed++;
          console.log(`✅ Restored email ${mailId}`, response);
          
          if (completed + errors === selectedIds.length) {
            this.finalizeBulkOperation(completed, errors, 'restored');
          }
        },
        error: (err) => {
          errors++;
          console.error(`❌ Error restoring email ${mailId}:`, err);
          
          if (completed + errors === selectedIds.length) {
            this.finalizeBulkOperation(completed, errors, 'restored');
          }
        }
      });
    });
  }

  /**
   * Finalize bulk operation - show results and reload
   */
  private finalizeBulkOperation(completed: number, errors: number, action: string) {
    this.clearSelection();
    this.loadEmails();
    
    if (errors === 0) {
      alert(`Successfully ${action} ${completed} email(s)`);
    } else {
      alert(`${action} ${completed} email(s). ${errors} failed.`);
    }
  }
}