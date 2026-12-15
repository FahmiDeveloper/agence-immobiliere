import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { AdminService } from '../core/admin.service';

@Component({
  selector: 'app-admin-layout',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="side" [class.open]="menuOpen()">
        <div class="brand">
          <strong>Agence Immobilière</strong>
          <small>Administration</small>
        </div>
        <nav>
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="menuOpen.set(false)">Tableau de bord</a>
          <a routerLink="/admin/biens" routerLinkActive="active" (click)="menuOpen.set(false)">Biens</a>
          <a routerLink="/admin/demandes" routerLinkActive="active" (click)="menuOpen.set(false)">
            Demandes clients
            @if (nouvelles() > 0) { <span class="count">{{ nouvelles() }}</span> }
          </a>
          @if (auth.isGerant()) {
            <a routerLink="/admin/agence" routerLinkActive="active" (click)="menuOpen.set(false)">Informations de l'agence</a>
            <a routerLink="/admin/comptes" routerLinkActive="active" (click)="menuOpen.set(false)">Comptes (2 max)</a>
          }
        </nav>
        <div class="side-foot">
          <p class="user">{{ auth.user()?.nom }}<br /><span class="tag">{{ auth.user()?.role }}</span></p>
          <a routerLink="/" target="_blank">Voir le site public ↗</a>
          <button type="button" class="btn btn-light btn-sm" (click)="logout()">Se déconnecter</button>
        </div>
      </aside>
      <div class="main">
        <div class="topbar">
          <button type="button" class="burger" (click)="menuOpen.set(!menuOpen())" aria-label="Menu">☰</button>
          <span><strong>{{ auth.user()?.nom }}</strong> — {{ auth.user()?.role === 'GERANT' ? 'Gérant' : 'Employé' }}</span>
          <a routerLink="/" class="btn btn-light btn-sm">Site public</a>
        </div>
        <div class="content"><router-outlet /></div>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; }
    .side { width: 260px; flex-shrink: 0; background: var(--navy-dark); color: #dce4ec; padding: 22px 16px; display: flex; flex-direction: column; gap: 22px; position: sticky; top: 0; height: 100vh; }
    .brand strong { color: #fff; font-size: 1.1rem; display: block; }
    .brand small { color: #93a9bd; }
    nav { display: flex; flex-direction: column; gap: 6px; flex: 1; }
    nav a { color: #dce4ec; padding: 10px 12px; border-radius: 10px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    nav a:hover { background: rgba(255,255,255,.1); text-decoration: none; }
    nav a.active { background: #fff; color: var(--navy-dark); }
    .count { background: var(--gold); color: #231a02; border-radius: 999px; min-width: 24px; height: 24px; display: inline-grid; place-items: center; font-size: .8rem; padding: 0 6px; }
    .side-foot { display: flex; flex-direction: column; gap: 10px; border-top: 1px solid rgba(255,255,255,.2); padding-top: 16px; }
    .side-foot a { color: #b9d2e8; font-size: .92rem; }
    .user { color: #dce4ec; margin: 0; }
    .main { flex: 1; min-width: 0; }
    .topbar { display: flex; align-items: center; gap: 12px; justify-content: space-between; background: #fff; border-bottom: 1px solid var(--line); padding: 12px 22px; position: sticky; top: 0; z-index: 20; }
    .burger { display: none; background: none; border: none; font-size: 1.4rem; cursor: pointer; }
    .content { padding: 26px; max-width: 1150px; margin: 0 auto; }
    @media (max-width: 860px) {
      .side { position: fixed; z-index: 40; left: 0; transform: translateX(-100%); transition: transform .2s; }
      .side.open { transform: none; box-shadow: var(--shadow); }
      .burger { display: block; }
      .content { padding: 16px; }
    }
  `],
})
export class AdminLayout implements OnInit {
  auth = inject(AuthService);
  private admin = inject(AdminService);
  private router = inject(Router);
  menuOpen = signal(false);
  nouvelles = signal(0);

  ngOnInit(): void { this.refreshCount(); }
  refreshCount(): void {
    this.admin.dashboard().subscribe({ next: (d) => this.nouvelles.set(d.demandesNouvelles), error: () => {} });
  }
  logout(): void { this.auth.logout(); this.router.navigateByUrl('/admin/login'); }
}
