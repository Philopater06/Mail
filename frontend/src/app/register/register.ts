import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../Services/user.service';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  imports: [CommonModule, ReactiveFormsModule]
})
export class RegisterComponent {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  isLoading = false;

  /**
   * Calls backend endpoint: POST /user/register
   * Body: { name, email, password }
   * Returns: Created user object or error message
   */
  onRegister(): void {
    if (this.registerForm.invalid) {
      alert('Please fill in all fields correctly. Password must be at least 6 characters.');
      return;
    }

    this.isLoading = true;
    const formValue = this.registerForm.value;

    this.userService.register({
      fullName: formValue.name!,
      emailAddress: formValue.email!,
      password: formValue.password!
    }).subscribe({
      next: (response) => {
        console.log('✅ Registration successful:', response);
        this.isLoading = false;
        alert('Registration successful! Please login.');
        // Navigate to login page
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('❌ Registration failed:', error);
        this.isLoading = false;
        const errorMsg = typeof error.error === 'string' ? error.error : error.error?.message;
        alert(errorMsg || 'Registration failed. Email may already be in use.');
      }
    });
  }
}
