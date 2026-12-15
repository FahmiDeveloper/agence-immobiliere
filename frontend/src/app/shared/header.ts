import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { assetUrl, telLink } from '../core/utils';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="container bar">
        <a routerLink="/" class="brand" aria-label="Accueil">
          @if (agence()?.logoUrl) {
            <img [src]="assetUrl(agence()!.logoUrl)" alt="Logo" class="logo" />
          } @else {
            <span class="logo-fallback" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="30" height="30"><path fill="#c19a3d" d="M32 8 8 27h6v23h36V27h6L32 8zm-10 42V37h20v13H22z"/></svg>
            </span>
          }
          <span class="brand-text">
            <strong>{{ agence()?.nomAgence || 'Agence Immobilière' }}</strong>
            <small>{{ agence()?.slogan || 'Immobilier à ' + (agence()?.ville || 'Tunis') }}</small>
          </span>
        </a>
        <button class="burger" (click)="open.set(!open())" aria-label="Menu">☰</button>
        <nav class="nav" [class.open]="open()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Accueil</a>
          <a routerLink="/biens" routerLinkActive="active">Nos biens</a>
          <a routerLink="/contact" routerLinkActive="active">À propos &amp; contact</a>
          @if (agence()?.telephone) {
            <a class="nav-tel" [href]="telLink(agence()!.telephone)">📞 {{ agence()!.telephone }}</a>
          }
          @if (auth.isLoggedIn()) {
            <a [routerLink]="auth.isGerant() ? '/admin' : '/admin/biens'" class="btn btn-light btn-sm nav-cta">👤 Mon espace</a>
          } @else {
            <a routerLink="/admin/login" class="btn btn-light btn-sm nav-cta" title="Espace privé du gérant et de l'employé">🔒 Connexion</a>
          }
          <a routerLink="/biens" class="btn btn-primary nav-cta">Voir nos biens</a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .header { position: sticky; top: 0; z-index: 50; background: rgba(255,255,255,.96); backdrop-filter: blur(8px); border-bottom: 1px solid var(--line); }
    .bar { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding-top: 12px; padding-bottom: 12px; flex-wrap: nowrap; }
    .brand { display: flex; align-items: center; gap: 12px; color: var(--ink); flex-shrink: 0; min-width: 0; }
    .brand:hover { text-decoration: none; }
    .logo { height: 46px; width: auto; object-fit: contain; }
    .logo-fallback { width: 46px; height: 46px; border-radius: 12px; background: var(--navy); display: grid; place-items: center; flex-shrink: 0; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.25; min-width: 0; }
    .brand-text strong { font-size: 1.08rem; white-space: nowrap; }
    .brand-text small { color: var(--muted); font-size: .82rem; white-space: nowrap; }
    .nav { display: flex; align-items: center; gap: 18px; font-weight: 700; font-size: .96rem; }
    .nav a { color: var(--ink); white-space: nowrap; padding: 6px 1px; border-bottom: 3px solid transparent; transition: color .15s; }
    .nav a:hover { color: var(--navy); text-decoration: none; }
    .nav a.active { color: var(--navy); border-bottom-color: var(--gold); }
    .nav .btn { border-bottom: none; }
    /* Boutons de la navbar : meme style que ceux du hero, non ecrases par .nav a */
    .nav a.btn { padding: 11px 20px; font-size: .98rem; line-height: 1.25; border-radius: 999px; white-space: nowrap; }
    .nav a.btn-primary { background: var(--navy); color: #fff; border: 1px solid transparent; }
    .nav a.btn-primary:hover { background: var(--navy-dark); color: #fff; }
    .nav a.btn-light { background: #fff; color: var(--navy-dark); border: 1px solid var(--line); }
    .nav a.btn-light:hover { background: #eaf0f7; color: var(--navy-dark); }
    .nav-tel { color: var(--navy-dark) !important; }
    .burger { display: none; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--ink); flex-shrink: 0; padding: 6px 10px; }
    @media (max-width: 1400px) {
      .nav-tel { display: none; }
    }
    @media (max-width: 1280px) {
      .nav { gap: 13px; font-size: .92rem; }
      .brand-text small { display: none; }
    }
    @media (max-width: 1100px) {
      .burger { display: block; }
      .nav { display: none; position: absolute; top: 100%; left: 0; right: 0; background: #fff; flex-direction: column; align-items: stretch; gap: 2px; padding: 14px 20px 20px; border-bottom: 1px solid var(--line); box-shadow: var(--shadow); font-size: 1.02rem; }
      .nav.open { display: flex; }
      .nav a { padding: 11px 4px; border-bottom: 1px solid var(--line); }
      .nav a.active { border-bottom: 1px solid var(--gold); }
      .nav .btn { border-bottom: none; }
      .nav-cta { margin-top: 8px; }
      .header { position: sticky; }
    }
  `],
})
export class Header {
  private api = inject(ApiService);
  auth = inject(AuthService);
  agence = this.api.agence;
  open = signal(false);
  assetUrl = assetUrl;
  telLink = telLink;
}
