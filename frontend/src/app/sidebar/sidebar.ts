import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ComposeService } from '../Services/compose.service';
import { ContactService, Contact, ContactRequestDto } from '../Services/contact.service';
import { LabelService } from '../Services/label.service';
import { Label } from '../models/label.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  imports: [CommonModule, RouterModule]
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
}