import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ComposeService } from '../compose.service';
import { FolderService } from '../services/folder.service';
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
  protected readonly router = inject(Router);

  protected folders = signal<Folder[]>([]);
  protected systemFolders = signal<Folder[]>([]);
  protected userFolders = signal<Folder[]>([]);
  protected isCollapsed = signal(false);
  protected showNewFolderDialog = signal(false);
  protected newFolderName = signal('');

  constructor() {
    this.loadFolders();
  }

  /**
   * Load all folders from service
   */
  loadFolders() {
    this.folderService.getAllFolders().subscribe({
      next: (folders) => {
        this.folders.set(folders);
        this.systemFolders.set(folders.filter(f => f.type === FolderType.SYSTEM));
        this.userFolders.set(folders.filter(f => f.type === FolderType.USER));
      },
      error: (err) => console.error('Failed to load folders:', err)
    });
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
    this.isCollapsed.update(v => !v);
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
