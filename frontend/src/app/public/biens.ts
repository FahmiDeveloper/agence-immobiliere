import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Bien, BienFilters, TYPE_BIEN_LABELS, TypeBien, TypeOffre, TriBien } from '../core/models';
import { BienCard } from '../shared/bien-card';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-biens',
  imports: [CommonModule, FormsModule, BienCard],
  template: `
    <section class="section">
      <div class="container">
        <p class="kicker">Nos biens</p>
        <h1>Vente &amp; location en Tunisie</h1>
        <p class="muted intro">Filtrez par offre, type de bien, ville, budget et nombre de pièces — puis triez par prix ou nouveauté. Les biens vendus ou loués disparaissent de la liste.</p>

        <form class="card filters" (ngSubmit)="apply()" >
          <div class="f"><label>Offre</label>
            <select [(ngModel)]="fOffre" name="offre">
              <option [ngValue]="null">Vente + Location</option>
              <option value="VENTE">Vente</option>
              <option value="LOCATION">Location</option>
            </select></div>
          <div class="f"><label>Type de bien</label>
            <select [(ngModel)]="fType" name="type">
              <option [ngValue]="null">Tous les types</option>
              @for (t of typeOptions; track t.value) { <option [value]="t.value">{{ t.label }}</option> }
            </select></div>
          <div class="f"><label>Ville</label>
            <select [(ngModel)]="fVille" name="ville">
              <option value="">Toutes les villes</option>
              @for (v of villes(); track v) { <option [value]="v">{{ v }}</option> }
            </select></div>
          <div class="f"><label>Prix min (DT)</label><input type="number" min="0" [(ngModel)]="fPrixMin" name="pmin" placeholder="0" /></div>
          <div class="f"><label>Prix max (DT)</label><input type="number" min="0" [(ngModel)]="fPrixMax" name="pmax" placeholder="Budget max" /></div>
          <div class="f"><label>Pièces min.</label>
            <select [(ngModel)]="fPieces" name="pieces">
              <option [ngValue]="null">Indifférent</option>
              @for (n of [1,2,3,4,5,6]; track n) { <option [ngValue]="n">{{ n }} et +</option> }
            </select></div>
          <div class="f grow"><label>Recherche libre</label><input [(ngModel)]="fQ" name="q" placeholder="Quartier, titre, référence…" /></div>
          <div class="f"><label>Trier par</label>
            <select [(ngModel)]="fTri" name="tri">
              <option value="NOUVEAUTE">Nouveauté</option>
              <option value="PRIX_ASC">Prix croissant</option>
              <option value="PRIX_DESC">Prix décroissant</option>
              <option value="SURFACE_DESC">Plus grande surface</option>
            </select></div>
          <div class="actions">
            <button type="submit" class="btn btn-primary btn-sm">Filtrer</button>
            <button type="button" class="btn btn-light btn-sm" (click)="reset()">Réinitialiser</button>
          </div>
        </form>

        <p class="count muted">{{ loading() ? 'Recherche…' : biens().length + ' bien(s) trouvé(s)' }}</p>
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <div class="grid cards">
          @for (b of biens(); track b.id) { <app-bien-card [bien]="b" /> }
        </div>
        @if (!loading() && !biens().length) {
          <div class="alert alert-info">Aucun bien ne correspond à ces critères pour le moment. Élargissez votre recherche ou <a routerLink="/contact">demandez à l'agence</a> — nous avons peut-être le bien idéal non encore publié.</div>
        }
      </div>
    </section>
  `,
  styles: [`
    .intro { max-width: 75ch; }
    .filters { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; padding: 18px; margin: 24px 0 10px; }
    .f { display: flex; flex-direction: column; gap: 5px; flex: 1 1 160px; min-width: 0; }
    .f label { font-size: .82rem; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
    .f select, .f input { padding: 10px 12px; border: 1.5px solid var(--line); border-radius: 10px; font: inherit; background: #fff; width: 100%; min-width: 0; }
    .f.grow { flex: 2 1 220px; }
    .f.grow input { width: 100%; }
    .actions { display: flex; gap: 8px; padding-bottom: 2px; }
    .count { margin: 6px 0 14px; font-weight: 700; }
    .cards { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
  `],
})
export class BiensPage implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  biens = signal<Bien[]>([]);
  villes = signal<string[]>([]);
  loading = signal(true);
  error = signal('');
  typeOptions = (Object.keys(TYPE_BIEN_LABELS) as TypeBien[]).map((v) => ({ value: v, label: TYPE_BIEN_LABELS[v] }));

  fOffre: TypeOffre | null = null;
  fType: TypeBien | null = null;
  fVille = '';
  fPrixMin: number | null = null;
  fPrixMax: number | null = null;
  fPieces: number | null = null;
  fQ = '';
  fTri: TriBien = 'NOUVEAUTE';

  ngOnInit(): void {
    this.seo.set('Nos biens', 'Liste des biens à vendre et à louer : appartements, maisons, villas, terrains, locaux commerciaux. Filtrez par ville, prix et nombre de pièces.');
    const q = this.route.snapshot.queryParamMap;
    this.fOffre = (q.get('typeOffre') as TypeOffre) || null;
    this.fQ = q.get('q') || '';
    this.api.villes().subscribe({ next: (v) => this.villes.set(v), error: () => {} });
    this.load();
  }
  filters(): BienFilters {
    return {
      typeOffre: this.fOffre || undefined,
      typeBien: this.fType || undefined,
      ville: this.fVille || undefined,
      prixMin: this.fPrixMin ?? undefined,
      prixMax: this.fPrixMax ?? undefined,
      piecesMin: this.fPieces ?? undefined,
      q: this.fQ.trim() || undefined,
      tri: this.fTri,
    };
  }
  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.biens(this.filters()).subscribe({
      next: (l) => { this.biens.set(l); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les biens.'); this.loading.set(false); },
    });
  }
  apply(): void {
    const f = this.filters();
    const qp: any = {};
    if (f.typeOffre) qp.typeOffre = f.typeOffre;
    if (f.q) qp.q = f.q;
    this.router.navigate([], { relativeTo: this.route, queryParams: qp, queryParamsHandling: 'merge', replaceUrl: true });
    this.load();
  }
  reset(): void {
    this.fOffre = null; this.fType = null; this.fVille = ''; this.fPrixMin = null;
    this.fPrixMax = null; this.fPieces = null; this.fQ = ''; this.fTri = 'NOUVEAUTE';
    this.load();
  }
}
