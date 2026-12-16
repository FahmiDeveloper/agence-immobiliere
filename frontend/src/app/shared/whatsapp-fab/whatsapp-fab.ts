import { Component, inject } from '@angular/core';
import { SettingsService } from '../../core/settings.service';
import { whatsappUrl } from '../../core/utils';
import { Icon } from '../icon';

@Component({
  selector: 'app-whatsapp-fab',
  imports: [Icon],
  template: `
    <a
      class="whatsapp-fab"
      [href]="whatsappUrl(settings().whatsapp, 'Bonjour Agence Immo, je souhaite avoir des informations sur vos biens.')"
      target="_blank"
      rel="noopener"
      aria-label="Contacter l'agence sur WhatsApp"
    >
      <span class="fab-pulse"></span>
      <app-icon name="whatsapp" [size]="28" />
      <span class="fab-label">Écrivez-nous</span>
    </a>
  `,
  styles: [
    `
      :host {
        position: fixed;
        right: 1.3rem;
        bottom: 1.3rem;
        z-index: 60;
      }

      .whatsapp-fab {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        height: 58px;
        padding: 0 1.15rem;
        border-radius: 999px;
        background: #1fa855;
        color: #fff;
        box-shadow: 0 18px 35px -12px rgba(31, 168, 85, 0.65);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }

      .whatsapp-fab:hover {
        transform: translateY(-2px);
        box-shadow: 0 22px 40px -12px rgba(31, 168, 85, 0.75);
      }

      .fab-label {
        font-size: 0.85rem;
        font-weight: 700;
        white-space: nowrap;
      }

      .fab-pulse {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        border: 2px solid rgba(31, 168, 85, 0.6);
        animation: pulse 2.6s ease-out infinite;
        pointer-events: none;
      }

      @keyframes pulse {
        0% {
          transform: scale(1);
          opacity: 0.8;
        }
        70% {
          transform: scale(1.3);
          opacity: 0;
        }
        100% {
          opacity: 0;
        }
      }

      @media (max-width: 640px) {
        :host {
          right: 1rem;
          bottom: 1rem;
        }

        .whatsapp-fab {
          width: 56px;
          height: 56px;
          justify-content: center;
          padding: 0;
        }

        .fab-label {
          display: none;
        }
      }
    `,
  ],
})
export class WhatsappFab {
  private readonly settingsService = inject(SettingsService);
  readonly settings = this.settingsService.settings;
  protected readonly whatsappUrl = whatsappUrl;
}
