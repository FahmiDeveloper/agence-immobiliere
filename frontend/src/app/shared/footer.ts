import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { telLink, whatsappLink } from '../core/utils';

@Component({
  selector: 'app-footer',
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="footer">
      <div class="container grid cols">
        <div>
          <strong class="fname">{{ agence()?.nomAgence || 'Agence Immobilière' }}</strong>
          <p class="muted-light">{{ agence()?.adresse }}<br />{{ agence()?.ville }}</p>
          @if (agence()?.telephone) { <p><a [href]="telLink(agence()!.telephone)">📞 {{ agence()!.telephone }}</a></p> }
          @if (agence()?.whatsapp) { <p><a [href]="whatsappLink(agence()!.whatsapp)" target="_blank" rel="noopener">WhatsApp : {{ agence()!.whatsapp }}</a></p> }
          @if (agence()?.email) { <p><a [href]="'mailto:' + agence()!.email">{{ agence()!.email }}</a></p> }
        </div>
        <div>
          <strong>Navigation</strong>
          <nav class="flinks">
            <a routerLink="/">Accueil</a>
            <a routerLink="/biens">Nos biens (vente &amp; location)</a>
            <a routerLink="/contact">À propos &amp; contact</a>
            <a routerLink="/admin/login">🔒 Espace gérant / employé (connexion)</a>
          </nav>
        </div>
        <div>
          <strong>Horaires</strong>
          <p class="muted-light pre">{{ agence()?.horaires || 'Horaires à venir' }}</p>
          @if (agence()?.facebookUrl) { <p><a [href]="agence()!.facebookUrl" target="_blank" rel="noopener">Facebook</a></p> }
          @if (agence()?.instagramUrl) { <p><a [href]="agence()!.instagramUrl" target="_blank" rel="noopener">Instagram</a></p> }
        </div>
      </div>
      <div class="container bottom">
        <small>© {{ year }} {{ agence()?.nomAgence || 'Agence Immobilière' }} — Immobilier à {{ agence()?.ville || 'Tunis' }}. Tous droits réservés.</small>
      </div>
    </footer>
  `,
  styles: [`
    .footer { background: var(--navy-dark); color: #dce4ec; padding: 48px 0 20px; }
    .footer a { color: #b9d2e8; }
    .footer strong { color: #fff; }
    .cols { grid-template-columns: 1.3fr 1fr 1fr; }
    .fname { font-size: 1.15rem; }
    .muted-light { color: #93a9bd; }
    .pre { white-space: pre-line; }
    .flinks { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
    .bottom { border-top: 1px solid rgba(255,255,255,.18); margin-top: 28px; padding-top: 16px; color: #93a9bd; }
    @media (max-width: 800px) { .cols { grid-template-columns: 1fr; } }
  `],
})
export class Footer {
  private api = inject(ApiService);
  agence = this.api.agence;
  year = new Date().getFullYear();
  telLink = telLink;
  whatsappLink = whatsappLink;
}
