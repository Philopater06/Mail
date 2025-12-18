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
  backendError: string = '';
  showPassword = false;

  onLogin(): void {
    // 1. Verify button click
    console.log('🔹 1. Button Clicked'); 

    // 2. Check Form Validity
    console.log('🔹 2. Form Valid?', this.loginForm.valid);
    console.log('🔹 3. Form Values:', this.loginForm.value);

    if (this.loginForm.invalid) {
      console.error('❌ Form is invalid. Errors:', this.loginForm.controls['email'].errors);
      this.backendError = "Please fill in all fields correctly.";
      return;
    }

    this.isLoading = true;
    console.log('🔹 4. Calling Service...');

    this.userService.login({
      emailAddress: this.loginForm.value.email!,
      password: this.loginForm.value.password!
    }).subscribe({
      next: (response) => {
        console.log('✅ 5. Service Responded:', response);
        this.isLoading = false;

        if (response.isAuthenticated) {
          console.log('✅ Authorized! Navigating...');
          localStorage.setItem('user', response.userId);
          // localStorage.setItem('username', response.fullName);
          this.router.navigate(['/folder/inbox']);
        } else {
          console.warn('⚠️ Login Rejected:', response.errorMSG);
          this.backendError = response.errorMSG || 'Invalid Credentials';
        }
      },
      error: (error) => {
        console.error('❌ 5. HTTP Error:', error);
        this.isLoading = false;
        this.backendError = 'Server connection failed.';
      }
    });
  }
}