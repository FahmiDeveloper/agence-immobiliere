import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ClientRequest,
  ClientRequestPayload,
  PageResponse,
  RequestStatus,
} from './models';

@Injectable({ providedIn: 'root' })
export class RequestService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api`;

  create(payload: ClientRequestPayload): Observable<ClientRequest> {
    return this.http.post<ClientRequest>(`${this.base}/public/requests`, payload);
  }

  adminSearch(
    filters: { status?: RequestStatus | null; q?: string; page?: number; size?: number }
  ): Observable<PageResponse<ClientRequest>> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.q) params = params.set('q', filters.q);
    params = params.set('page', filters.page ?? 0);
    params = params.set('size', filters.size ?? 20);
    return this.http.get<PageResponse<ClientRequest>>(`${this.base}/admin/requests`, { params });
  }

  update(
    id: number,
    payload: { status?: RequestStatus; privateNote?: string }
  ): Observable<ClientRequest> {
    return this.http.patch<ClientRequest>(`${this.base}/admin/requests/${id}`, payload);
  }
}
