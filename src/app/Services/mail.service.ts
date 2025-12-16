import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


export interface User {
  userId: number;
  email: string;
  name: string; 
}

export interface Mail {
  mailId: number;
  subject: string;
  body: string;
  sender: User;
  receivers: User[];
  isDraft: boolean;
  createdDate: string;
  priority: number;
  attachments?: any[]; 
}

export interface MailFilterDto {
  sender?: string;
  receiver?: string;
  subject?: string;
  body?: string;
  priority?: number;
  createdDate?: string; // or Date
  attachment?: boolean;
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

  // 1. Main method to get emails for ANY folder (inbox, sent, trash, draft)
  getEmails(userId: number, folderType: string, page: number = 1): Observable<PaginatedDto> {
    
    // Create a default filter (Empty criteria, Sort by Date Descending)
    const defaultFilter: MailFilterDto = {
      sorting: {
        method: 'byDate',
        sortBy: 'desc'
      },
      attachment: false,
      priority: 0
    };

    // Call the DisplayController
    // Note: folderType maps to 'type' param (inbox, sent, trash, draft)
    return this.http.post<PaginatedDto>(
      `${this.apiUrl}/display/paginateByFilter/${userId}`, 
      defaultFilter, 
      {
        params: {
          type: folderType,
          page: page.toString()
        }
      }
    );
  }
}
