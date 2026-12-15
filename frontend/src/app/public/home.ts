import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Bien, TypeOffre } from '../core/models';
import { BienCard } from '../shared/bien-card';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterLink, BienCard],
  template: `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="kicker">{{ agence()?.nomAgence || 'Agence Immobilière' }} — {{ agence()?.ville || 'Tunisie' }}</p>
          <h1>Trouvez le bien <span>qui vous ressemble</span></h1>
          <p class="lead">{{ agence()?.slogan || 'Vente et location de biens vérifiés en Tunisie, avec photos et prix transparents.' }}</p>
          <form class="search card" (ngSubmit)="search()">
            <div class="seg" role="tablist" aria-label="Type d'offre">
              <button type="button" [class.on]="offre() === 'VENTE'" (click)="offre.set('VENTE')">Acheter</button>
              <button type="button" [class.on]="offre() === 'LOCATION'" (click)="offre.set('LOCATION')">Louer</button>
              <button type="button" [class.on]="offre() === null" (click)="offre.set(null)">Tout</button>
            </div>
            <div class="search-row">
              <input [(ngModel)]="ville" name="ville" placeholder="Ville ou quartier…" aria-label="Ville ou quartier" />
              <button type="submit" class="btn btn-primary">Rechercher</button>
            </div>
          </form>
          <ul class="reassure">
            <li>Biens vérifiés par l'agence</li>
            <li>Prix en DT, sans frais cachés</li>
            <li>Réponse WhatsApp rapide</li>
          </ul>
        </div>
        <div class="hero-visual card">
          <img class="hero-img" src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80" alt="Belle villa avec piscine" />
          <div class="hero-box">
            <strong>Biens à la une</strong>
            <p class="muted">Notre sélection du moment, mise à jour par l'agence dans l'espace d'administration.</p>
            <a routerLink="/biens" class="btn btn-gold btn-sm">Voir nos biens</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker center">Sélection de l'agence</p>
        <h2 class="center">Biens mis en avant</h2>
        @if (loading()) { <p class="center muted">Chargement des biens…</p> }
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <div class="grid cards">
          @for (b of featured(); track b.id) { <app-bien-card [bien]="b" /> }
        </div>
        @if (!loading() && !featured().length) {
          <p class="center muted">Aucun bien mis en avant pour le moment — <a routerLink="/biens">voir tous les biens</a>.</p>
        }
        <p class="center" style="margin-top:28px"><a routerLink="/biens" class="btn btn-primary">Voir tous nos biens</a></p>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container grid two">
        <div>
          <p class="kicker">L'agence</p>
          <h2>{{ agence()?.nomAgence || 'Votre agence immobilière' }}</h2>
          <p class="muted pre">{{ agence()?.aPropos }}</p>
          <a routerLink="/contact" class="btn btn-light">Nous connaître &amp; nous contacter</a>
        </div>
        <div class="grid steps">
          <div class="card step"><span class="num">1</span><h3>Filtrez vos critères</h3><p class="muted">Vente ou location, type de bien, ville, budget en DT, nombre de pièces.</p></div>
          <div class="card step"><span class="num">2</span><h3>Visitez en ligne</h3><p class="muted">Photos plein écran, caractéristiques et localisation sur carte de chaque bien.</p></div>
          <div class="card step"><span class="num">3</span><h3>Contactez l'agence</h3><p class="muted">WhatsApp avec la référence du bien, appel, ou formulaire de demande.</p></div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero { background: linear-gradient(140deg, #e9eff6 0%, #f6f8fa 55%, #fff 100%); padding: 64px 0 56px; border-bottom: 1px solid var(--line); }
    .hero-grid { display: grid; grid-template-columns: 1.15fr .85fr; gap: 40px; align-items: center; }
    .hero h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); margin: 0 0 16px; }
    .hero h1 span { color: var(--gold-dark); }
    .lead { font-size: 1.15rem; color: var(--muted); max-width: 56ch; }
    .search { display: flex; flex-direction: column; gap: 12px; padding: 16px; margin: 26px 0 18px; box-shadow: var(--shadow); }
    .search .seg { align-self: flex-start; }
    .search-row { display: flex; gap: 10px; }
    .search input { flex: 1; min-width: 0; padding: 12px 14px; border: 1.5px solid var(--line); border-radius: 12px; font: inherit; }
    .seg { display: inline-flex; background: var(--bg); border: 1.5px solid var(--line); border-radius: 999px; padding: 4px; gap: 4px; }
    .seg button { border: none; background: transparent; padding: 8px 16px; border-radius: 999px; font-weight: 800; font-family: inherit; cursor: pointer; color: var(--muted); }
    .seg button.on { background: var(--navy); color: #fff; }
    .reassure { display: flex; gap: 20px; flex-wrap: wrap; list-style: none; padding: 0; margin: 0; color: var(--navy-dark); font-weight: 700; font-size: .93rem; }
    .reassure li::before { content: '✓ '; color: var(--gold-dark); }
    .hero-visual { padding: 0; overflow: hidden; }
    .hero-img { width: 100%; height: 300px; object-fit: cover; display: block; }
    .hero-box { padding: 20px 24px 24px; }
    .cards { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); margin-top: 34px; }
    .two { grid-template-columns: 1fr 1fr; align-items: start; }
    .steps { grid-template-columns: 1fr; gap: 14px; }
    .step { padding: 20px 22px; display: flex; flex-direction: column; gap: 4px; }
    .step h3 { margin: 8px 0 2px; font-size: 1.12rem; }
    .step p { margin: 0; }
    .num { display: inline-grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--gold); color: #231a02; font-weight: 800; flex-shrink: 0; }
    .pre { white-space: pre-line; }
    @media (max-width: 900px) { .hero-grid, .two { grid-template-columns: 1fr; } }
  `],
})
export class Home implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private router = inject(Router);
  agence = this.api.agence;
  featured = signal<Bien[]>([]);
  loading = signal(true);
  error = signal('');
  offre = signal<TypeOffre | null>('VENTE');
  ville = '';

  ngOnInit(): void {
    this.seo.set('', 'Agence immobilière : vente et location de biens vérifiés (appartements, villas, terrains…), prix en DT, photos et contact WhatsApp.');
    this.api.loadAgence().subscribe({ error: () => {} });
    this.api.biens({ aLaUne: true }).subscribe({
      next: (list) => { this.featured.set(list.slice(0, 6)); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les biens pour le moment.'); this.loading.set(false); },
    });
  }
  search(): void {
    const q: any = {};
    if (this.offre()) q.typeOffre = this.offre();
    if (this.ville.trim()) q.q = this.ville.trim();
    this.router.navigate(['/biens'], { queryParams: q });
  }
}
