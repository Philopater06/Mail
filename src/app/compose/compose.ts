import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComposeService } from '../Services/compose.service';

@Component({
  selector: 'app-compose',
  standalone: true,
  templateUrl: './compose.html',
  styleUrls: ['./compose.css'],
  imports: [CommonModule]
})
export class ComposeComponent {
  protected readonly composeService = inject(ComposeService);

  close(): void {
    this.composeService.close();
  }

  onBackdropClick(event: MouseEvent): void {
    // Close only if clicking directly on the backdrop
    if ((event.target as HTMLElement).classList.contains('compose-backdrop')) {
      this.close();
    }
  }
}
