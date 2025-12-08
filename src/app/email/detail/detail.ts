import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EmailService, Email } from '../email.service';
import { switchMap } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-detail',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './detail.html',
  styleUrls: ['./detail.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailComponent {
  private route = inject(ActivatedRoute);
  private emailService = inject(EmailService);

  email: Observable<Email | undefined> = this.route.params.pipe(
    switchMap(params => this.emailService.getEmailById(params['id']))
  );
}
