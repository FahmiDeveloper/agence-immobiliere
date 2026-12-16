import { environment } from '../../environments/environment';
import { t } from './language.service';

export function mediaUrl(url: string | null | undefined): string {
  if (!url) {
    return 'placeholder.svg';
  }
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) {
    return url;
  }
  return `${environment.apiUrl}${url.startsWith('/') ? url : '/' + url}`;
}

export function absoluteMediaUrl(url: string | null | undefined): string {
  const value = mediaUrl(url);
  try {
    return new URL(value, window.location.origin).href;
  } catch {
    return value;
  }
}

export function formatPrice(price: number, offerType?: string): string {
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(price);
  return offerType === 'LOCATION' ? `${formatted} DT / mois` : `${formatted} DT`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function whatsappUrl(phone: string | null | undefined, message: string): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telUrl(phone: string | null | undefined): string {
  if (!phone) {
    return '#';
  }
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function propertyLocation(property: {
  city: string;
  neighborhood?: string | null;
}): string {
  return [property.neighborhood, property.city].filter(Boolean).join(', ');
}

export function propertyWhatsappMessage(property: {
  reference: string;
  title: string;
  price: number;
  offerType: string;
  city: string;
}): string {
  return t(
    'Bonjour Agence Immo, je suis intéressé(e) par le bien {{reference}} — {{title}} ({{price}}, {{city}}). Pouvez-vous me donner plus d’informations ?',
    {
      reference: property.reference,
      title: property.title,
      price: formatPrice(property.price, property.offerType),
      city: property.city,
    }
  );
}

export function extractError(error: unknown, fallback = ''): string {
  const resolvedFallback = fallback || t('Une erreur est survenue.');
  const err = error as {
    error?: { message?: string; fieldErrors?: Record<string, string> };
    message?: string;
  };
  if (err?.error?.fieldErrors) {
    const first = Object.values(err.error.fieldErrors)[0];
    if (first) {
      return t(first);
    }
  }
  if (err?.error?.message) {
    return t(err.error.message);
  }
  if (err?.message && err.message !== 'Http failure response for  0: 0 ') {
    return t(err.message);
  }
  return resolvedFallback;
}
