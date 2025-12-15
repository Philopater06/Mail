import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import './register.css';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  name: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  /**
   * Validate form inputs
   */
  isFormValid(): boolean {
    return (
      this.email.trim() !== '' &&
      this.password.trim() !== '' &&
      this.confirmPassword.trim() !== '' &&
      this.name.trim() !== '' &&
      this.isValidEmail(this.email) &&
      this.password.length >= 6 &&
      this.password === this.confirmPassword
    );
  }

  /**
   * Simple email validation
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get email error message
   */
  getEmailError(): string {
    if (!this.email) return 'Email is required';
    if (!this.isValidEmail(this.email)) return 'Please enter a valid email';
    return '';
  }

  /**
   * Get password error message
   */
  getPasswordError(): string {
    if (!this.password) return 'Password is required';
    if (this.password.length < 6) return 'Password must be at least 6 characters';
    return '';
  }

  /**
   * Get confirm password error message
   */
  getConfirmPasswordError(): string {
    if (!this.confirmPassword) return 'Please confirm password';
    if (this.password !== this.confirmPassword) return 'Passwords do not match';
    return '';
  }

  /**
   * Get name error message
   */
  getNameError(): string {
    if (!this.name) return 'Name is required';
    return '';
  }

  /**
   * Handle register submission
   */
  register(): void {
    if (!this.isFormValid()) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService
      .register({
        email: this.email.toLowerCase(),
        password: this.password,
        confirmPassword: this.confirmPassword,
        name: this.name
      })
      .subscribe({
        next: (response) => {
          this.successMessage = 'Account created successfully! Redirecting to login...';
          this.loading = false;
          
          // Redirect to login after 1.5 seconds
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 1500);
        },
        error: (error) => {
          this.errorMessage = error.message || 'Registration failed. Please try again.';
          this.loading = false;
        }
      });
  }

  /**
   * Handle Enter key press
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && this.isFormValid()) {
      this.register();
    }
  }
}
