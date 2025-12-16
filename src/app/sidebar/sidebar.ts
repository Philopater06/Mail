import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComposeService } from '../Services/compose.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  imports: [CommonModule]
})
export class SidebarComponent {
  protected readonly composeService = inject(ComposeService);

  openCompose(): void {
    this.composeService.open();
  }
}
