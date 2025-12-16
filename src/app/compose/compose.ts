import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComposeService } from '../Services/compose.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-compose',
  standalone: true,
  templateUrl: './compose.html',
  styleUrls: ['./compose.css'],
  imports: [CommonModule,ReactiveFormsModule]
})

export class Compose {
  protected readonly composeService = inject(ComposeService);
  private fb = inject(FormBuilder);

  composeForm = this.fb.group({
    receiverEmails: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    body: ['', Validators.required],
    priority: [1] // Default priority
  });

  selectedFiles: File[] = [];

  onFileSelected(event: any): void {
    if (event.target.files) {
      
      this.selectedFiles = Array.from(event.target.files); 
    }
  }


  close(): void {
    this.composeService.close();
  }

  onBackdropClick(event: MouseEvent): void {
    // Close only if clicking directly on the backdrop
    if ((event.target as HTMLElement).classList.contains('compose-backdrop')) {
      this.close();
    }
  }

  saveDraft (): void {
    if (this.composeForm.invalid) {
      alert("Please fill in all required fields.");
      return;
    }
    const currentUserId = 1;
    const formValue = this.composeForm.value;

    const draftData = {
      receiverEmails: [formValue.receiverEmails], 
      subject: formValue.subject,
      body: formValue.body,
      priority: formValue.priority,
      isDraft: true
    };

    this.composeService.saveDraft(currentUserId,draftData,this.selectedFiles).subscribe({
      next: (response) => {
        console.log('Draft saved successfully:', response);
        this.close();
        this.composeForm.reset();
        this.selectedFiles = [];
        alert("Draft saved successfully");
        this.composeService.close();

      },
      error: (error) => {
        console.error('Error saving draft:', error);
        const errorMsg = typeof error.error === 'string' ? error.error : error.error?.message;
        alert(errorMsg || 'Failed to save draft.');
      }
    });
  }
}
