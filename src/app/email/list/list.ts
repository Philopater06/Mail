import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmailService } from '../email.service';

@Component({
  selector: 'app-list',
  imports: [RouterLink],
  templateUrl: './list.html',
  styleUrls: ['./list.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListComponent {
  private emailService = inject(EmailService);
  emails = this.emailService.getEmails();
}
