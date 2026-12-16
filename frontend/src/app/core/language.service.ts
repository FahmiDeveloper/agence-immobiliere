import { Injectable, signal } from '@angular/core';
import { LANGUAGE_OPTIONS, Language, TRANSLATIONS } from './translations';

const LANGUAGE_KEY = 'agence_language';
let activeLanguage: Language = 'fr';

/** Traduit un texte dans la langue actuellement sélectionnée (hors templates). */
export function t(source: string | null | undefined, params?: Record<string, string | number>): string {
  if (!source) return '';
  const key = source.trim();
  const result =
    activeLanguage === 'fr' ? key : TRANSLATIONS[activeLanguage][key] ?? key;
  return params ? interpolate(result, params) : result;
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly state = signal<Language>(readLanguage());
  readonly language = this.state.asReadonly();
  readonly options = LANGUAGE_OPTIONS;

  constructor() {
    activeLanguage = this.state();
    this.applyToDocument();
  }

  setLanguage(language: Language): void {
    if (!LANGUAGE_OPTIONS.some((option) => option.code === language)) {
      return;
    }
    this.state.set(language);
    activeLanguage = language;
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // Stockage indisponible : le choix reste valable pour la session.
    }
    this.applyToDocument();
  }

  translate(source: string | null | undefined, params?: Record<string, string | number>): string {
    if (!source) {
      return '';
    }
    const key = source.trim();
    const language = this.state();
    const result = language === 'fr' ? key : TRANSLATIONS[language][key] ?? key;
    return params ? interpolate(result, params) : result;
  }

  private applyToDocument(): void {
    if (typeof document === 'undefined') {
      return;
    }
    const html = document.documentElement;
    html.lang = this.state();
    html.dir = this.state() === 'ar' ? 'rtl' : 'ltr';
    html.dataset['language'] = this.state();
    const locale = document.querySelector('meta[property="og:locale"]');
    if (locale) {
      locale.setAttribute('content', `${this.state()}_TN`);
    }
  }
}

function readLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (stored === 'fr' || stored === 'en' || stored === 'ar') {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'fr';
}

/** Remplace les espaces réservés {{name}}, même après une traduction. */
function interpolate(
  source: string,
  params: Record<string, string | number>
): string {
  let result = source;
  for (const [name, value] of Object.entries(params)) {
    result = result.replaceAll(`{{${name}}}`, String(value));
    result = result.replaceAll(`{${name}}`, String(value));
  }
  return result;
}
