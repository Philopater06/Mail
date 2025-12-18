import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';

export interface Contact {
  id: number;
  fullName: string;
  email: string;
}

export interface ContactRequestDto {
  fullName: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  addContact(userId: number, contact: ContactRequestDto): Observable<any> {
    console.log(`➕ Calling addContact - UserId: ${userId}`);
    console.log('   Contact Data:', contact);

    const params = new HttpParams().set('userId', userId.toString());

    return this.http.post(
      `${this.apiUrl}/contacts/add`,
      contact,
      { params }
    ).pipe(
      tap(response => {
        console.log(`✅ addContact Response:`, response);
      })
    );
  }

  getContacts(userId: number): Observable<Contact[]> {
    console.log(`📋 Calling getContacts - UserId: ${userId}`);

    const params = new HttpParams().set('userId', userId.toString());

    return this.http.get<Contact[]>(
      `${this.apiUrl}/contacts/list`,
      { params }
    ).pipe(
      tap(response => {
        console.log(`✅ getContacts Response:`, response);
        console.log(`   - Returned ${response.length} contacts`);
      }),
      catchError(err => {
        console.error('❌ getContacts failed, using empty list', err);
        return of([] as Contact[]);
      })
    );
  }

  updateContact(contactId: number, contact: ContactRequestDto): Observable<any> {
    console.log(`✏️ Calling updateContact - ContactId: ${contactId}`);
    console.log('   Contact Data:', contact);

    return this.http.put(
      `${this.apiUrl}/contacts/update/${contactId}`,
      contact
    ).pipe(
      tap(response => {
        console.log(`✅ updateContact Response:`, response);
      })
    );
  }

  deleteContact(contactId: number): Observable<string> {
    console.log(`🗑️ Calling deleteContact - ContactId: ${contactId}`);

    return this.http.delete<string>(
      `${this.apiUrl}/contacts/delete/${contactId}`,
      { responseType: 'text' as 'json' }
    ).pipe(
      tap(response => {
        console.log(`✅ deleteContact Response:`, response);
      })
    );
  }

  searchContacts(userId: number, query: string): Observable<Contact[]> {
    console.log(`🔍 Calling searchContacts - Query: "${query}"`);

    const params = new HttpParams()
      .set('userId', userId.toString())
      .set('query', query);

    return this.http.get<Contact[]>(
      `${this.apiUrl}/contacts/search`,
      { params }
    ).pipe(
      tap(response => {
        console.log(`✅ searchContacts Response:`, response);
        console.log(`   - Found ${response.length} contacts`);
      })
    );
  }

  sortContacts(userId: number, direction: string = 'asc'): Observable<Contact[]> {
    console.log(`🔄 Calling sortContacts - UserId: ${userId}, Direction: ${direction}`);

    const params = new HttpParams()
      .set('userId', userId.toString())
      .set('direction', direction);

    return this.http.get<Contact[]>(
      `${this.apiUrl}/contacts/sort`,
      { params }
    ).pipe(
      tap(response => {
        console.log(`✅ sortContacts Response:`, response);
        console.log(`   - Returned ${response.length} sorted contacts`);
      })
    );
  }
}
