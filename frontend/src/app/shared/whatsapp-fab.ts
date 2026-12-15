import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { whatsappLink } from '../core/utils';

@Component({
  selector: 'app-whatsapp-fab',
  imports: [CommonModule],
  template: `
    @if (agence()?.whatsapp) {
      <a class="fab" [href]="whatsappLink(agence()!.whatsapp)" target="_blank" rel="noopener"
         aria-label="Contacter l'agence sur WhatsApp" title="WhatsApp — réponse rapide de l'agence">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5 2.4 7L4 29l7.3-2.3c1.5.8 3.1 1.2 4.7 1.2 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.8c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2 1 1-3.1-.2-.3c-.9-1.4-1.3-3-1.3-4.6C7.7 11.2 11.5 7.4 16 7.4S24.3 11.2 24.3 16 20.5 24.8 16 24.8zm4.6-7.2c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1-1.4-.7-2.4-1.6-3.3-3-.3-.4 0-.5.2-.8l.5-.6c.1-.2.1-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.2-.2 3.9 1.1 2.1 2.5 4 4.9 5.1 1.8.8 2.2.9 2.9.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.6-.3z"/></svg>
      </a>
    }
  `,
  styles: [`
    .fab { position: fixed; right: 20px; bottom: 20px; z-index: 60; width: 60px; height: 60px; border-radius: 50%;
      background: var(--wa); display: grid; place-items: center; box-shadow: 0 10px 24px rgba(18, 90, 45, .35); }
    .fab:hover { transform: scale(1.06); text-decoration: none; }
  `],
})
export class WhatsappFab {
  private api = inject(ApiService);
  agence = this.api.agence;
  whatsappLink = whatsappLink;
}
