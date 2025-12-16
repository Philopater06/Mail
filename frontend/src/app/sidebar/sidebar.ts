import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; // 1. Import RouterModule
import { ComposeService } from '../Services/compose.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  imports: [CommonModule, RouterModule] // 2. Add RouterModule here
})
export class SidebarComponent {
  protected readonly composeService = inject(ComposeService);

  openCompose(): void {
    this.composeService.open();
  }
}