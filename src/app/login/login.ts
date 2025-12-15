import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  protected loginForm: FormGroup;
  protected loading = signal(false);
  protected errorMessage = signal('');

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  isEmailInvalid(): boolean {
    const emailControl = this.loginForm.get('email');
    return !!(emailControl && emailControl.invalid && emailControl.touched);
  }

  isPasswordInvalid(): boolean {
    const passwordControl = this.loginForm.get('password');
    return !!(passwordControl && passwordControl.invalid && passwordControl.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password }).subscribe({
      next: (response) => {
        this.authService.handleLoginSuccess(response);
        this.loading.set(false);
        // Redirect to mail/inbox after successful login
        this.router.navigate(['/folder', 'inbox']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set('Login failed. Please try again.');
        console.error('Login error:', err);
      }
    });
  }
}
