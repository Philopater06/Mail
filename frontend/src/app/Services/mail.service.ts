import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';


export interface User {
  userId: number;
  email: string;
  fullName: string; 
}

export interface Attachment {
  id: number;
  fileName: string;
  fileType: string;
  // data field is excluded from JSON response
}

export interface Mail {
  mailId: number;
  subject: string;
  body: string;
  sender: User; // Required - never null from backend
  receivers: User[];
  isDraft: boolean;
  createdDate: string;
  deletedDate?: string; // For trash items
  priority: number;
  attachments?: Attachment[]; 
}

export interface MailFilterDto {
  sender?: string;
  receiver?: string;
  subject?: string;
  body?: string;
  priority?: number;
  attachment?: boolean;
  createdDate?: string;
  sorting: SortStrategyDto;
}

export interface PaginatedDto {
  mails: Mail[];
  totalPages: number;
}

export interface SortStrategyDto {
  method: 'byDate' | 'byPriority';
  sortBy: 'asc' | 'desc';
}


@Injectable({ providedIn: 'root' })
export class MailService {
  private apiUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  /**
   * Backend Endpoint: POST /display/paginateBySearch/{userId}?type={type}&word={word}&page={page}
   * Body: SortStrategyDto
   * Returns: PaginatedDto containing mails array and totalPages
   * 
   * This is the DEFAULT method for displaying emails - called when user searches or loads a folder
   */
  paginateBySearch(
    userId: number, 
    folderType: string, 
    searchWord: string = '', 
    sorting: SortStrategyDto = { method: 'byDate', sortBy: 'desc' },
    page: number = 1
  ): Observable<PaginatedDto> {
    console.log(`📧 Calling paginateBySearch - Folder: ${folderType}, Page: ${page}, Search: "${searchWord}"`);
    
    return this.http.post<PaginatedDto>(
      `${this.apiUrl}/display/paginateBySearch/${userId}`,
      sorting,
      {
        params: {
          type: folderType,
          word: searchWord,
          page: page.toString()
        }
      }
    ).pipe(
      tap(response => {
        console.log(`✅ paginateBySearch Response:`, response);
        console.log(`   - Returned ${response.mails.length} emails`);
        console.log(`   - Total Pages: ${response.totalPages}`);
      })
    );
  }

  /**
   * Backend Endpoint: POST /display/paginateByFilter/{userId}?type={type}&page={page}
   * Body: MailFilterDto (includes filters and sorting)
   * Returns: PaginatedDto containing filtered mails and totalPages
   * 
   * Called when user applies specific filters (sender, priority, attachment, etc.)
   */
  paginateByFilter(
    userId: number,
    folderType: string,
    filters: MailFilterDto,
    page: number = 1
  ): Observable<PaginatedDto> {
    console.log(`🔍 Calling paginateByFilter - Folder: ${folderType}, Page: ${page}`);
    console.log('   Filters:', filters);
    
    return this.http.post<PaginatedDto>(
      `${this.apiUrl}/display/paginateByFilter/${userId}`,
      filters,
      {
        params: {
          type: folderType,
          page: page.toString()
        }
      }
    ).pipe(
      tap(response => {
        console.log(`✅ paginateByFilter Response:`, response);
        console.log(`   - Returned ${response.mails.length} filtered emails`);
        console.log(`   - Total Pages: ${response.totalPages}`);
      })
    );
  }

  /**
   * Backend Endpoint: POST /mail/sendEmail/{userId}
   * Body: mailId (Long)
   * Returns: ResponseEntity with success/error message
   * 
   * Sends a draft email (converts draft to sent email)
   */
  sendEmail(userId: number, mailId: number): Observable<any> {
    console.log(`📤 Calling sendEmail - MailId: ${mailId}`);
    
    return this.http.post(
      `${this.apiUrl}/mail/sendEmail/${userId}`,
      mailId,
      { responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ sendEmail Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: DELETE /mail/deleteEmail/{userId}
   * Body: mailId (Long)
   * Returns: ResponseEntity with success/error message
   * 
   * Permanently deletes an email
   */
  deleteEmail(userId: number, mailId: number): Observable<any> {
    console.log(`🗑️ Calling deleteEmail - MailId: ${mailId}`);
    
    return this.http.delete(
      `${this.apiUrl}/mail/deleteEmail/${userId}`,
      { body: mailId, responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ deleteEmail Response:`, response);
      })
    );
  }

  deleteDraft(userId: number, mailId: number): Observable<any> {
    console.log(`🗑️ Calling deleteDraft - MailId: ${mailId}`);
    
    return this.http.delete(
      `${this.apiUrl}/draft/deleteDraft/${userId}`,
      { body: mailId, responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ deleteDraft Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: GET /mail/{userId}
   * Returns: List<Mail> - All inbox emails (not paginated)
   * 
   * Gets all inbox emails for a user
   */
  getAllInboxEmails(userId: number): Observable<Mail[]> {
    console.log(`📥 Calling getAllInboxEmails`);
    
    return this.http.get<Mail[]>(
      `${this.apiUrl}/mail/${userId}`
    ).pipe(
      tap(response => {
        console.log(`✅ getAllInboxEmails Response:`, response);
        console.log(`   - Returned ${response.length} emails`);
      })
    );
  }

  /**
   * Backend Endpoint: GET /attachment/view/{userId}?attachmentId={attachmentId}
   * Returns: File blob for download
   * 
   * Downloads an attachment file
   */
  downloadAttachment(userId: number, attachmentId: number): Observable<Blob> {
    console.log(`📎 Calling downloadAttachment - AttachmentId: ${attachmentId}`);
    
    return this.http.get(
      `${this.apiUrl}/attachment/view/${userId}`,
      {
        params: { attachmentId: attachmentId.toString() },
        responseType: 'blob'
      }
    ).pipe(
      tap(() => {
        console.log(`✅ Attachment downloaded successfully`);
      })
    );
  }

  /**
   * Backend Endpoint: DELETE /select/deleteMail/{userId}
   * Body: List of Mail objects with mailId
   * Returns: ResponseEntity with success message
   * 
   * Moves multiple emails to trash (bulk operation)
   */
  bulkMoveToTrash(userId: number, mailIds: number[]): Observable<any> {
    console.log(`🗑️ Calling bulkMoveToTrash - ${mailIds.length} emails`);
    
    const mails = mailIds.map(id => ({ mailId: id }));
    
    return this.http.delete(
      `${this.apiUrl}/select/deleteMail/${userId}`,
      { body: mails, responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ bulkMoveToTrash Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: DELETE /select/deleteDraft/{userId}
   * Body: List of Mail objects with mailId
   * Returns: ResponseEntity with success message
   * 
   * Permanently deletes multiple drafts (bulk operation)
   */
  bulkDeleteDrafts(userId: number, mailIds: number[]): Observable<any> {
    console.log(`🗑️ Calling bulkDeleteDrafts - ${mailIds.length} emails`);
    console.log('📧 Mail IDs:', mailIds);
    
    const mails = mailIds.map(id => ({ mailId: id }));
    console.log('📦 Sending payload:', mails);
    
    return this.http.delete(
      `${this.apiUrl}/select/deleteDraft/${userId}`,
      { body: mails, responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ bulkDeleteDrafts Response:`, response);
      })
    );
  }
}
