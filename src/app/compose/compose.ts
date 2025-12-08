import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Email, EmailService } from '../email/email.service';
import { ComposeService } from '../compose.service';
import { effect } from '@angular/core';

@Component({
  selector: 'app-compose',
  templateUrl: './compose.html',
  styleUrls: ['./compose.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
})
export class ComposeComponent {
  protected readonly composeService = inject(ComposeService);
  protected readonly emailService = inject(EmailService);

  protected email: Partial<Email> = {};

  constructor() {
    effect(() => {
      const draft = this.composeService.draftEmail();
      this.email = draft ? { ...draft } : {};
    });
  }

  send() {
    this.emailService.send(this.email as Email);
    this.composeService.close();
  }

  close() {
    if (this.email.subject || this.email.body || this.email.to) {
      this.emailService.saveDraft(this.email);
    }
    this.composeService.close();
  }
}
