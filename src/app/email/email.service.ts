import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, map, Subject } from 'rxjs';
import { 
  Email, 
  EmailListItem, 
  DraftEmail, 
  ComposeEmailRequest, 
  PaginatedResponse, 
  PaginationParams, 
  SortOptions, 
  FilterOptions, 
  SearchParams,
  EmailPriority,
  Attachment,
  SortField,
  SortDirection
} from '../models/email.model';

/**
 * Email Service with Backend Integration Points
 * 
 * This service provides all email-related functionality with commented
 * backend integration points. Currently uses mock data for development.
 */
@Injectable({
  providedIn: 'root'
})
export class EmailService {
  // Base API URL - Configure this when backend is ready
  private readonly API_URL = 'http://localhost:8080/api';
  
  // Mock data for development
  private mockEmails = signal<Email[]>(this.generateMockEmails());
  private emailsChanged = new Subject<Email[]>();
  public readonly emailsChanged$ = this.emailsChanged.asObservable();
  private mockDrafts = signal<DraftEmail[]>([]);

  /**
   * Get emails for a specific folder with pagination, sorting, and filtering
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/emails/folder/{folderId}
   * Query Params: page, pageSize, sortField, sortDirection, filters
   * Response: PaginatedResponse<EmailListItem>
   */
  getEmailsByFolder(
    folderId: string, 
    pagination: PaginationParams,
    sort?: SortOptions,
    filter?: FilterOptions
  ): Observable<PaginatedResponse<EmailListItem>> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<PaginatedResponse<EmailListItem>>(
    //   `${this.API_URL}/emails/folder/${folderId}`,
    //   { params: this.buildQueryParams(pagination, sort, filter) }
    // );

    // Mock implementation
    return of(this.getMockEmailList(folderId, pagination, sort, filter)).pipe(delay(300));
  }

  /**
   * Get email by ID with full details
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/emails/{id}
   * Response: Email
   */
  getEmailById(id: string): Observable<Email | undefined> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<Email>(`${this.API_URL}/emails/${id}`);

