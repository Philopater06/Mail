import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ComposeService } from '../compose.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  protected readonly composeService = inject(ComposeService);
}
