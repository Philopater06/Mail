import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Label, LabelRequestDto, MailToLabelRequestDto, MoveMailRequestDto } from '../models/label.model';
import { Mail } from './mail.service';

@Injectable({
  providedIn: 'root'
})
export class LabelService {
  private baseUrl = 'http://localhost:8081/api/labels';

  constructor(private http: HttpClient) {}

  getAllLabels(userId: number): Observable<Label[]> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<Label[]>(`${this.baseUrl}/all`, { params });
  }

  createLabel(request: LabelRequestDto): Observable<Label> {
    return this.http.post<Label>(this.baseUrl, request);
  }

  deleteLabel(userId: number, labelId: number): Observable<string> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.delete<string>(`${this.baseUrl}/${labelId}`, { 
      params,
      responseType: 'text' as 'json'
    });
  }

  addMailToLabel(userId: number, labelId: number, mailId: number): Observable<Mail> {
    const params = new HttpParams().set('userId', userId.toString());
    const request: MailToLabelRequestDto = { mailId };
    return this.http.post<Mail>(`${this.baseUrl}/${labelId}/mails`, request, { params });
  }

  moveMailToLabel(userId: number, request: MoveMailRequestDto): Observable<string> {
    return this.http.put<string>(`${this.baseUrl}/move/${userId}`, request, {
      responseType: 'text' as 'json'
    });
  }

  getMailsByLabel(userId: number, labelName: string): Observable<Mail[]> {
    const params = new HttpParams()
      .set('userId', userId.toString())
      .set('name', labelName);
    return this.http.get<Mail[]>(`${this.baseUrl}/mails`, { params });
  }

  bulkMoveToLabel(userId: number, oldLabelId: number, newLabelId: number, mailIds: number[]): Observable<string> {
    const request: MoveMailRequestDto = {
      oldLabelId,
      newLabelId,
      mailIds
    };
    return this.http.put<string>(`http://localhost:8081/select/moveToLabel/${userId}`, request, {
      responseType: 'text' as 'json'
    });
  }

  renameLabel(userId: number, labelId: number, newName: string): Observable<Label> {
    const request: LabelRequestDto = { userId, name: newName };
    return this.http.put<Label>(`${this.baseUrl}/${labelId}`, request);
  }
}
