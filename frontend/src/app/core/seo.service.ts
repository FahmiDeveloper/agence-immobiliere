import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ApiService } from './api.service';
import { assetUrl } from './utils';

/** Referencement de base : titre, description, Open Graph (partage Facebook/WhatsApp, spec. V6/V8). */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private api = inject(ApiService);

  set(pageTitle: string, description: string, imageUrl?: string): void {
    const ag = this.api.agence();
    const suffix = ag ? `${ag.nomAgence} — Immobilier à ${ag.ville || 'Tunis'}` : 'Agence Immobilière — Tunis';
    const full = pageTitle ? `${pageTitle} | ${suffix}` : suffix;
    this.title.setTitle(full);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: full });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    const img = imageUrl ? assetUrl(imageUrl) : (ag?.logoUrl ? assetUrl(ag.logoUrl) : '');
    if (img) this.meta.updateTag({ property: 'og:image', content: img });
  }
}
