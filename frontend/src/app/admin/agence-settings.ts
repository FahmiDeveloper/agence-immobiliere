import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../core/admin.service';
import { Agence } from '../core/models';
import { errorMessage } from '../core/interceptors';
import { assetUrl } from '../core/utils';

@Component({
  selector: 'app-agence-settings',
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Informations de l'agence</h1>
    <p class="muted">Téléphone, WhatsApp, adresse, horaires, texte « À propos » et logo — visibles immédiatement sur le site public. <em>Gérant uniquement.</em></p>
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    @if (success()) { <div class="alert alert-success">{{ success() }}</div> }
    @if (loading()) { <p class="muted">Chargement…</p> }
    @if (form()) {
      <form class="card box" (ngSubmit)="save()">
        <div class="grid cols2">
          <div class="field"><label>Nom de l'agence</label><input [(ngModel)]="form()!.nomAgence" name="nom" /></div>
          <div class="field"><label>Ville</label><input [(ngModel)]="form()!.ville" name="ville" placeholder="Tunis" /></div>
          <div class="field"><label>Slogan</label><input [(ngModel)]="form()!.slogan" name="slogan" /></div>
          <div class="field"><label>Email public</label><input [(ngModel)]="form()!.email" name="email" /></div>
          <div class="field"><label>Téléphone (appels)</label><input [(ngModel)]="form()!.telephone" name="tel" placeholder="+216 71 000 000" /></div>
          <div class="field"><label>Numéro WhatsApp</label><input [(ngModel)]="form()!.whatsapp" name="wa" placeholder="+216 98 000 000" /><span class="hint">Utilisé pour le bouton WhatsApp flottant et les boutons des fiches.</span></div>
          <div class="field"><label>Adresse complète</label><input [(ngModel)]="form()!.adresse" name="adresse" /></div>
          <div class="field"><label>Recherche carte Google Maps</label><input [(ngModel)]="form()!.mapsQuery" name="maps" placeholder="Adresse + ville" /></div>
          <div class="field"><label>Facebook</label><input [(ngModel)]="form()!.facebookUrl" name="fb" /></div>
          <div class="field"><label>Instagram</label><input [(ngModel)]="form()!.instagramUrl" name="insta" /></div>
        </div>
        <div class="field"><label>Logo</label>
          <input [(ngModel)]="form()!.logoUrl" name="logo" placeholder="/uploads/… ou URL" />
          <input type="file" accept="image/*" (change)="onFile($event)" />
          @if (form()!.logoUrl) { <img class="logo-preview" [src]="assetUrl(form()!.logoUrl)" alt="Logo" /> }</div>
        <div class="field"><label>Horaires d'ouverture</label><textarea rows="3" [(ngModel)]="form()!.horaires" name="horaires" placeholder="Lundi - Vendredi : 08h30 - 17h30…"></textarea></div>
        <div class="field"><label>Texte « À propos »</label><textarea rows="5" [(ngModel)]="form()!.aPropos" name="apropos"></textarea></div>
        <button class="btn btn-primary" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer les informations' }}</button>
      </form>
    }
  `,
  styles: [`
    h1 { margin-top: 0; }
    .box { padding: 26px; margin-top: 18px; }
    .cols2 { grid-template-columns: 1fr 1fr; }
    .logo-preview { height: 56px; margin-top: 8px; object-fit: contain; }
    @media (max-width: 800px) { .cols2 { grid-template-columns: 1fr; } }
  `],
})
export class AgenceSettingsPage implements OnInit {
  private admin = inject(AdminService);
  form = signal<Agence | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  success = signal('');
  assetUrl = assetUrl;

  ngOnInit(): void {
    this.admin.agence().subscribe({
      next: (a) => { this.form.set({ ...a }); this.loading.set(false); },
      error: (e) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }
  onFile(ev: Event): void {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file || !this.form()) return;
    this.admin.uploadImage(file).subscribe({ next: (url) => (this.form()!.logoUrl = url), error: (e) => this.error.set(errorMessage(e)) });
  }
  save(): void {
    const f = this.form(); if (!f) return;
    this.saving.set(true); this.error.set(''); this.success.set('');
    this.admin.updateAgence(f).subscribe({
      next: () => { this.saving.set(false); this.success.set('Informations mises à jour sur le site public.'); },
      error: (e) => { this.saving.set(false); this.error.set(errorMessage(e)); },
    });
  }
}
