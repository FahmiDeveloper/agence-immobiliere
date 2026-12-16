import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AdminPropertyFilters,
  PageResponse,
  PropertyAdmin,
  PropertyDetail,
  PropertyFilters,
  PropertyImage,
  PropertyPayload,
  PropertyStatus,
  PropertySummary,
} from './models';

@Injectable({ providedIn: 'root' })
export class PropertyService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api`;

  search(filters: PropertyFilters): Observable<PageResponse<PropertySummary>> {
    let params = new HttpParams();
    if (filters.q) params = params.set('q', filters.q);
    if (filters.offerType) params = params.set('offerType', filters.offerType);
    if (filters.propertyType) params = params.set('propertyType', filters.propertyType);
    if (filters.city) params = params.set('city', filters.city);
    if (filters.minPrice != null) params = params.set('minPrice', filters.minPrice);
    if (filters.maxPrice != null) params = params.set('maxPrice', filters.maxPrice);
    if (filters.minRooms != null) params = params.set('minRooms', filters.minRooms);
    if (filters.sort) params = params.set('sort', filters.sort);
    params = params.set('page', filters.page ?? 0);
    params = params.set('size', filters.size ?? 9);
    return this.http.get<PageResponse<PropertySummary>>(`${this.base}/public/properties`, { params });
  }

  featured(limit = 6): Observable<PropertySummary[]> {
    return this.http.get<PropertySummary[]>(`${this.base}/public/properties/featured`, {
      params: new HttpParams().set('limit', limit),
    });
  }

  detail(idOrReference: string | number): Observable<PropertyDetail> {
    return this.http.get<PropertyDetail>(`${this.base}/public/properties/${idOrReference}`);
  }

  similar(id: number, limit = 3): Observable<PropertySummary[]> {
    return this.http.get<PropertySummary[]>(`${this.base}/public/properties/${id}/similar`, {
      params: new HttpParams().set('limit', limit),
    });
  }

  cities(): Observable<{ cities: string[] }> {
    return this.http.get<{ cities: string[] }>(`${this.base}/public/properties/filters`);
  }

  adminSearch(filters: AdminPropertyFilters): Observable<PageResponse<PropertyAdmin>> {
    let params = new HttpParams();
    if (filters.q) params = params.set('q', filters.q);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.offerType) params = params.set('offerType', filters.offerType);
    if (filters.published != null) params = params.set('published', filters.published);
    if (filters.hidden != null) params = params.set('hidden', filters.hidden);
    if (filters.sort) params = params.set('sort', filters.sort);
    params = params.set('page', filters.page ?? 0);
    params = params.set('size', filters.size ?? 20);
    return this.http.get<PageResponse<PropertyAdmin>>(`${this.base}/admin/properties`, { params });
  }

  adminGet(id: number): Observable<PropertyAdmin> {
    return this.http.get<PropertyAdmin>(`${this.base}/admin/properties/${id}`);
  }

  create(payload: PropertyPayload): Observable<PropertyAdmin> {
    return this.http.post<PropertyAdmin>(`${this.base}/admin/properties`, payload);
  }

  update(id: number, payload: PropertyPayload): Observable<PropertyAdmin> {
    return this.http.put<PropertyAdmin>(`${this.base}/admin/properties/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/properties/${id}`);
  }

  updateStatus(id: number, status: PropertyStatus): Observable<PropertyAdmin> {
    return this.http.patch<PropertyAdmin>(`${this.base}/admin/properties/${id}/status`, { status });
  }

  updateFlags(
    id: number,
    flags: { published?: boolean; hidden?: boolean; featured?: boolean }
  ): Observable<PropertyAdmin> {
    return this.http.patch<PropertyAdmin>(`${this.base}/admin/properties/${id}/flags`, flags);
  }

  uploadImage(id: number, file: File): Observable<PropertyImage> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<PropertyImage>(`${this.base}/admin/properties/${id}/images`, form);
  }

  deleteImage(propertyId: number, imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/properties/${propertyId}/images/${imageId}`);
  }

  reorderImages(propertyId: number, imageIds: number[]): Observable<PropertyImage[]> {
    return this.http.put<PropertyImage[]>(`${this.base}/admin/properties/${propertyId}/images/order`, {
      imageIds,
    });
  }
}
