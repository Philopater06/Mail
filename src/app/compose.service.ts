import { Injectable, signal } from '@angular/core';
import { Email } from './email/email.service';

@Injectable({
  providedIn: 'root',
})
export class ComposeService {
  isComposeOpen = signal(false);
  draftEmail = signal<Partial<Email> | null>(null);

  open(email?: Partial<Email>) {
    this.isComposeOpen.set(true);
    if (email) {
      this.draftEmail.set(email);
    }
  }

  close() {
    this.isComposeOpen.set(false);
    this.draftEmail.set(null);
  }
}