    // Mock implementation
    const email = this.mockEmails().find(e => e.id === id);
    return of(email).pipe(delay(200));
  }

  /**
   * Compute folder counts from the current mock emails
   * Returns a map of folderId -> { emailCount, unreadCount }
   */
  computeFolderCounts(): Record<string, { emailCount: number; unreadCount: number }> {
    const counts: Record<string, { emailCount: number; unreadCount: number }> = {};
    const emails = this.mockEmails();

    for (const e of emails) {
      // ignore deleted emails
      if (e.isDeleted) continue;

      // Folder-specific count (inbox, sent, drafts, trash, spam)
      const fid = e.folderId;
      if (!counts[fid]) counts[fid] = { emailCount: 0, unreadCount: 0 };
      counts[fid].emailCount += 1;
      if (!e.isRead) counts[fid].unreadCount += 1;

      // Removed starred aggregate folder
    }

    return counts;
  }

  /**
   * Send a new email
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/emails/send
   * Body: ComposeEmailRequest (with FormData for attachments)
   * Response: Email
   */
  sendEmail(emailData: ComposeEmailRequest): Observable<Email> {
    // TODO: Replace with actual HTTP call
    // const formData = new FormData();
    // formData.append('subject', emailData.subject);
    // formData.append('body', emailData.body);
    // formData.append('recipients', JSON.stringify(emailData.recipients));
    // formData.append('cc', JSON.stringify(emailData.cc || []));
    // formData.append('bcc', JSON.stringify(emailData.bcc || []));
    // formData.append('priority', emailData.priority.toString());
    // emailData.attachments.forEach(file => formData.append('attachments', file));
    // return this.http.post<Email>(`${this.API_URL}/emails/send`, formData);

    // Mock implementation
    const newEmail: Email = {
      id: `email-${Date.now()}`,
      subject: emailData.subject,
      body: emailData.body,
      sender: 'Me',
      senderEmail: 'me@example.com',
      recipients: emailData.recipients,
      cc: emailData.cc,
      bcc: emailData.bcc,
      timestamp: new Date(),
      isRead: true,
      isStarred: false,
      priority: emailData.priority,
      folderId: 'sent',
      attachments: [],
      isDraft: false,
      isSent: true,
      isDeleted: false
    };
    
    return of(newEmail).pipe(delay(500));
  }

  /**
   * Save email as draft
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/emails/drafts (for new)
   * HTTP PUT: ${API_URL}/emails/drafts/{id} (for update)
   * Body: DraftEmail
   * Response: DraftEmail
   */
  saveDraft(draftData: Partial<DraftEmail>): Observable<DraftEmail> {
    // TODO: Replace with actual HTTP call
    // const url = draftData.id 
    //   ? `${this.API_URL}/emails/drafts/${draftData.id}`
    //   : `${this.API_URL}/emails/drafts`;
    // const method = draftData.id ? 'put' : 'post';
    // return this.http[method]<DraftEmail>(url, draftData);

    // Mock implementation
    const draft: DraftEmail = {
      id: draftData.id || `draft-${Date.now()}`,
      subject: draftData.subject || '',
      body: draftData.body || '',
      recipients: draftData.recipients || [],
      cc: draftData.cc,
      bcc: draftData.bcc,
      attachments: draftData.attachments || [],
      priority: draftData.priority || EmailPriority.NORMAL,
      savedAt: new Date()
    };

    this.mockDrafts.update(drafts => {
      const index = drafts.findIndex(d => d.id === draft.id);
      if (index >= 0) {
        drafts[index] = draft;
        return [...drafts];
      }
      return [...drafts, draft];
    });

    return of(draft).pipe(delay(300));
  }

  /**
   * Get all drafts
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/emails/drafts
   * Response: DraftEmail[]
   */
  getDrafts(): Observable<DraftEmail[]> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<DraftEmail[]>(`${this.API_URL}/emails/drafts`);

    return of(this.mockDrafts()).pipe(delay(200));
  }

  /**
   * Delete draft
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/emails/drafts/{id}
   */
  deleteDraft(draftId: string): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/emails/drafts/${draftId}`);

    this.mockDrafts.update(drafts => drafts.filter(d => d.id !== draftId));
    return of(void 0).pipe(delay(200));
  }

  /**
   * Mark emails as read/unread
   * 
   * BACKEND INTEGRATION:
   * HTTP PATCH: ${API_URL}/emails/read
   * Body: { emailIds: string[], isRead: boolean }
   */
  markAsRead(emailIds: string[], isRead: boolean): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.patch<void>(`${this.API_URL}/emails/read`, { emailIds, isRead });

    this.mockEmails.update(emails => 
      emails.map(e => emailIds.includes(e.id) ? { ...e, isRead } : e)
    );
    this.emailsChanged.next(this.mockEmails());
    return of(void 0).pipe(delay(200));
  }

  /**
   * Star/unstar emails
   * 
   * BACKEND INTEGRATION:
   * HTTP PATCH: ${API_URL}/emails/star
   * Body: { emailIds: string[], isStarred: boolean }
   */
  toggleStar(emailIds: string[], isStarred: boolean): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.patch<void>(`${this.API_URL}/emails/star`, { emailIds, isStarred });

    this.mockEmails.update(emails => 
      emails.map(e => emailIds.includes(e.id) ? { ...e, isStarred } : e)
    );
    this.emailsChanged.next(this.mockEmails());
    return of(void 0).pipe(delay(200));
  }

  /**
   * Move emails to folder
   * 
   * BACKEND INTEGRATION:
   * HTTP PATCH: ${API_URL}/emails/move
   * Body: { emailIds: string[], targetFolderId: string }
   */
  moveToFolder(emailIds: string[], targetFolderId: string): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.patch<void>(`${this.API_URL}/emails/move`, { emailIds, targetFolderId });

    this.mockEmails.update(emails => 
      emails.map(e => emailIds.includes(e.id) ? { ...e, folderId: targetFolderId } : e)
    );
    this.emailsChanged.next(this.mockEmails());
    return of(void 0).pipe(delay(200));
  }

  /**
   * Delete emails (move to trash)
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/emails
   * Body: { emailIds: string[] }
   */
  deleteEmails(emailIds: string[]): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/emails`, { body: { emailIds } });

    this.mockEmails.update(emails => 
      emails.map(e => emailIds.includes(e.id) 
        ? { ...e, isDeleted: true, deletedAt: new Date(), folderId: 'trash' } 
        : e
      )
    );
    this.emailsChanged.next(this.mockEmails());
    return of(void 0).pipe(delay(200));
  }

  /**
   * Permanently delete emails
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/emails/permanent
   * Body: { emailIds: string[] }
   */
  permanentlyDelete(emailIds: string[]): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/emails/permanent`, { body: { emailIds } });

    this.mockEmails.update(emails => emails.filter(e => !emailIds.includes(e.id)));
    this.emailsChanged.next(this.mockEmails());
    return of(void 0).pipe(delay(200));
  }

  /**
   * Search emails
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/emails/search
   * Body: SearchParams
   * Response: PaginatedResponse<EmailListItem>
   */
  searchEmails(
    searchParams: SearchParams,
    pagination: PaginationParams
  ): Observable<PaginatedResponse<EmailListItem>> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<PaginatedResponse<EmailListItem>>(
    //   `${this.API_URL}/emails/search`,
    //   { ...searchParams, ...pagination }
    // );

    // Mock implementation
    const filtered = this.mockEmails().filter(email => {
      const query = searchParams.query.toLowerCase();
      return searchParams.searchIn.some(field => {
        switch (field) {
          case 'subject': return email.subject.toLowerCase().includes(query);
          case 'body': return email.body.toLowerCase().includes(query);
          case 'sender': return email.sender.toLowerCase().includes(query);
          case 'recipients': return email.recipients.some(r => r.toLowerCase().includes(query));
          default: return false;
        }
      });
    });

    return of(this.paginateEmails(filtered, pagination)).pipe(delay(300));
  }

  /**
   * Upload attachment
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/attachments/upload
   * Body: FormData with file
   * Response: Attachment
   */
  uploadAttachment(file: File): Observable<Attachment> {
    // TODO: Replace with actual HTTP call
    // const formData = new FormData();
    // formData.append('file', file);
    // return this.http.post<Attachment>(`${this.API_URL}/attachments/upload`, formData);

    // Mock implementation
    const attachment: Attachment = {
      id: `att-${Date.now()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      file: file
    };
    return of(attachment).pipe(delay(500));
  }

  /**
   * Download attachment
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/attachments/{id}/download
   * Response: Blob
   */
  downloadAttachment(attachmentId: string): Observable<Blob> {
    // TODO: Replace with actual HTTP call
    // return this.http.get(`${this.API_URL}/attachments/${attachmentId}/download`, {
    //   responseType: 'blob'
    // });

    return of(new Blob()).pipe(delay(300));
  }

  /**
   * Delete attachment
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/attachments/{id}
   */
  deleteAttachment(attachmentId: string): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/attachments/${attachmentId}`);

    return of(void 0).pipe(delay(200));
  }

  /**
   * Get priority inbox (emails sorted by priority)
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/emails/priority
   * Query Params: page, pageSize
   * Response: PaginatedResponse<EmailListItem>
   */
  getPriorityInbox(pagination: PaginationParams): Observable<PaginatedResponse<EmailListItem>> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<PaginatedResponse<EmailListItem>>(
    //   `${this.API_URL}/emails/priority`,
    //   { params: { page: pagination.page, pageSize: pagination.pageSize } }
    // );

    // Mock implementation - sort by priority
    const prioritySorted = [...this.mockEmails()]
      .filter(e => e.folderId === 'inbox' && !e.isDeleted)
      .sort((a, b) => b.priority - a.priority);

    return of(this.paginateEmails(prioritySorted, pagination)).pipe(delay(300));
  }

  // Helper methods for mock implementation
  private generateMockEmails(): Email[] {
    const senders = ['John Doe', 'Jane Smith', 'Google', 'GitHub', 'Angular Newsletter', 'Microsoft'];
    const subjects = [
      'Meeting tomorrow',
      'Security alert',
      'New features available',
      'Project update',
      'Invoice attached',
      'Weekly report'
    ];

    return Array.from({ length: 50 }, (_, i) => ({
      id: `email-${i + 1}`,
      subject: subjects[i % subjects.length],
      body: `This is the body of email ${i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.`,
      sender: senders[i % senders.length],
      senderEmail: `sender${i}@example.com`,
      recipients: ['me@example.com'],
      cc: [],
      bcc: [],
      timestamp: new Date(Date.now() - i * 3600000),
      isRead: i % 3 !== 0,
      isStarred: i % 5 === 0,
      priority: [EmailPriority.URGENT, EmailPriority.HIGH, EmailPriority.NORMAL, EmailPriority.LOW][i % 4],
      folderId: ['inbox', 'sent'][i % 10 < 8 ? 0 : 1],
      attachments: i % 4 === 0 ? [{
        id: `att-${i}`,
        name: `document${i}.pdf`,
        size: 1024 * (i + 1),
        type: 'application/pdf'
      }] : [],
      isDraft: false,
      isSent: i % 10 >= 8,
      isDeleted: false
    }));
  }

  private getMockEmailList(
    folderId: string,
    pagination: PaginationParams,
    sort?: SortOptions,
    filter?: FilterOptions
  ): PaginatedResponse<EmailListItem> {
    let emails = this.mockEmails().filter(e => !e.isDeleted);

    // Special handling for starred pseudo-folder
    if (folderId === 'starred') {
      emails = emails.filter(e => e.isStarred === true);
    } else {
      emails = emails.filter(e => e.folderId === folderId);
    }

    // Apply filters
    if (filter) {
      if (filter.isRead !== undefined) emails = emails.filter(e => e.isRead === filter.isRead);
      if (filter.isStarred !== undefined) emails = emails.filter(e => e.isStarred === filter.isStarred);
      if (filter.hasAttachments) emails = emails.filter(e => e.attachments.length > 0);
      if (filter.priority) emails = emails.filter(e => e.priority === filter.priority);
      if (filter.sender) emails = emails.filter(e => e.sender.toLowerCase().includes(filter.sender!.toLowerCase()));
      if ((filter as any).recipient) {
        const recipientFilter = (filter as any).recipient.toLowerCase();
        emails = emails.filter(e => e.recipients.some(r => r.toLowerCase().includes(recipientFilter)));
      }
      if (filter.subject) {
        const subjectFilter = filter.subject.toLowerCase();
        emails = emails.filter(e => e.subject.toLowerCase().includes(subjectFilter));
      }
      if (filter.body) {
        const bodyFilter = filter.body.toLowerCase();
        emails = emails.filter(e => e.body.toLowerCase().includes(bodyFilter));
      }
      if (filter.dateFrom) {
        emails = emails.filter(e => e.timestamp >= filter.dateFrom!);
      }
      if (filter.dateTo) {
        emails = emails.filter(e => e.timestamp <= filter.dateTo!);
      }
    }

    // Apply sorting
    if (sort) {
      emails = this.sortEmails(emails, sort);
    } else {
      // Default sort by date descending
      emails.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }

    return this.paginateEmails(emails, pagination);
  }

  private sortEmails(emails: Email[], sort: SortOptions): Email[] {
    return [...emails].sort((a, b) => {
      let comparison = 0;
      switch (sort.field) {
        case SortField.DATE:
          comparison = a.timestamp.getTime() - b.timestamp.getTime();
          break;
        case SortField.SENDER:
          comparison = a.sender.localeCompare(b.sender);
          break;
        case SortField.SUBJECT:
          comparison = a.subject.localeCompare(b.subject);
          break;
        case SortField.PRIORITY:
          comparison = a.priority - b.priority;
          break;
        case SortField.SIZE:
          const sizeA = a.attachments.reduce((sum, att) => sum + att.size, 0);
          const sizeB = b.attachments.reduce((sum, att) => sum + att.size, 0);
          comparison = sizeA - sizeB;
          break;
      }
      return sort.direction === SortDirection.ASC ? comparison : -comparison;
    });
  }

  private paginateEmails(emails: Email[], pagination: PaginationParams): PaginatedResponse<EmailListItem> {
    const totalCount = emails.length;
    const totalPages = Math.ceil(totalCount / pagination.pageSize);
    const start = (pagination.page - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    const pageEmails = emails.slice(start, end);

    const emailListItems: EmailListItem[] = pageEmails.map(e => ({
      id: e.id,
      sender: e.sender,
      senderEmail: e.senderEmail,
      subject: e.subject,
      preview: e.body.substring(0, 100),
      timestamp: e.timestamp,
      isRead: e.isRead,
      isStarred: e.isStarred,
      priority: e.priority,
      hasAttachments: e.attachments.length > 0,
      attachmentCount: e.attachments.length
    }));

    return {
      data: emailListItems,
      totalCount,
      currentPage: pagination.page,
      totalPages,
      hasNext: pagination.page < totalPages,
      hasPrevious: pagination.page > 1
    };
  }
}
