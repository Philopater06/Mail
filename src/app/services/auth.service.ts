import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
  };
}

/**
 * Authentication Service
 * Manages user login/register/logout with localStorage
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly USER_KEY = 'authUser';
  private readonly USERS_KEY = 'allUsers';
  protected isAuthenticated = signal(this.hasValidUser());

  constructor() {
    // Check if user is already logged in from local storage
    this.isAuthenticated.set(this.hasValidUser());
    // Initialize users list if not exists
    if (!localStorage.getItem(this.USERS_KEY)) {
      localStorage.setItem(this.USERS_KEY, JSON.stringify([]));
    }
  }

  /**
   * Check if user has a valid session
   */
  hasValidUser(): boolean {
    const user = localStorage.getItem(this.USER_KEY);
    return !!user;
  }

  /**
   * Register new user
   */
  register(request: RegisterRequest): Observable<AuthResponse> {
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    if (users.some((u: any) => u.email === request.email)) {
      return throwError(() => new Error('Email already registered'));
    }

    // Create new user
    const newUser = {
      id: `user_${Date.now()}`,
      email: request.email,
      password: request.password, // In real app, hash this!
      name: request.name
    };

    // Store user
    users.push(newUser);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

    // Return response
    const response: AuthResponse = {
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name
      }
    };

    return of(response).pipe(delay(800));
  }

  /**
   * Login with email and password
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    // Check if user exists
    const users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    const user = users.find((u: any) => u.email === request.email && u.password === request.password);

    if (!user) {
      return throwError(() => new Error('Invalid email or password'));
    }

    const response: AuthResponse = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    };

    return of(response).pipe(delay(800));
  }

  /**
   * Handle successful login - store user in local storage
   */
  handleLoginSuccess(response: AuthResponse): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    this.isAuthenticated.set(true);
  }

  /**
   * Logout - clear user from local storage
   */
  logout(): void {
    localStorage.removeItem(this.USER_KEY);
    this.isAuthenticated.set(false);
  }

  /**
   * Get current user from local storage
   */
  getCurrentUser() {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Check if user is authenticated
   */
  isLoggedIn(): boolean {
    return this.hasValidUser();
  }
}
