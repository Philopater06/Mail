import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ComposeService } from '../compose.service';
import { FolderService } from '../services/folder.service';
import { ContactService } from '../services/contact.service';
import { SidebarService } from './sidebar.service';
import { EmailService } from '../email/email.service';
import { Folder, SystemFolder, FolderType } from '../models/folder.model';
import { Contact } from '../models/contact.model';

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
  protected readonly contactService = inject(ContactService);
  protected readonly emailService = inject(EmailService);
  protected readonly sidebarService = inject(SidebarService);
  protected readonly router = inject(Router);

  protected folders = signal<Folder[]>([]);
  protected systemFolders = signal<Folder[]>([]);
  protected userFolders = signal<Folder[]>([]);
  protected showNewFolderDialog = signal(false);
  protected newFolderName = signal('');

  // Contact signals
  protected contacts = signal<Contact[]>([]);
  protected showNewContactDialog = signal(false);
  protected newContactName = signal('');
  protected newContactEmail = signal('');

  constructor() {
    this.loadFolders();
    this.loadContacts();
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
   * Navigate to contacts
   */
  navigateToContacts() {
    this.router.navigate(['/contacts']);
  }

  /**
   * Check if contacts route is active
   */
  isContactsActive(): boolean {
    return this.router.url.includes('/contacts');
  }

  /**
   * Load all contacts from service
   */
  loadContacts() {
    this.contactService.getAllContacts().subscribe({
      next: (contacts) => {
        this.contacts.set(contacts);
      },
      error: (err) => console.error('Failed to load contacts', err)
    });
  }

  /**
   * Navigate to specific contact
   */
  navigateToContact(contactId: string) {
    this.router.navigate(['/contacts', contactId]);
  }

  /**
   * Check if contact is active
   */
  isContactActive(contactId: string): boolean {
    return this.router.url.includes(`/contacts/${contactId}`);
  }

  /**
   * Show new contact dialog
   */
  showCreateContact() {
    this.showNewContactDialog.set(true);
  }

  /**
   * Create new contact
   */
  createContact() {
    const name = this.newContactName().trim();
    const email = this.newContactEmail().trim();
    if (!name || !email) return;

    this.contactService.createContact({
      name,
      emails: [email]
    }).subscribe({
      next: () => {
        this.newContactName.set('');
        this.newContactEmail.set('');
        this.showNewContactDialog.set(false);
        this.loadContacts();
      },
      error: (err) => {
        console.error('Failed to create contact:', err);
        alert('Failed to create contact');
      }
    });
  }

  /**
   * Cancel contact creation
   */
  cancelCreateContact() {
    this.showNewContactDialog.set(false);
    this.newContactName.set('');
    this.newContactEmail.set('');
  }

  /**
   * Delete contact
   */
  deleteContact(contactId: string, event: Event) {
    event.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this contact?')) {
      return;
    }

    this.contactService.deleteContact(contactId).subscribe({
      next: () => {
        this.loadContacts();
      },
      error: (err) => {
        console.error('Failed to delete contact:', err);
        alert('Failed to delete contact');
      }
    });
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
