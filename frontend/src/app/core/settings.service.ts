import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AgencySettings } from './models';

const FALLBACK: AgencySettings = {
  agencyName: 'Agence Immo',
  slogan: "L'immobilier de confiance à Médenine",
  phone: '+216 75 640 200',
  whatsapp: '+216 20 640 200',
  email: 'contact@agence-immo.tn',
  address: 'Avenue Habib Bourguiba, Centre-ville',
  city: 'Médenine',
  hours: 'Lundi – Samedi : 8h30 – 18h30',
  aboutText:
    "L'Agence Immo vous accompagne dans vos projets immobiliers dans le Sud tunisien.",
  logoUrl: null,
  facebookUrl: null,
  instagramUrl: null,
  latitude: 33.3549,
  longitude: 10.5055,
};

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api`;
  private readonly state = signal<AgencySettings | null>(null);
  private loading = false;

  readonly settings = computed(() => this.state() ?? FALLBACK);
  readonly loaded = computed(() => this.state() !== null);

  loadPublic(force = false): Observable<AgencySettings> {
    if (this.state() && !force) {
      return new Observable<AgencySettings>((subscriber) => {
        subscriber.next(this.settings());
        subscriber.complete();
      });
    }
    return this.http
      .get<AgencySettings>(`${this.base}/public/settings`)
      .pipe(tap((settings) => this.state.set(settings)));
  }

  loadAdmin(): Observable<AgencySettings> {
    return this.http
      .get<AgencySettings>(`${this.base}/admin/settings`)
      .pipe(tap((settings) => this.state.set(settings)));
  }

  update(payload: AgencySettings): Observable<AgencySettings> {
    return this.http
      .put<AgencySettings>(`${this.base}/admin/settings`, payload)
      .pipe(tap((settings) => this.state.set(settings)));
  }

  uploadLogo(file: File): Observable<AgencySettings> {
    const form = new FormData();
    form.append('file', file);
    return this.http
      .post<AgencySettings>(`${this.base}/admin/settings/logo`, form)
      .pipe(tap((settings) => this.state.set(settings)));
  }

  refresh(): void {
    if (this.loading) {
      return;
    }
    this.loading = true;
    this.loadPublic(true).subscribe({
      next: () => (this.loading = false),
      error: () => (this.loading = false),
    });
  }
}
