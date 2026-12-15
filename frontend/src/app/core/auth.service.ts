import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { SessionUser } from './models';

const TOKEN_KEY = 'agence_token';
const USER_KEY = 'agence_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  user = signal<SessionUser | null>(this.readUser());

  private readUser(): SessionUser | null {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  }
  token(): string | null { return localStorage.getItem(TOKEN_KEY); }
  isLoggedIn(): boolean { return !!this.token() && !!this.user(); }
  isGerant(): boolean { return this.user()?.role === 'GERANT'; }
  isEmploye(): boolean { return this.user()?.role === 'EMPLOYE'; }

  login(email: string, password: string): Observable<{ token: string; user: SessionUser }> {
    return this.http.post<{ token: string; user: SessionUser }>(`${environment.apiUrl}/api/auth/login`, { email, password })
      .pipe(tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.user.set(res.user);
      }));
  }
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }
}
