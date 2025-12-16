import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ComposeService {
  private apiUrl = 'http://localhost:8081';

  private _isOpen = signal(false);
  readonly isOpen = this._isOpen.asReadonly();

  constructor(private http: HttpClient) {}

  open(): void {
    this._isOpen.set(true);
  }

  close(): void {
    this._isOpen.set(false);
  }

  toggle(): void {
    this._isOpen.update(value => !value);
  }

  saveDraft(userId: number, draftData: any, files: File[]): Observable<any> {
    const formData = new FormData();

     formData.append('draft', new Blob([JSON.stringify(draftData)], {
      type: 'application/json'
    }));

    if (files && files.length > 0) {
      files.forEach((file) => {
        formData.append('files', file);
      });
    }
    return this.http.post(`${this.apiUrl}/draft/makeDraft/${userId}`, formData);
  }
}
