import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface UserRequestDto {
  fullName?: string;
  emailAddress: string;
  password: string;
  isAuthenticated?: boolean;
  errorMSG?: string;
  userId?: number;
}

export interface User {
  userId: number;
  email: string;
  fullName: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  /**
   * Backend Endpoint: POST /user/register
   * Body: UserRequestDto
   * Returns: ResponseEntity with created user or error message
   * 
   * Registers a new user account
   */
  register(userDto: UserRequestDto): Observable<any> {
    console.log(`📝 Calling register`);
    console.log('   User Data:', { email: userDto.emailAddress, name: userDto.fullName });
    
    return this.http.post(
      `${this.apiUrl}/user/register`,
      userDto
    ).pipe(
      tap(response => {
        console.log(`✅ register Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: POST /user/login
   * Body: UserRequestDto
   * Returns: ResponseEntity with user data or error message
   * 
   * Authenticates a user and returns user information
   */
  login(userDto: UserRequestDto): Observable<any> {
    console.log(`🔐 Calling login`);
    console.log('   Email:', userDto.emailAddress);
    
    return this.http.post(
      `${this.apiUrl}/user/login`,
      userDto
    ).pipe(
      tap(response => {
        console.log(`✅ login Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: DELETE /user/deleteUser
   * Body: userId (Long)
   * Returns: ResponseEntity<String> with success message
   * 
   * Deletes a user account
   */
  deleteUser(userId: number): Observable<string> {
    console.log(`🗑️ Calling deleteUser - UserId: ${userId}`);
    
    return this.http.delete<string>(
      `${this.apiUrl}/user/deleteUser`,
      { 
        body: userId,
        responseType: 'text' as 'json'
      }
    ).pipe(
      tap(response => {
        console.log(`✅ deleteUser Response:`, response);
      })
    );
  }

  /**
   * Backend Endpoint: GET /user/getAll
   * Returns: List<User>
   * 
   * Gets all users (admin function)
   */
  getAllUsers(): Observable<User[]> {
    console.log(`👥 Calling getAllUsers`);
    
    return this.http.get<User[]>(
      `${this.apiUrl}/user/getAll`
    ).pipe(
      tap(response => {
        console.log(`✅ getAllUsers Response:`, response);
        console.log(`   - Returned ${response.length} users`);
      })
    );
  }
}
