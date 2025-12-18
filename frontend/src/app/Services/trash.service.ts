import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TrashService {
  private apiUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  /**
   * Backend Endpoint: POST /trash/moveToTrash/{userId}
   * Body: mailId (Long)
   * Returns: ResponseEntity with success/error message
   * 
   * Moves an email to trash folder
   */
  moveToTrash(userId: number, mailId: number): Observable<any> {
    console.log(`🗑️ Calling moveToTrash - MailId: ${mailId}`);
    
    return this.http.post(
      `${this.apiUrl}/trash/moveToTrash/${userId}`,
      mailId,
      { responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ moveToTrash Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: POST /trash/restoreFromTrash/{userId}
   * Body: mailId (Long)
   * Returns: ResponseEntity with success/error message
   * 
   * Restores an email from trash to its original folder
   */
  restoreFromTrash(userId: number, mailId: number): Observable<any> {
    console.log(`♻️ Calling restoreFromTrash - MailId: ${mailId}`);
    
    return this.http.post(
      `${this.apiUrl}/trash/restoreFromTrash/${userId}`,
      mailId,
      { responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ restoreFromTrash Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: POST /select/restoreMail/{userId}
   * Body: List of Mail objects with mailId
   * Returns: ResponseEntity with success message
   * 
   * Bulk restore multiple emails from trash
   */
  bulkRestoreFromTrash(userId: number, mailIds: number[]): Observable<any> {
    console.log(`♻️ Calling bulkRestoreFromTrash - ${mailIds.length} emails`);
    
    const mails = mailIds.map(id => ({ mailId: id }));
    
    return this.http.delete(
      `${this.apiUrl}/select/restoreMail/${userId}`,
      { body: mails, responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ bulkRestoreFromTrash Response:`, response);
      })
    );
  }
}
