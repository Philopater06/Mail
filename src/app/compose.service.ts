import { Injectable, signal } from '@angular/core';
import { DraftEmail } from './models/email.model';

@Injectable({
  providedIn: 'root',
})
export class ComposeService {
  isComposeOpen = signal(false);
  draftEmail = signal<Partial<DraftEmail> | null>(null);

  open(email?: Partial<DraftEmail>) {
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
