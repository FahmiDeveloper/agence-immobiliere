import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthUser, LoginResponse, UserRole } from './models';

const TOKEN_KEY = 'agence_token';
const USER_KEY = 'agence_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenState = signal<string | null>(readStorage(TOKEN_KEY));
  private readonly userState = signal<AuthUser | null>(readUser());

  readonly user = this.userState.asReadonly();
  readonly token = this.tokenState.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenState());
  readonly isManager = computed(() => this.userState()?.role === 'MANAGER');

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/api/auth/login`, { email, password })
      .pipe(
        tap((response) => {
          this.tokenState.set(response.token);
          this.userState.set(response.user);
          localStorage.setItem(TOKEN_KEY, response.token);
          localStorage.setItem(USER_KEY, JSON.stringify(response.user));
        })
      );
  }

  me(): Observable<AuthUser> {
    return this.http
      .get<AuthUser>(`${environment.apiUrl}/api/auth/me`)
      .pipe(tap((user) => this.persistUser(user)));
  }

  hasRole(role: UserRole): boolean {
    return this.userState()?.role === role;
  }

  persistUser(user: AuthUser): void {
    this.userState.set(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  logout(redirect = true): void {
    this.tokenState.set(null);
    this.userState.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    if (redirect) {
      void this.router.navigate(['/admin/login']);
    }
  }
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}
