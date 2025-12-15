import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ComposeService } from '../compose.service';
import { FolderService } from '../services/folder.service';
import { SidebarService } from './sidebar.service';
import { EmailService } from '../email/email.service';
import { Folder, SystemFolder, FolderType } from '../models/folder.model';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule]
})
export class SidebarComponent {
  protected readonly composeService = inject(ComposeService);
  protected readonly folderService = inject(FolderService);
  protected readonly emailService = inject(EmailService);
  protected readonly sidebarService = inject(SidebarService);
  protected readonly router = inject(Router);

  protected folders = signal<Folder[]>([]);
  protected systemFolders = signal<Folder[]>([]);
  protected userFolders = signal<Folder[]>([]);
    protected showNewFolderDialog = signal(false);
  protected newFolderName = signal('');

  constructor() {
    this.loadFolders();
  }

  /**
   * Load all folders from service
   */
  loadFolders() {
    // Get computed counts from EmailService and apply to generated folders
    const applyCounts = () => {
      const counts = this.emailService.computeFolderCounts();
      this.folderService.getAllFolders().subscribe({
        next: (folders) => {
          const patched = folders.map(f => ({
            ...f,
            emailCount: counts[f.id]?.emailCount || 0,
            unreadCount: counts[f.id]?.unreadCount || 0
          }));
          this.folders.set(patched);
          this.systemFolders.set(patched.filter(f => f.type === FolderType.SYSTEM));
          this.userFolders.set(patched.filter(f => f.type === FolderType.USER));
        },
        error: (err) => console.error('Failed to load folders', err)
      });
    };

    // initial
    applyCounts();

    // refresh when emails change
    this.emailService.emailsChanged$.subscribe(() => applyCounts());
  }

  /**
   * Navigate to folder
   */
  navigateToFolder(folderId: string) {
    this.router.navigate(['/folder', folderId]);
  }

  /**
   * Toggle sidebar collapsed state
   */
  toggleCollapse() {
    // retired - use SidebarService instead
    this.sidebarService.toggle();
  }

  /**
   * Show new folder dialog
   */
  showCreateFolder() {
    this.showNewFolderDialog.set(true);
  }

  /**
   * Create new folder
   */
  createFolder() {
    const name = this.newFolderName().trim();
    if (!name) return;

    this.folderService.createFolder({
      name,
      icon: '📁',
      color: '#666'
    }).subscribe({
      next: () => {
        this.newFolderName.set('');
        this.showNewFolderDialog.set(false);
        this.loadFolders();
      },
      error: (err) => {
        console.error('Failed to create folder:', err);
        alert('Failed to create folder');
      }
    });
  }

  /**
   * Cancel folder creation
   */
  cancelCreateFolder() {
    this.showNewFolderDialog.set(false);
    this.newFolderName.set('');
  }

  /**
   * Delete user folder
   */
  deleteFolder(folderId: string, event: Event) {
    event.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this folder?')) {
      return;
    }

    this.folderService.deleteFolder(folderId).subscribe({
      next: () => {
        this.loadFolders();
      },
      error: (err) => {
        console.error('Failed to delete folder:', err);
        alert('Failed to delete folder');
      }
    });
  }

  /**
   * Check if current route matches folder
   */
  isActive(folderId: string): boolean {
    return this.router.url.includes(folderId);
  }
}
