import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EmailService } from '../email.service';
import { ComposeService } from '../../compose.service';

@Component({
  selector: 'app-drafts',
  templateUrl: './drafts.html',
  styleUrls: ['./drafts.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DraftsComponent {
  protected readonly emailService = inject(EmailService);
  protected readonly composeService = inject(ComposeService);

  protected drafts = this.emailService.getDrafts();

  openDraft(draft: any) {
    this.composeService.open(draft);
  }
}
