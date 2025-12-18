import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ComposeService } from '../Services/compose.service';
import { ContactService, Contact, ContactRequestDto } from '../Services/contact.service';
import { LabelService } from '../Services/label.service';
import { Label } from '../models/label.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  imports: [CommonModule, RouterModule, FormsModule]
})
export class SidebarComponent implements OnInit {
  protected readonly composeService = inject(ComposeService);
  private readonly contactService = inject(ContactService);
  private readonly labelService = inject(LabelService);
  private readonly cdr = inject(ChangeDetectorRef);

  contacts: Contact[] = [];
  labels: Label[] = [];
  loadingContacts = false;
  loadingLabels = false;
  error?: string;
  userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;
  
  // Contact search and sort
  contactSearchQuery: string = '';
  contactSortDirection: string = 'asc';

  openCompose(): void {
    this.composeService.open();
  }

  ngOnInit(): void {
    this.fetchContacts();
    this.fetchLabels();
  }

  fetchContacts(): void {
    this.loadingContacts = true;
    this.error = undefined;
    this.cdr.markForCheck();
    
    this.contactService.getContacts(this.userId).subscribe({
      next: (list) => {
        this.contacts = list;
        this.loadingContacts = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to load contacts:', err);
        this.contacts = [];
        this.error = 'Could not load contacts';
        this.loadingContacts = false;
        this.cdr.markForCheck();
      }
    });
  }

  addContactPrompt(): void {
    const fullName = prompt('Enter contact name');
    const email = prompt('Enter contact email');
    if (!fullName || !email) { return; }
    const dto: ContactRequestDto = { fullName, email };
    this.contactService.addContact(this.userId, dto).subscribe({
      next: (response) => {
        if (typeof response === 'string') {
          alert(response);
        } else {
          alert('Contact added successfully!');
        }
        this.fetchContacts();
      },
      error: (err) => {
        const errorMsg = err.error || 'Failed to add contact';
        alert(errorMsg);
        console.error('Failed to add contact', err);
      }
    });
  }

  updateContactPrompt(contactId: number, currentFullName: string, currentEmail: string): void {
    const fullName = prompt('Enter contact name:', currentFullName);
    if (fullName === null) { return; } // User clicked cancel
    
    const email = prompt('Enter contact email:', currentEmail);
    if (email === null) { return; } // User clicked cancel
    
    if (!fullName.trim() || !email.trim()) {
      alert('Both name and email are required');
      return;
    }
    
    const dto: ContactRequestDto = { fullName: fullName.trim(), email: email.trim() };
    this.contactService.updateContact(contactId, dto).subscribe({
      next: (response) => {
        if (typeof response === 'string') {
          alert(response);
        } else {
          alert('Contact updated successfully!');
        }
        this.fetchContacts();
      },
      error: (err) => {
        const errorMsg = err.error || 'Failed to update contact';
        alert(errorMsg);
        console.error('Failed to update contact', err);
      }
    });
  }

  deleteContact(id: number): void {
    if (!confirm('Delete this contact?')) { return; }
    this.contactService.deleteContact(id).subscribe({
      next: (response) => {
        alert(response || 'Contact deleted successfully!');
        this.fetchContacts();
      },
      error: (err) => {
        alert('Failed to delete contact');
        console.error('Failed to delete contact', err);
      }
    });
  }

  openComposeForContact(email: string): void {
    console.log('📧 Sidebar opening compose for', email);
    this.composeService.open(email);
  }

  searchContacts(): void {
    if (!this.contactSearchQuery || this.contactSearchQuery.trim() === '') {
      this.fetchContacts();
      return;
    }
    
    this.loadingContacts = true;
    this.error = undefined;
    this.cdr.markForCheck();
    
    this.contactService.searchContacts(this.userId, this.contactSearchQuery.trim()).subscribe({
      next: (list) => {
        this.contacts = list;
        this.loadingContacts = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to search contacts:', err);
        this.contacts = [];
        this.error = 'Could not search contacts';
        this.loadingContacts = false;
        this.cdr.markForCheck();
      }
    });
  }

  sortContacts(): void {
    this.loadingContacts = true;
    this.error = undefined;
    this.cdr.markForCheck();
    
    this.contactService.sortContacts(this.userId, this.contactSortDirection).subscribe({
      next: (list) => {
        this.contacts = list;
        this.loadingContacts = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to sort contacts:', err);
        this.error = 'Could not sort contacts';
        this.loadingContacts = false;
        this.cdr.markForCheck();
      }
    });
  }

  toggleSortDirection(): void {
    this.contactSortDirection = this.contactSortDirection === 'asc' ? 'desc' : 'asc';
    this.sortContacts();
  }

  clearContactSearch(): void {
    this.contactSearchQuery = '';
    this.fetchContacts();
  }

  fetchLabels(): void {
    this.loadingLabels = true;
    this.labelService.getAllLabels(this.userId).subscribe({
      next: (list) => {
        this.labels = list;
        this.loadingLabels = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to load labels:', err);
        this.labels = [];
        this.loadingLabels = false;
        this.cdr.markForCheck();
      }
    });
  }

  addLabelPrompt(): void {
    const labelName = prompt('Enter label name');
    if (!labelName || labelName.trim() === '') { return; }
    
    const request = { userId: this.userId, name: labelName.trim() };
    console.log('🏷️ Creating label:', request);
    
    this.labelService.createLabel(request).subscribe({
      next: (response) => {
        console.log('✅ Label created successfully:', response);
        alert('Label created successfully!');
        this.fetchLabels();
      },
      error: (err) => {
        console.error('❌ Error creating label:', err);
        console.error('Error details:', {
          status: err.status,
          error: err.error,
          message: err.message
        });
        
        let errorMsg = 'Failed to create label';
        if (typeof err.error === 'string') {
          errorMsg = err.error;
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        alert(errorMsg);
        console.error('Failed to create label', err);
      }
    });
  }

  deleteLabel(labelId: number): void {
    if (!confirm('Delete this label?')) { return; }
    
    this.labelService.deleteLabel(this.userId, labelId).subscribe({
      next: (response) => {
        alert(response || 'Label deleted successfully!');
        this.fetchLabels();
      },
      error: (err) => {
        const errorMsg = err.error || 'Failed to delete label';
        alert(errorMsg);
        console.error('Failed to delete label', err);
      }
    });
  }

  renameLabel(labelId: number, currentName: string): void {
    const newName = prompt('Enter new label name:', currentName);
    if (!newName || newName.trim() === '' || newName.trim() === currentName) { return; }
    
    console.log('✏️ Renaming label:', { labelId, oldName: currentName, newName: newName.trim() });
    
    this.labelService.renameLabel(this.userId, labelId, newName.trim()).subscribe({
      next: (response) => {
        console.log('✅ Label renamed successfully:', response);
        alert(`Label renamed to "${newName.trim()}" successfully!`);
        this.fetchLabels();
      },
      error: (err) => {
        console.error('❌ Error renaming label:', err);
        
        let errorMsg = 'Failed to rename label';
        if (typeof err.error === 'string') {
          if (err.error.includes('already label with this name')) {
            errorMsg = 'A label with this name already exists. Please choose a different name.';
          } else if (err.error.includes('not found')) {
            errorMsg = 'Label not found. It may have been deleted.';
          } else if (err.error.includes('do not own')) {
            errorMsg = 'You do not have permission to rename this label.';
          } else {
            errorMsg = err.error;
          }
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        }
        
        alert(errorMsg);
        console.error('Failed to rename label', err);
      }
    });
  }
}