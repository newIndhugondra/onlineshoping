import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { 
  User, 
  AuthTokens, 
  LoginRequest, 
  RegisterRequest, 
  PasswordResetRequest, 
  PasswordChangeRequest, 
  AuthResponse 
} from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = environment.apiUrl;
  private readonly TOKEN_KEY = 'oss_access_token';
  private readonly REFRESH_TOKEN_KEY = 'oss_refresh_token';
  private readonly USER_KEY = 'oss_user';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);

  public currentUser$ = this.currentUserSubject.asObservable();
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.getAccessToken();
    const user = this.getStoredUser();
    
    if (token && user) {
      this.currentUserSubject.next(user);
      this.isAuthenticatedSubject.next(true);
    }
  }

  // Authentication Methods
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, request)
      .pipe(
        tap(response => {
          if (response.tokens && !response.requiresTwoFactor) {
            this.setAuthData(response);
          }
        }),
        catchError(this.handleError)
      );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, request)
      .pipe(
        tap(response => {
          if (response.tokens) {
            this.setAuthData(response);
          }
        }),
        catchError(this.handleError)
      );
  }

  logout(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    
    return this.http.post(`${this.API_URL}/auth/logout`, { refreshToken })
      .pipe(
        tap(() => this.clearAuthData()),
        catchError(() => {
          this.clearAuthData();
          return throwError('Logout failed');
        })
      );
  }

  refreshToken(): Observable<AuthTokens> {
    const refreshToken = this.getRefreshToken();
    
    return this.http.post<AuthTokens>(`${this.API_URL}/auth/refresh`, { refreshToken })
      .pipe(
        tap(tokens => {
          this.setTokens(tokens);
        }),
        catchError(error => {
          this.clearAuthData();
          return throwError(error);
        })
      );
  }

  // Two-Factor Authentication
  enableTwoFactor(): Observable<{ qrCode: string; backupCodes: string[] }> {
    return this.http.post<{ qrCode: string; backupCodes: string[] }>(
      `${this.API_URL}/auth/2fa/enable`, {}
    ).pipe(catchError(this.handleError));
  }

  verifyTwoFactor(code: string): Observable<{ success: boolean; backupCodes?: string[] }> {
    return this.http.post<{ success: boolean; backupCodes?: string[] }>(
      `${this.API_URL}/auth/2fa/verify`, { code }
    ).pipe(catchError(this.handleError));
  }

  disableTwoFactor(password: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.API_URL}/auth/2fa/disable`, { password }
    ).pipe(catchError(this.handleError));
  }

  // Password Management
  requestPasswordReset(request: PasswordResetRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/auth/password-reset/request`, request
    ).pipe(catchError(this.handleError));
  }

  resetPassword(token: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/auth/password-reset/confirm`, 
      { token, newPassword }
    ).pipe(catchError(this.handleError));
  }

  changePassword(request: PasswordChangeRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/auth/password/change`, request
    ).pipe(catchError(this.handleError));
  }

  // Email Verification
  sendEmailVerification(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/auth/email/send-verification`, {}
    ).pipe(catchError(this.handleError));
  }

  verifyEmail(token: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/auth/email/verify`, { token }
    ).pipe(catchError(this.handleError));
  }

  // Social Authentication
  loginWithGoogle(): void {
    window.location.href = `${this.API_URL}/auth/google`;
  }

  loginWithFacebook(): void {
    window.location.href = `${this.API_URL}/auth/facebook`;
  }

  loginWithApple(): void {
    window.location.href = `${this.API_URL}/auth/apple`;
  }

  // User Profile
  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/auth/me`)
      .pipe(
        tap(user => {
          this.currentUserSubject.next(user);
          this.setStoredUser(user);
        }),
        catchError(this.handleError)
      );
  }

  updateProfile(userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/auth/profile`, userData)
      .pipe(
        tap(user => {
          this.currentUserSubject.next(user);
          this.setStoredUser(user);
        }),
        catchError(this.handleError)
      );
  }

  deleteAccount(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/auth/account`)
      .pipe(
        tap(() => this.clearAuthData()),
        catchError(this.handleError)
      );
  }

  // Utility Methods
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  getCurrentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUserValue();
    return user?.role === role;
  }

  hasPermission(permission: string): boolean {
    const user = this.getCurrentUserValue();
    return user?.permissions?.includes(permission) || false;
  }

  // Token Management
  getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  // Private Methods
  private setAuthData(response: AuthResponse): void {
    this.setTokens(response.tokens);
    this.setStoredUser(response.user);
    this.currentUserSubject.next(response.user);
    this.isAuthenticatedSubject.next(true);
  }

  private setTokens(tokens: AuthTokens): void {
    localStorage.setItem(this.TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refreshToken);
  }

  private setStoredUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private getStoredUser(): User | null {
    const userData = localStorage.getItem(this.USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/auth/login']);
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('Auth Service Error:', error);
    return throwError(errorMessage);
  }
}

