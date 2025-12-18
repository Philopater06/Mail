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
