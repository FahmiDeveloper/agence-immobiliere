import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Bien, STATUT_BIEN_LABELS, TYPE_BIEN_LABELS } from '../core/models';
import { assetUrl, formatPrix } from '../core/utils';

@Component({
  selector: 'app-bien-card',
  imports: [CommonModule, RouterLink],
  template: `
    <article class="card bien-card">
      <a [routerLink]="['/biens', bien.reference]" class="imgwrap" aria-label="Voir {{ bien.titre }}">
        @if (bien.photoPrincipaleUrl) {
          <img [src]="assetUrl(bien.photoPrincipaleUrl)" [alt]="bien.titre" loading="lazy" (error)="onImgError($event)" />
        } @else {
          <span class="placeholder">🏠</span>
        }
        <span class="offre" [class.loc]="bien.typeOffre === 'LOCATION'">{{ bien.typeOffre === 'VENTE' ? 'Vente' : 'Location' }}</span>
        @if (bien.statut !== 'DISPONIBLE') {
          <span class="statut-badge" [class.res]="bien.statut === 'RESERVE'">{{ labels[bien.statut] }}</span>
        }
      </a>
      <div class="body">
        <div class="prix">{{ formatPrix(bien) }}</div>
        <h3><a [routerLink]="['/biens', bien.reference]">{{ bien.titre }}</a></h3>
        <p class="loc">📍 {{ bien.quartier || bien.ville }}<span class="sep">•</span>{{ typeLabels[bien.typeBien] }}<span class="muted"> · réf. {{ bien.reference }}</span></p>
        <ul class="specs">
          @if (bien.surface) { <li>{{ bien.surface }} m²</li> }
          @if (bien.nbPieces) { <li>{{ bien.nbPieces }} pièce(s)</li> }
          @if (bien.chambres) { <li>{{ bien.chambres }} ch.</li> }
          @if (bien.sallesDeBain) { <li>{{ bien.sallesDeBain }} sdb</li> }
        </ul>
      </div>
    </article>
  `,
  styles: [`
    .bien-card { overflow: hidden; display: flex; flex-direction: column; transition: transform .2s, box-shadow .2s; }
    .bien-card:hover { transform: translateY(-4px); box-shadow: 0 18px 38px rgba(18,41,66,.16); }
    .imgwrap { position: relative; display: block; height: 210px; background: #e3e9f0; }
    .imgwrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .placeholder { display: grid; place-items: center; height: 100%; font-size: 3.4rem; }
    .offre { position: absolute; top: 12px; left: 12px; background: var(--navy); color: #fff; padding: 4px 12px; border-radius: 999px; font-size: .8rem; font-weight: 800; }
    .offre.loc { background: var(--gold); color: #231a02; }
    .statut-badge { position: absolute; top: 12px; right: 12px; background: #14632f; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: .8rem; font-weight: 800; }
    .statut-badge.res { background: #b7791f; }
    .body { padding: 18px 20px 20px; }
    .prix { font-size: 1.3rem; font-weight: 800; color: var(--navy); }
    .body h3 { margin: 4px 0 2px; font-size: 1.12rem; }
    .body h3 a { color: var(--ink); }
    .body h3 a:hover { color: var(--navy); text-decoration: none; }
    .loc { margin: 2px 0 10px; color: var(--muted); font-size: .95rem; }
    .sep { margin: 0 6px; }
    .specs { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; padding: 0; margin: 0; }
    .specs li { background: var(--bg); border: 1px solid var(--line); border-radius: 999px; padding: 3px 11px; font-size: .84rem; font-weight: 700; color: var(--muted); }
  `],
})
export class BienCard {
  @Input({ required: true }) bien!: Bien;
  labels = STATUT_BIEN_LABELS;
  typeLabels = TYPE_BIEN_LABELS;
  assetUrl = assetUrl;
  formatPrix = formatPrix;
  onImgError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.onerror = null;
    img.src = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80';
  }
}
