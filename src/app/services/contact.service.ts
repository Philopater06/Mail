import { Injectable, signal } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { 
  Contact, 
  CreateContactRequest, 
  UpdateContactRequest,
  ContactSortField,
  ContactSearchParams
} from '../models/contact.model';
import { SortDirection } from '../models/email.model';

/**
 * Contact Service with Backend Integration Points
 */
@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private readonly API_URL = 'http://localhost:8080/api';
  
  private mockContacts = signal<Contact[]>(this.generateMockContacts());

  /**
   * Get all contacts
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/contacts
   * Query Params: sortField, sortDirection
   * Response: Contact[]
   */
  getAllContacts(
    sortField?: ContactSortField,
    sortDirection?: SortDirection
  ): Observable<Contact[]> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<Contact[]>(`${this.API_URL}/contacts`, {
    //   params: { sortField, sortDirection }
    // });

    let contacts = [...this.mockContacts()];
    if (sortField) {
      contacts = this.sortContacts(contacts, sortField, sortDirection || SortDirection.ASC);
    }
    return of(contacts).pipe(delay(200));
  }

  /**
   * Get contact by ID
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/contacts/{id}
   * Response: Contact
   */
  getContactById(id: string): Observable<Contact | undefined> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<Contact>(`${this.API_URL}/contacts/${id}`);

    const contact = this.mockContacts().find(c => c.id === id);
    return of(contact).pipe(delay(200));
  }

  /**
   * Create new contact
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/contacts
   * Body: CreateContactRequest
   * Response: Contact
   */
  createContact(request: CreateContactRequest): Observable<Contact> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<Contact>(`${this.API_URL}/contacts`, request);

    const newContact: Contact = {
      id: `contact-${Date.now()}`,
      name: request.name,
      emails: request.emails,
      phone: request.phone,
      notes: request.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
      isFavorite: false
    };

    this.mockContacts.update(contacts => [...contacts, newContact]);
    return of(newContact).pipe(delay(300));
  }

  /**
   * Update contact
   * 
   * BACKEND INTEGRATION:
   * HTTP PUT: ${API_URL}/contacts/{id}
   * Body: UpdateContactRequest
   * Response: Contact
   */
  updateContact(id: string, request: UpdateContactRequest): Observable<Contact> {
    // TODO: Replace with actual HTTP call
    // return this.http.put<Contact>(`${this.API_URL}/contacts/${id}`, request);

    let updatedContact: Contact | undefined;
    this.mockContacts.update(contacts => 
      contacts.map(c => {
        if (c.id === id) {
          updatedContact = { ...c, ...request, updatedAt: new Date() };
          return updatedContact;
        }
        return c;
      })
    );

    return of(updatedContact!).pipe(delay(300));
  }

  /**
   * Delete contact
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/contacts/{id}
   */
  deleteContact(id: string): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/contacts/${id}`);

    this.mockContacts.update(contacts => contacts.filter(c => c.id !== id));
    return of(void 0).pipe(delay(200));
  }

  /**
   * Search contacts
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/contacts/search
   * Body: ContactSearchParams
   * Response: Contact[]
   */
  searchContacts(searchParams: ContactSearchParams): Observable<Contact[]> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<Contact[]>(`${this.API_URL}/contacts/search`, searchParams);

    const query = searchParams.query.toLowerCase();
    const filtered = this.mockContacts().filter(contact => {
      return searchParams.searchIn.some(field => {
        switch (field) {
          case 'name':
            return contact.name.toLowerCase().includes(query);
          case 'email':
            return contact.emails.some(e => e.toLowerCase().includes(query));
          default:
            return false;
        }
      });
    });

    return of(filtered).pipe(delay(200));
  }

  /**
   * Toggle favorite status
   * 
   * BACKEND INTEGRATION:
   * HTTP PATCH: ${API_URL}/contacts/{id}/favorite
   * Body: { isFavorite: boolean }
   */
  toggleFavorite(id: string): Observable<Contact> {
    // TODO: Replace with actual HTTP call
    // return this.http.patch<Contact>(`${this.API_URL}/contacts/${id}/favorite`, {});

    let updatedContact: Contact | undefined;
    this.mockContacts.update(contacts => 
      contacts.map(c => {
        if (c.id === id) {
          updatedContact = { ...c, isFavorite: !c.isFavorite };
          return updatedContact;
        }
        return c;
      })
    );

    return of(updatedContact!).pipe(delay(200));
  }

  // Helper methods
  private sortContacts(
    contacts: Contact[], 
    field: ContactSortField, 
    direction: SortDirection
  ): Contact[] {
    return [...contacts].sort((a, b) => {
      let comparison = 0;
      switch (field) {
        case ContactSortField.NAME:
          comparison = a.name.localeCompare(b.name);
          break;
        case ContactSortField.CREATED_AT:
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case ContactSortField.UPDATED_AT:
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime();
          break;
      }
      return direction === SortDirection.ASC ? comparison : -comparison;
    });
  }

  private generateMockContacts(): Contact[] {
    const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Williams', 'Charlie Brown'];
    return names.map((name, i) => ({
      id: `contact-${i + 1}`,
      name,
      emails: [`${name.toLowerCase().replace(' ', '.')}@example.com`],
      phone: `+1-555-${1000 + i}`,
      notes: `Notes for ${name}`,
      createdAt: new Date(Date.now() - i * 86400000),
      updatedAt: new Date(Date.now() - i * 86400000),
      isFavorite: i % 3 === 0
    }));
  }
}