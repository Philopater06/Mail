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

  /**
   * Backend Endpoint: POST /contacts/add?userId={userId}
   * Body: ContactRequestDto
   * Returns: ResponseEntity with created contact
   * 
   * Creates a new contact for the user
   */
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

  /**
   * Backend Endpoint: GET /contacts/list?userId={userId}
   * Returns: List<Contact>
   * 
   * Gets all contacts for a user
   */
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

  /**
   * Backend Endpoint: PUT /contacts/update/{id}
   * Body: ContactRequestDto
   * Returns: ResponseEntity with updated contact
   * 
   * Updates an existing contact
   */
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

  /**
   * Backend Endpoint: DELETE /contacts/delete/{id}
   * Returns: Success message string
   * 
   * Deletes a contact
   */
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

  /**
   * Backend Endpoint: GET /contacts/search?userId={userId}&query={query}
   * Returns: List<Contact>
   * 
   * Searches contacts by name or email
   */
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

  /**
   * Backend Endpoint: GET /contacts/sort?userId={userId}&direction={direction}
   * Returns: List<Contact>
   * 
   * Sorts contacts by full name
   * Direction: 'asc' for ascending (default), 'desc' for descending
   */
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
