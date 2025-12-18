import { Component, inject, OnInit, ChangeDetectorRef,OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MailService, Mail, PaginatedDto, MailFilterDto, SortStrategyDto } from '../../Services/mail.service';
import { TrashService } from '../../Services/trash.service';
import { ComposeService } from '../../Services/compose.service';
import { LabelService } from '../../Services/label.service';
import { Label } from '../../models/label.model';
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
  private labelService = inject(LabelService);
  private refreshSubscription: Subscription | undefined;

  emailList: Mail[] = [];
  currentFolder: string = 'inbox';
  currentPage: number = 1;
  totalPages: number = 1;
  isLoading: boolean = false;

  selectedEmails: Set<number> = new Set();
  selectAll: boolean = false;

  showLabelDropdown: boolean = false;
  availableLabels: Label[] = [];

  searchWord = signal('');
  isFilterMode = signal(false);
  showFilterPanel = signal(false);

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

  sortMethod: 'byDate' | 'byPriority' = 'byDate';
  sortOrder: 'asc' | 'desc' = 'desc';

  readonly userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;

  ngOnInit() {
    this.loadLabels();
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

    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  loadEmails() {
    this.isLoading = true;
    this.emailList = [];

    if (this.isFilterMode()) {

      this.loadEmailsByFilter();
    } else {

      this.loadEmailsBySearch();
    }
  }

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

  private loadEmailsByFilter() {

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

  onSearch(word: string) {
    this.searchWord.set(word);
    this.isFilterMode.set(false); // Switch to search mode

    this.filterCriteria = {
      sender: '',
      receiver: '',
      subject: '',
      body: '',
      priority: 0,
      attachment: false,
      createdDate: '',
      sorting: { method: this.sortMethod, sortBy: this.sortOrder }
    };

    this.showFilterPanel.set(false);

    this.currentPage = 1;
    this.loadEmails();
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
      priority: this.filterCriteria.priority || 0, // 0 means no priority filter
      attachment: this.filterCriteria.attachment || false,
      createdDate: this.filterCriteria.createdDate || '',
      sorting: {
        method: this.sortMethod,
        sortBy: this.sortOrder
      }
    };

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

      this.searchWord.set('');

      this.currentPage = 1;
      this.loadEmails();
      console.log('🔍 Applying filters:', cleanedFilters);
    } else {
      alert('Please enter at least one filter criterion');
    }
  }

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

  changeSorting(method: 'byDate' | 'byPriority', order: 'asc' | 'desc') {
    this.sortMethod = method;
    this.sortOrder = order;
    this.currentPage = 1;
    this.loadEmails();
  }

  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages) {
      this.currentPage = newPage;
      this.loadEmails();
    }
  }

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

    if (this.currentFolder === 'sent') {
      const receiverName = mail.receivers?.[0]?.fullName || 'No Receiver';
      return `To: ${receiverName}`;
    } else if (this.currentFolder === 'draft') {
      return mail.sender?.fullName || 'no sender';
    }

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

  toggleEmailSelection(mailId: number, event: Event) {
    event.stopPropagation();
    if (this.selectedEmails.has(mailId)) {
      this.selectedEmails.delete(mailId);
    } else {
      this.selectedEmails.add(mailId);
    }
    this.updateSelectAllState();
  }

  isEmailSelected(mailId: number): boolean {
    return this.selectedEmails.has(mailId);
  }

  toggleSelectAll() {
    if (this.selectAll) {

      this.clearSelection();
    } else {

      this.emailList.forEach(mail => {
        this.selectedEmails.add(mail.mailId);
      });
      this.selectAll = true;
    }
  }

  private updateSelectAllState() {
    const allSelected = this.emailList.every(mail => this.selectedEmails.has(mail.mailId));
    this.selectAll = allSelected && this.emailList.length > 0;
  }

  clearSelection() {
    this.selectedEmails.clear();
    this.selectAll = false;
  }

  getSelectedCount(): number {
    return this.selectedEmails.size;
  }

  hasSelection(): boolean {
    return this.selectedEmails.size > 0;
  }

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

    this.mailService.bulkDeleteDrafts(this.userId, selectedIds).subscribe({
      next: (response) => {
        console.log(`✅ Bulk deleted ${count} ${folderName}`, response);
        this.finalizeBulkOperation(count, 0, 'deleted');
      },
      error: (err) => {
        console.error(`❌ Error bulk deleting ${folderName}:`, err);
        this.finalizeBulkOperation(0, count, 'deleted');
      }
    });
  }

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

    this.mailService.bulkMoveToTrash(this.userId, selectedIds).subscribe({
      next: (response) => {
        console.log(`✅ Bulk moved ${count} emails to trash`, response);
        this.finalizeBulkOperation(count, 0, 'moved to trash');
      },
      error: (err) => {
        console.error(`❌ Error bulk moving emails to trash:`, err);
        this.finalizeBulkOperation(0, count, 'moved to trash');
      }
    });
  }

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

    this.trashService.bulkRestoreFromTrash(this.userId, selectedIds).subscribe({
      next: (response) => {
        console.log(`✅ Bulk restored ${count} emails`, response);
        this.finalizeBulkOperation(count, 0, 'restored');
      },
      error: (err) => {
        console.error(`❌ Error bulk restoring emails:`, err);
        this.finalizeBulkOperation(0, count, 'restored');
      }
    });
  }

  private finalizeBulkOperation(completed: number, errors: number, action: string) {
    this.clearSelection();
    this.loadEmails();

    if (errors === 0) {
      alert(`Successfully ${action} ${completed} email(s)`);
    } else {
      alert(`${action} ${completed} email(s). ${errors} failed.`);
    }
  }

  loadLabels() {
    this.labelService.getAllLabels(this.userId).subscribe({
      next: (labels) => {
        this.availableLabels = labels;
        console.log('✅ Loaded labels:', labels);
      },
      error: (err) => {
        console.error('❌ Error loading labels:', err);
        this.availableLabels = [];
      }
    });
  }

  toggleLabelDropdown() {
    this.showLabelDropdown = !this.showLabelDropdown;
  }

  bulkMoveToLabel(labelId: number) {
    const count = this.getSelectedCount();
    if (count === 0) {
      alert('Please select emails to move to label');
      return;
    }
    let oldLabelId = 0;

    const selectedIds = Array.from(this.selectedEmails);
    const selectedLabel = this.availableLabels.find(l => l.labelId === labelId);
    const labelName = selectedLabel?.labelName || 'label';

    console.log('📧 Moving emails to label:', {
      count,
      labelId,
      labelName,
      mailIds: selectedIds
    });

    this.labelService.bulkMoveToLabel(this.userId, oldLabelId, labelId, selectedIds).subscribe({
      next: (response) => {
        console.log(`✅ Bulk moved ${count} emails to label`, response);

        if (typeof response === 'string' && response.includes('failed')) {
          alert(response); // Show the backend's detailed message
        } else {
          alert(`✅ Successfully added ${count} email(s) to "${labelName}"`);
        }

        this.clearSelection();
        this.showLabelDropdown = false;
        this.loadEmails();
        this.loadLabels(); // Refresh labels to show updated counts
      },
      error: (err) => {
        console.error(`❌ Error bulk moving emails to label:`, err);
        console.error('Error details:', {
          status: err.status,
          error: err.error,
          message: err.message
        });

        let errorMsg = 'Error moving emails to label';

        if (typeof err.error === 'string') {
          if (err.error.includes('already exists in this label') || 
              err.error.includes('already in')) {
            errorMsg = `⚠️ Cannot add emails: One or more emails are already in the "${labelName}" label.\n\nEmails can only be in one label at a time.`;
          } else if (err.error.includes('Mail not found')) {
            errorMsg = '❌ One or more emails not found. They may have been deleted.';
          } else if (err.error.includes('Label not found')) {
            errorMsg = `❌ Label "${labelName}" not found. It may have been deleted.`;
          } else if (err.error.includes('Access denied')) {
            errorMsg = '❌ You do not have permission to modify this label.';
          } else {
            errorMsg = err.error;
          }
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        }

        alert(errorMsg);
        this.showLabelDropdown = false;
      }
    });
  }
}