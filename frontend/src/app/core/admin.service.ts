import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Agence, Bien, Dashboard, Demande, SessionUser, StatutBien, StatutDemande } from './models';

const API = environment.apiUrl + '/api/admin';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  dashboard(): Observable<Dashboard> { return this.http.get<Dashboard>(`${API}/dashboard`); }

  demandes(statut?: StatutDemande): Observable<Demande[]> {
    const q = statut ? `?statut=${statut}` : '';
    return this.http.get<Demande[]>(`${API}/demandes${q}`);
  }
  updateDemande(id: number, statut: StatutDemande, noteInterne: string): Observable<Demande> {
    return this.http.patch<Demande>(`${API}/demandes/${id}`, { statut, noteInterne });
  }
  deleteDemande(id: number): Observable<void> { return this.http.delete<void>(`${API}/demandes/${id}`); }

  agence(): Observable<Agence> { return this.http.get<Agence>(`${API}/agence`); }
  updateAgence(a: Agence): Observable<Agence> { return this.http.put<Agence>(`${API}/agence`, a); }

  comptes(): Observable<SessionUser[]> { return this.http.get<SessionUser[]>(`${API}/comptes`); }
  createCompte(body: { nom: string; email: string; password: string; role: string }): Observable<SessionUser> {
    return this.http.post<SessionUser>(`${API}/comptes`, body);
  }
  updateCompte(id: number, body: Partial<SessionUser> & { password?: string }): Observable<SessionUser> {
    return this.http.put<SessionUser>(`${API}/comptes/${id}`, body);
  }
  deleteCompte(id: number): Observable<void> { return this.http.delete<void>(`${API}/comptes/${id}`); }

  allBiens(): Observable<Bien[]> { return this.http.get<Bien[]>(`${API}/biens`); }
  getBien(id: number): Observable<Bien> { return this.http.get<Bien>(`${API}/biens/${id}`); }
  createBien(b: Bien): Observable<Bien> { return this.http.post<Bien>(`${API}/biens`, b); }
  updateBien(b: Bien): Observable<Bien> { return this.http.put<Bien>(`${API}/biens/${b.id}`, b); }
  deleteBien(id: number): Observable<void> { return this.http.delete<void>(`${API}/biens/${id}`); }
  setStatutBien(id: number, statut: StatutBien): Observable<Bien> {
    return this.http.patch<Bien>(`${API}/biens/${id}/statut`, { statut });
  }
  setFlagsBien(id: number, flags: { visible?: boolean; aLaUne?: boolean }): Observable<Bien> {
    return this.http.patch<Bien>(`${API}/biens/${id}/flags`, flags);
  }
  addPhoto(bienId: number, imageUrl: string): Observable<Bien> {
    return this.http.post<Bien>(`${API}/biens/${bienId}/photos`, { imageUrl });
  }
  reorderPhotos(bienId: number, orderedIds: number[], principaleId: number | null): Observable<Bien> {
    return this.http.put<Bien>(`${API}/biens/${bienId}/photos/order`, { orderedIds, principaleId });
  }
  deletePhoto(bienId: number, photoId: number): Observable<Bien> {
    return this.http.delete<Bien>(`${API}/biens/${bienId}/photos/${photoId}`);
  }

  uploadImage(file: File): Observable<string> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<{ url: string }>(`${API}/upload`, fd).pipe(map((r) => r.url));
  }
}
