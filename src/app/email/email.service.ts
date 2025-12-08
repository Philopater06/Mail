import { Injectable, signal } from '@angular/core';
import { EMAILS } from './mock-emails';
import { of } from 'rxjs';

export interface Email {
  id: string;
  sender: string;
  title: string;
  time: string;
  unread: boolean;
  to?: string;
  subject?: string;
  body?: string;
  content?: string; // Add content for detail view
}

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private emails = signal<Email[]>(EMAILS.map(e => ({...e, content: `This is the full content of the email with the title: "${e.title}". It could be a longer text, but for now, this is just a sample.`})));
  private drafts = signal<Email[]>([]);

  getEmails() {
    return this.emails.asReadonly();
  }

  getDrafts() {
    return this.drafts.asReadonly();
  }

  getEmailById(id: string) {
    const email = this.emails().find(e => e.id === id);
    return of(email); // returning as an observable for future async operations
  }

  saveDraft(email: Partial<Email>) {
    const existingDraftIndex = this.drafts().findIndex(d => d.id === email.id);
    if (existingDraftIndex > -1) {
      this.drafts.update(drafts => {
        drafts[existingDraftIndex] = { ...drafts[existingDraftIndex], ...email };
        return drafts;
      });
    } else {
      const newDraft: Email = {
        id: `draft-${Date.now()}`,
        sender: 'me',
        title: email.subject || '(no subject)',
        time: new Date().toLocaleTimeString(),
        unread: true,
        ...email
      };
      this.drafts.update(drafts => [...drafts, newDraft]);
    }
  }

  send(email: Email) {
    console.log('Sending email:', email);
    // remove from drafts if it was a draft
    this.drafts.update(drafts => drafts.filter(d => d.id !== email.id));
  }
}
