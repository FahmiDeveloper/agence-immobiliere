import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../core/admin.service';
import { SessionUser } from '../core/models';
import { errorMessage } from '../core/interceptors';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-comptes',
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Comptes d'administration</h1>
    <p class="muted">Deux comptes maximum : le gérant (accès complet) et un employé (biens et demandes, sans suppression de bien ni paramètres).</p>
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    @if (success()) { <div class="alert alert-success">{{ success() }}</div> }

    <div class="grid layout">
      <section class="card box">
        <h2>Comptes existants ({{ comptes().length }} / 2)</h2>
        @for (u of comptes(); track u.id) {
          <div class="rowline">
            <span class="grow"><strong>{{ u.nom }}</strong>@if (auth.user()?.id === u.id) { <span class="tag">Vous</span> }<br />
              <small class="muted">{{ u.email }}</small></span>
            <span class="badges">
              <span class="tag role-tag">{{ u.role }}</span>
              <span class="badge actif-badge" [class.st-done]="u.actif" [class.st-loue]="!u.actif">{{ u.actif ? 'Actif' : 'Désactivé' }}</span>
            </span>
            @if (u.id !== auth.user()?.id) {
              <button type="button" class="btn btn-light btn-sm" (click)="toggleActif(u)">{{ u.actif ? 'Désactiver' : 'Réactiver' }}</button>
              <button type="button" class="btn btn-danger btn-sm" (click)="remove(u)">Supprimer</button>
            }
          </div>
        }
        @if (!comptes().length) { <p class="muted">Aucun compte.</p> }
      </section>

      <section class="card box">
        <h2>{{ editingId ? 'Modifier le compte' : 'Créer le compte employé' }}</h2>
        @if (comptes().length >= 2 && !editingId) {
          <div class="alert alert-info">Les 2 comptes sont déjà créés. Modifiez un compte existant pour changer son mot de passe.</div>
        }
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="field"><label>Nom</label><input name="nom" required [(ngModel)]="draft.nom" /></div>
          <div class="field"><label>Email</label><input name="email" type="email" required [(ngModel)]="draft.email" /></div>
          <div class="field"><label>{{ editingId ? 'Nouveau mot de passe (vide = inchangé)' : 'Mot de passe *' }}</label>
            <input name="pwd" type="password" [required]="!editingId" [(ngModel)]="draft.password" autocomplete="new-password" /></div>
          <div class="field"><label>Rôle</label>
            <select name="role" [(ngModel)]="draft.role">
              <option value="GERANT">Gérant (accès complet)</option>
              <option value="EMPLOYE">Employé (biens et demandes)</option>
            </select></div>
          <div class="btnrow">
            <button class="btn btn-primary" [disabled]="f.invalid || (!editingId && comptes().length >= 2)">{{ editingId ? 'Enregistrer' : 'Créer le compte' }}</button>
            @if (editingId) { <button type="button" class="btn btn-light" (click)="cancel()">Annuler</button> }
          </div>
        </form>
        @if (comptes().length) {
          <p class="hint" style="margin-top:14px">Modifier un compte :</p>
          <div class="btnrow">
            @for (u of comptes(); track u.id) { <button type="button" class="btn btn-light btn-sm" (click)="edit(u)">Modifier {{ u.nom }}</button> }
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    h1 { margin-top: 0; }
    .layout { grid-template-columns: 1.1fr .9fr; align-items: start; margin-top: 18px; }
    .box { padding: 24px; } .box h2 { margin-top: 0; font-size: 1.3rem; }
    .rowline { display: flex; gap: 10px; align-items: center; flex-wrap: nowrap; padding: 12px 0; border-bottom: 1px solid var(--line); }
    .grow { flex: 1; min-width: 0; overflow: hidden; }
    .grow strong { display: inline-block; vertical-align: middle; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .grow small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .rowline .btn { flex-shrink: 0; }
    @media (max-width: 640px) { .rowline { flex-wrap: wrap; } }
    /* Badges groupes et alignes : role + statut toujours a la meme place, meme hauteur */
    .badges { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .rowline .tag, .rowline .badge { display: inline-flex; align-items: center; justify-content: center; height: 26px; box-sizing: border-box; white-space: nowrap; }
    .role-tag { min-width: 92px; }
    .actif-badge { min-width: 86px; }
    .btnrow { display: flex; gap: 10px; flex-wrap: wrap; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
  `],
})
export class ComptesPage implements OnInit {
  private admin = inject(AdminService);
  auth = inject(AuthService);
  comptes = signal<SessionUser[]>([]);
  error = signal(''); success = signal('');
  editingId: number | null = null;
  draft = { nom: '', email: '', password: '', role: 'EMPLOYE' };

  ngOnInit(): void { this.load(); }
  load(): void { this.admin.comptes().subscribe({ next: (l) => this.comptes.set(l), error: (e) => this.error.set(errorMessage(e)) }); }
  edit(u: SessionUser): void {
    this.editingId = u.id;
    this.draft = { nom: u.nom, email: u.email, password: '', role: u.role };
  }
  cancel(): void { this.editingId = null; this.draft = { nom: '', email: '', password: '', role: 'EMPLOYE' }; }
  save(): void {
    this.error.set(''); this.success.set('');
    if (this.editingId) {
      const body: any = { nom: this.draft.nom, email: this.draft.email, role: this.draft.role };
      if (this.draft.password) body.password = this.draft.password;
      this.admin.updateCompte(this.editingId, body).subscribe({ next: () => { this.success.set('Compte mis à jour.'); this.cancel(); this.load(); }, error: (e) => this.error.set(errorMessage(e)) });
    } else {
      this.admin.createCompte({ ...this.draft, role: this.draft.role }).subscribe({ next: () => { this.success.set('Compte créé. Communiquez l\'email et le mot de passe à la personne concernée.'); this.cancel(); this.load(); }, error: (e) => this.error.set(errorMessage(e)) });
    }
  }
  toggleActif(u: SessionUser): void {
    this.admin.updateCompte(u.id, { actif: !u.actif }).subscribe({ next: () => this.load(), error: (e) => this.error.set(errorMessage(e)) });
  }
  remove(u: SessionUser): void {
    if (!confirm(`Supprimer le compte de ${u.nom} (${u.email}) ?`)) return;
    this.admin.deleteCompte(u.id).subscribe({ next: () => this.load(), error: (e) => this.error.set(errorMessage(e)) });
  }
}
