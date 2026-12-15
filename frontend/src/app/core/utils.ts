import { environment } from '../../environments/environment';
import { Bien } from './models';

export function assetUrl(url?: string): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/')) return environment.apiUrl + url;
  return url;
}
export function whatsappNumber(raw?: string): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  return digits.length === 8 ? '216' + digits : digits;
}
export function whatsappLink(raw?: string, message = 'Bonjour, je souhaite des informations sur un bien.'): string {
  const n = whatsappNumber(raw);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : '#';
}
export function whatsappShareLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
export function facebookShareLink(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}
export function telLink(raw?: string): string {
  return raw ? `tel:${raw.replace(/[^\d+]/g, '')}` : '#';
}
export function mapsEmbedUrl(query?: string): string {
  const q = encodeURIComponent(query || 'Tunis');
  return `https://maps.google.com/maps?q=${q}&output=embed`;
}
export function mapsDirectionsUrl(query?: string): string {
  const q = encodeURIComponent(query || 'Tunis');
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}
export function formatDateTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
/** Prix en DT : "850 000 DT" (vente) ou "1 400 DT/mois" (location). */
export function formatPrix(bien: Pick<Bien, 'prix' | 'typeOffre'>): string {
  const n = Number(bien.prix || 0).toLocaleString('fr-FR', { maximumFractionDigits: 0 });
  return bien.typeOffre === 'LOCATION' ? `${n} DT/mois` : `${n} DT`;
}
export function bienMapQuery(b: Pick<Bien, 'ville' | 'quartier'>): string {
  return [b.quartier, b.ville].filter(Boolean).join(' ') || 'Tunisie';
}
