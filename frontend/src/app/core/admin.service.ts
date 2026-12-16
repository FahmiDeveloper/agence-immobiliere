import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthUser, Dashboard } from './models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api`;

  get(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${this.base}/admin/dashboard`);
  }

  users(): Observable<AuthUser[]> {
    return this.http.get<AuthUser[]>(`${this.base}/admin/users`);
  }

  createEmployee(payload: {
    fullName: string;
    email: string;
    password: string;
  }): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.base}/admin/users`, payload);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/users/${id}`);
  }
}
