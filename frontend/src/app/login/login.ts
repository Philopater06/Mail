import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../Services/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  imports: [CommonModule, ReactiveFormsModule]
})
export class LoginComponent {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  isLoading = false;

  /**
   * Calls backend endpoint: POST /user/login
   * Body: { email, password }
   * Returns: User object or error message
   */
  onLogin(): void {
    if (this.loginForm.invalid) {
      alert('Please fill in all fields correctly.');
      return;
    }

    this.isLoading = true;
    const formValue = this.loginForm.value;

    this.userService.login({
      emailAddress: formValue.email!,
      password: formValue.password!
    }).subscribe({
      next: (response) => {
        console.log('✅ Login successful:', response);
        // Store user data in localStorage - backend returns UserRequestDto
        localStorage.setItem('userEmail', response.emailAddress || formValue.email!);
        localStorage.setItem('userName', response.fullName || '');
        this.isLoading = false;
        // Navigate to inbox
        this.router.navigate(['/folder/inbox']);
      },
      error: (error) => {
        console.error('❌ Login failed:', error);
        this.isLoading = false;
        const errorMsg = typeof error.error === 'string' ? error.error : error.error?.message;
        alert(errorMsg || 'Login failed. Please check your credentials.');
      }
    });
  }
}