import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { absoluteMediaUrl } from './utils';

export interface SeoConfig {
  title: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

const SITE_NAME = 'Agence Immo';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);

  update(config: SeoConfig): void {
    const fullTitle = config.title.includes(SITE_NAME)
      ? config.title
      : `${config.title} | ${SITE_NAME}`;
    this.title.setTitle(fullTitle);

    this.setTag('name', 'description', config.description ?? '');
    this.setTag('property', 'og:title', fullTitle);
    this.setTag('property', 'og:description', config.description ?? '');
    this.setTag('property', 'og:type', config.type ?? 'website');
    this.setTag('property', 'og:site_name', SITE_NAME);
    this.setTag('property', 'og:locale', 'fr_TN');

    const canonical = this.absoluteUrl(this.router.url.split('?')[0]);
    this.setTag('property', 'og:url', canonical);
    this.setTag('name', 'twitter:card', 'summary_large_image');
    this.setTag('name', 'twitter:title', fullTitle);
    this.setTag('name', 'twitter:description', config.description ?? '');

    if (config.image) {
      const image = absoluteMediaUrl(config.image);
      this.setTag('property', 'og:image', image);
      this.setTag('name', 'twitter:image', image);
    }

    this.setTag(
      'name',
      'robots',
      config.noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    this.setCanonical(canonical);
  }

  private setTag(attr: 'name' | 'property', key: string, content: string): void {
    if (!content) {
      this.meta.removeTag(`${attr}="${key}"`);
      return;
    }
    this.meta.updateTag({ [attr]: key, content });
  }

  private setCanonical(href: string): void {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private absoluteUrl(path: string): string {
    const base = environment.apiUrl || window.location.origin;
    try {
      return new URL(path || '/', base).href;
    } catch {
      return path;
    }
  }
}
