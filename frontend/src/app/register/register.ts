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
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  isLoading = false;
  passwordsMismatch = false;
  showPassword = false;
  showConfirmPassword = false;

  backendNameError: string | null = '';
  backendEmailError: string | null = '';
  backendPasswordError: string | null = '';

  onRegister(): void {
    console.log('🔹 1. Register Button Clicked');

    // Reset backend errors
    this.clearBackendErrors();

    // Log form validity
    console.log('🔹 2. Form Valid?', this.registerForm.valid);
    console.log('🔹 3. Form Values:', this.registerForm.value);

    if (this.registerForm.invalid) {
      console.error('❌ Form is INVALID');

      Object.keys(this.registerForm.controls).forEach(field => {
        const control = this.registerForm.get(field);
        if (control?.invalid) {
          console.error(`❌ Field "${field}" Errors:`, control.errors);
        }
      });

      return; // Stop execution
    }

    this.isLoading = true;
    console.log('🔹 4. Calling Register Service...');

    const formValue = this.registerForm.value;

    this.userService.register({
      fullName: formValue.name!,
      emailAddress: formValue.email!,
      password: formValue.password!,
    }).subscribe({
      next: (response) => {
        this.isLoading = false;

        console.log('✅ 5. Service Responded:', response);

        if(this.passwordsMatchValidator(formValue.password!, formValue.confirmPassword!)){
          this.passwordsMismatch = true;
        }

        if (response.isAuthenticated && !this.passwordsMismatch) {
          console.log('✅ Registration SUCCESS');

          localStorage.setItem(
            'user',
            response.userId
          );
          // localStorage.setItem('username', response.fullName);

          this.router.navigate(['/folder/inbox']);
        } else {
          console.warn('⚠️ Registration Rejected:', response.errorMSG);
          this.parseBackendError(response.errorMSG);
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('❌ 5. HTTP ERROR:', error);

        if (error.error) {
          console.error('❌ Backend Error Body:', error.error);
        }
      }
    });
  }

  private parseBackendError(msg: string | undefined): void {
    if (!msg) {
      console.warn('⚠️ Backend returned empty error message');
      return;
    }

    console.warn('⚠️ Backend Validation Error:', msg);

    const lowerMsg = msg.toLowerCase();

    if (lowerMsg.includes('email')) {
      this.backendEmailError = msg;
    } else if (lowerMsg.includes('password')) {
      this.backendPasswordError = msg;
    } else if (lowerMsg.includes('name')) {
      this.backendNameError = msg;
    } else {
      console.warn('⚠️ Unclassified backend error:', msg);
    }
  }

  private clearBackendErrors(): void {
    this.backendNameError = null;
    this.backendEmailError = null;
    this.backendPasswordError = null;
  }

  private passwordsMatchValidator(psw : string, cnfPsw: string) {
    const password = psw;
    const confirmPassword = cnfPsw;

    if (!password || !confirmPassword) {
      return null; // let required validators handle empty fields
    }

    return password === confirmPassword ? false : true;
  }

}
