import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Agence, Bien, BienFilters, Demande, DemandeRequest } from './models';

const API = environment.apiUrl + '/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  agence = signal<Agence | null>(null);

  loadAgence(): Observable<Agence> {
    if (this.agence()) return new Observable<Agence>((s) => { s.next(this.agence()!); s.complete(); });
    return this.http.get<Agence>(`${API}/public/agence`).pipe(tap((a) => this.agence.set(a)));
  }

  biens(filters: BienFilters & { aLaUne?: boolean } = {}): Observable<Bien[]> {
    let p = new HttpParams();
    if (filters.typeOffre) p = p.set('typeOffre', filters.typeOffre);
    if (filters.typeBien) p = p.set('typeBien', filters.typeBien);
    if (filters.ville) p = p.set('ville', filters.ville);
    if (filters.prixMin != null) p = p.set('prixMin', String(filters.prixMin));
    if (filters.prixMax != null) p = p.set('prixMax', String(filters.prixMax));
    if (filters.piecesMin != null) p = p.set('piecesMin', String(filters.piecesMin));
    if (filters.q) p = p.set('q', filters.q);
    if (filters.tri) p = p.set('tri', filters.tri);
    if (filters.aLaUne != null) p = p.set('aLaUne', String(filters.aLaUne));
    return this.http.get<Bien[]>(`${API}/public/biens`, { params: p });
  }
  bien(reference: string): Observable<Bien> { return this.http.get<Bien>(`${API}/public/biens/${reference}`); }
  similaires(reference: string): Observable<Bien[]> { return this.http.get<Bien[]>(`${API}/public/biens/${reference}/similaires`); }
  villes(): Observable<string[]> { return this.http.get<string[]>(`${API}/public/villes`); }
  createDemande(req: DemandeRequest): Observable<Demande> {
    return this.http.post<Demande>(`${API}/public/demandes`, req);
  }
}
