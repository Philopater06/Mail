import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ComposeService } from '../Services/compose.service';
import { ContactService, Contact, ContactRequestDto } from '../Services/contact.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
  imports: [CommonModule, RouterModule] // 2. Add RouterModule here
})
export class SidebarComponent implements OnInit {
  protected readonly composeService = inject(ComposeService);
  private readonly contactService = inject(ContactService);
  private readonly cdr = inject(ChangeDetectorRef);

  contacts: Contact[] = [];
  loadingContacts = false;
  error?: string;
  userId = localStorage.getItem('user') ? parseInt(localStorage.getItem('user')!) : 1;

  openCompose(): void {
    this.composeService.open();
  }

  ngOnInit(): void {
    this.fetchContacts();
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
}