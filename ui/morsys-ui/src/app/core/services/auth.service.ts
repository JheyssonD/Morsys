import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.model';

const TOKEN_KEY = 'morsys_token';
const USERNAME_KEY = 'morsys_user';
const ROLE_KEY = 'morsys_role';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  isLoggedIn = signal<boolean>(false);
  currentUser = signal<string | null>(null);
  currentRole = signal<string | null>(null);

  constructor() {
    // Restore state from storage on startup
    const token = this.getToken();
    if (token) {
      this.isLoggedIn.set(true);
      this.currentUser.set(localStorage.getItem(USERNAME_KEY));
      this.currentRole.set(localStorage.getItem(ROLE_KEY));
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', request).pipe(
      tap(response => {
        localStorage.setItem(TOKEN_KEY, response.token);
        localStorage.setItem(USERNAME_KEY, response.userName);
        localStorage.setItem(ROLE_KEY, response.role);
        this.isLoggedIn.set(true);
        this.currentUser.set(response.userName);
        this.currentRole.set(response.role);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(ROLE_KEY);
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.currentRole.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }
}
