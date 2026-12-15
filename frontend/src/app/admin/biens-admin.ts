import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../core/admin.service';
import { AuthService } from '../core/auth.service';
import { Bien, STATUT_BIEN_LABELS, StatutBien } from '../core/models';
import { errorMessage } from '../core/interceptors';
import { assetUrl, formatPrix } from '../core/utils';

@Component({
  selector: 'app-biens-admin',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="head">
      <div>
        <h1>Biens</h1>
        <p class="muted">Statut en un clic, masquage (brouillon), mise en avant. Un bien vendu/loué disparaît de la liste publique mais son lien partagé reste valide.</p>
      </div>
      <a routerLink="/admin/biens/nouveau" class="btn btn-primary">+ Nouveau bien</a>
    </div>
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    @if (success()) { <div class="alert alert-success">{{ success() }}</div> }
    @if (loading()) { <p class="muted">Chargement…</p> }

    <div class="grid list">
      @for (b of biens(); track b.id) {
        <article class="card item" [class.off]="!b.visible">
          @if (b.photoPrincipaleUrl) { <img [src]="assetUrl(b.photoPrincipaleUrl)" [alt]="b.titre" /> }
          @else { <span class="noimg">🏠</span> }
          <div class="grow">
            <strong>{{ b.titre }}</strong>
            <span class="tag">{{ b.reference }}</span>
            @if (b.aLaUne) { <span class="tag gold">À la une</span> }
            @if (!b.visible) { <span class="tag">Brouillon / masqué</span> }
            <div class="muted small">{{ formatPrix(b) }} · {{ b.quartier || b.ville }} · {{ b.photos.length }} photo(s) · {{ b.vues }} vue(s)</div>
          </div>
          <div class="statut-cell">
            <label class="statut">
              <select aria-label="Statut du bien" [ngModel]="b.statut" (ngModelChange)="setStatut(b, $event)">
                @for (s of statuts; track s) { <option [value]="s">{{ statutLabels[s] }}</option> }
              </select>
            </label>
            <button type="button" class="btn btn-light btn-sm" (click)="toggleFlag(b, 'visible')" [title]="b.visible ? 'Masquer (garder en brouillon)' : 'Publier'">
              {{ b.visible ? 'Masquer' : 'Publier' }}
            </button>
          </div>
          <button type="button" class="btn btn-light btn-sm" (click)="toggleFlag(b, 'aLaUne')" [title]="b.aLaUne ? 'Retirer de la une' : 'Mettre en avant sur la page d accueil'">
            {{ b.aLaUne ? '★ À la une' : '☆ À la une' }}
          </button>
          <a [routerLink]="['/admin/biens', b.id, 'modifier']" class="btn btn-primary btn-sm">Modifier</a>
          @if (auth.isGerant()) {
            <button type="button" class="btn btn-danger btn-sm" (click)="remove(b)">Supprimer</button>
          }
        </article>
      }
    </div>
    @if (!loading() && !biens().length) { <p class="muted">Aucun bien. Cliquez sur « Nouveau bien » pour publier le premier.</p> }
    @if (!auth.isGerant()) { <p class="hint">En tant qu'employé, vous pouvez créer et modifier les biens, mais seule le gérant peut les supprimer.</p> }
  `,
  styles: [`
    h1 { margin-top: 0; }
    .head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; flex-wrap: wrap; }
    .list { display: flex; flex-direction: column; gap: 12px; margin-top: 18px; }
    .item { padding: 14px 16px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .item img, .noimg { width: 84px; height: 62px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
    .noimg { background: #e3e9f0; display: grid; place-items: center; font-size: 1.6rem; }
    .off { opacity: .62; }
    .grow { flex: 1; min-width: 200px; }
    .tag.gold { background: #f3e3b3; color: #6b5200; }
    .small { font-size: .87rem; }
    .statut-cell { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .statut { display: inline-flex; align-items: center; gap: 8px; font-size: .85rem; font-weight: 800; color: var(--muted); white-space: nowrap; }
    .statut select { padding: 7px 10px; border: 1.5px solid var(--line); border-radius: 10px; font: inherit; font-weight: 600; line-height: 1.25; }
  `],
})
export class BiensAdminPage implements OnInit {
  private admin = inject(AdminService);
  auth = inject(AuthService);
  biens = signal<Bien[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  statuts: StatutBien[] = ['DISPONIBLE', 'RESERVE', 'VENDU', 'LOUE'];
  statutLabels = STATUT_BIEN_LABELS;
  assetUrl = assetUrl;
  formatPrix = formatPrix;

  ngOnInit(): void { this.load(); }
  load(): void {
    this.admin.allBiens().subscribe({
      next: (l) => { this.biens.set(l); this.loading.set(false); },
      error: (e) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }
  setStatut(b: Bien, statut: StatutBien): void {
    this.admin.setStatutBien(b.id, statut).subscribe({
      next: () => { this.success.set(`« ${b.titre} » → ${STATUT_BIEN_LABELS[statut]}.`); this.load(); },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
  toggleFlag(b: Bien, flag: 'visible' | 'aLaUne'): void {
    const flags = flag === 'visible' ? { visible: !b.visible } : { aLaUne: !b.aLaUne };
    this.admin.setFlagsBien(b.id, flags).subscribe({ next: () => this.load(), error: (e) => this.error.set(errorMessage(e)) });
  }
  remove(b: Bien): void {
    if (!confirm(`Supprimer définitivement « ${b.titre} » (${b.reference}) ? Cette action est irréversible.`)) return;
    this.admin.deleteBien(b.id).subscribe({ next: () => this.load(), error: (e) => this.error.set(errorMessage(e)) });
  }
}
