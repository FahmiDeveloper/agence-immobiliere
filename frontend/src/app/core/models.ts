export interface Agence {
  id: number; nomAgence: string; ville: string; slogan: string;
  telephone: string; whatsapp: string; email: string; adresse: string;
  horaires: string; aPropos: string; mapsQuery: string; logoUrl: string;
  facebookUrl: string; instagramUrl: string;
}
export type TypeOffre = 'VENTE' | 'LOCATION';
export type TypeBien = 'APPARTEMENT' | 'MAISON' | 'VILLA' | 'TERRAIN' | 'LOCAL_COMMERCIAL';
export type StatutBien = 'DISPONIBLE' | 'RESERVE' | 'VENDU' | 'LOUE';
export type TriBien = 'NOUVEAUTE' | 'PRIX_ASC' | 'PRIX_DESC' | 'SURFACE_DESC';
export interface PhotoBien { id: number; imageUrl: string; ordre: number; principale: boolean; }
export interface Bien {
  id: number; reference: string; titre: string; typeOffre: TypeOffre; typeBien: TypeBien;
  prix: number; ville: string; quartier: string; surface: number; nbPieces: number;
  chambres: number; sallesDeBain: number; etage: string; equipements: string; description: string;
  statut: StatutBien; visible: boolean; aLaUne: boolean; vues: number;
  photoPrincipaleUrl: string; photos: PhotoBien[]; createdAt: string;
}
export interface BienFilters {
  typeOffre?: TypeOffre; typeBien?: TypeBien; ville?: string;
  prixMin?: number; prixMax?: number; piecesMin?: number; q?: string; tri?: TriBien;
}
export type StatutDemande = 'NOUVELLE' | 'EN_COURS' | 'TRAITEE';
export interface Demande {
  id: number; nom: string; telephone: string; message: string; bienId: number;
  bienTitre: string; bienReference: string; statut: StatutDemande; noteInterne: string; createdAt: string;
}
export interface DemandeRequest { nom: string; telephone: string; message?: string; bienId?: number; bienReference?: string; }
export type Role = 'GERANT' | 'EMPLOYE';
export interface SessionUser { id: number; nom: string; email: string; role: Role; actif: boolean; }
export interface Dashboard {
  biensDisponibles: number; biensReserves: number; biensVendus: number; biensLoues: number;
  biensBrouillons: number; biensTotal: number; demandesNouvelles: number; demandesTotal: number;
  biensPlusConsultes: Bien[]; dernieresDemandes: Demande[];
}
export const STATUT_DEMANDE_LABELS: Record<StatutDemande, string> = {
  NOUVELLE: 'Nouvelle', EN_COURS: 'En cours', TRAITEE: 'Traitée',
};
export const STATUT_BIEN_LABELS: Record<StatutBien, string> = {
  DISPONIBLE: 'Disponible', RESERVE: 'Réservé', VENDU: 'Vendu', LOUE: 'Loué',
};
export const TYPE_BIEN_LABELS: Record<TypeBien, string> = {
  APPARTEMENT: 'Appartement', MAISON: 'Maison', VILLA: 'Villa', TERRAIN: 'Terrain', LOCAL_COMMERCIAL: 'Local commercial',
};
