import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap,Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ComposeService {
  private apiUrl = 'http://localhost:8081';

  
  private _isOpen = signal(false);
  readonly isOpen = this._isOpen.asReadonly();
  private _recipientEmail = signal<string | null>(null);
  readonly recipientEmail = this._recipientEmail.asReadonly();

  // Store draft being edited
  private _editingDraft = signal<any>(null);
  readonly editingDraft = this._editingDraft.asReadonly();

  private _refreshNeeded = new Subject<void>();

  get refreshNeeded$() {
    return this._refreshNeeded.asObservable();
  }

  notifyRefresh() {
    this._refreshNeeded.next();
  }

  constructor(private http: HttpClient) {}

  open(recipientEmail?: string): void {
    console.log('📬 ComposeService.open with', recipientEmail);
    // Force signal update even if same email is clicked again
    this._recipientEmail.set(null);
    this._recipientEmail.set(recipientEmail ?? null);
    this._isOpen.set(true);
  }

  openWithDraft(draft: any): void {
    this._editingDraft.set(draft);
    this._isOpen.set(true);
  }

  close(): void {
    this._recipientEmail.set(null);
    this._isOpen.set(false);
    this._editingDraft.set(null);
  }

  toggle(): void {
    this._isOpen.update(value => !value);
  }

  /**
   * Backend Endpoint: POST /draft/makeDraft/{userId}
   * Content-Type: multipart/form-data
   * Parts: draft (MailRequestDto as JSON), files (optional MultipartFile[])
   * Returns: ResponseEntity with success/error message
   * 
   * Creates a new draft email with optional attachments
   */
  saveDraft(userId: number, draftData: any, files: File[]): Observable<any> {
    console.log(`💾 Calling makeDraft - UserId: ${userId}`);
    console.log('   Draft Data:', draftData);
    console.log(`   Files: ${files.length} attached`);
    
    const formData = new FormData();
    formData.append('draft', new Blob([JSON.stringify(draftData)], {
      type: 'application/json'
    }));

    if (files && files.length > 0) {
      files.forEach((file) => {
        formData.append('files', file);
      });
    }
    
    return this.http.post(`${this.apiUrl}/draft/makeDraft/${userId}`, formData).pipe(
      tap(response => {
        console.log(`✅ makeDraft Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: POST /draft/editDraft/{userId}?id={draftId}
   * Content-Type: multipart/form-data
   * Parts: draft (MailRequestDto as JSON), files (optional MultipartFile[])
   * Returns: ResponseEntity with success/error message
   * 
   * Updates an existing draft email
   */
  editDraft(userId: number, draftId: number, draftData: any, files: File[]): Observable<any> {
    console.log(`✏️ Calling editDraft - UserId: ${userId}, DraftId: ${draftId}`);
    console.log('   Draft Data:', draftData);
    console.log(`   Files: ${files.length} attached`);
    
    const formData = new FormData();
    formData.append('draft', new Blob([JSON.stringify(draftData)], {
      type: 'application/json'
    }));

    if (files && files.length > 0) {
      files.forEach((file) => {
        formData.append('files', file);
      });
    }

    const params = new HttpParams().set('id', draftId.toString());
    
    return this.http.post(
      `${this.apiUrl}/draft/editDraft/${userId}`, 
      formData,
      { params }
    ).pipe(
      tap(response => {
        console.log(`✅ editDraft Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: DELETE /draft/deleteDraft/{userId}
   * Body: draftId (Long)
   * Returns: ResponseEntity with success/error message
   * 
   * Deletes a draft email
   */
  deleteDraft(userId: number, draftId: number): Observable<any> {
    console.log(`🗑️ Calling deleteDraft - DraftId: ${draftId}`);
    
    return this.http.delete(
      `${this.apiUrl}/draft/deleteDraft/${userId}`,
      { body: draftId, responseType: 'text' }
    ).pipe(
      tap(response => {
        console.log(`✅ deleteDraft Response:`, response);
      })
    );
  }
}
