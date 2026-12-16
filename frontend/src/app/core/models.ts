export type OfferType = 'VENTE' | 'LOCATION';

export type PropertyType =
  | 'APPARTEMENT'
  | 'MAISON'
  | 'VILLA'
  | 'TERRAIN'
  | 'LOCAL_COMMERCIAL';

export type PropertyStatus = 'DISPONIBLE' | 'RESERVE' | 'VENDU' | 'LOUE';

export type RequestStatus = 'NOUVELLE' | 'EN_COURS' | 'TRAITEE';

export type UserRole = 'MANAGER' | 'EMPLOYEE';

export interface PropertyImage {
  id: number;
  url: string;
  position: number;
}

export interface PropertySummary {
  id: number;
  reference: string;
  title: string;
  offerType: OfferType;
  propertyType: PropertyType;
  status: PropertyStatus;
  price: number;
  area: number | null;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  city: string;
  neighborhood: string | null;
  mainImageUrl: string | null;
  featured: boolean;
  viewCount: number;
  createdAt: string;
}

export interface PropertyDetail {
  id: number;
  reference: string;
  title: string;
  description: string;
  offerType: OfferType;
  propertyType: PropertyType;
  status: PropertyStatus;
  price: number;
  area: number | null;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  city: string;
  neighborhood: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  features: string[];
  images: PropertyImage[];
  featured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyAdmin extends PropertyDetail {
  published: boolean;
  hidden: boolean;
}

export interface PropertyPayload {
  title: string;
  description: string;
  offerType: OfferType;
  propertyType: PropertyType;
  status: PropertyStatus;
  price: number;
  area: number | null;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  city: string;
  neighborhood: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  features: string[];
  published: boolean;
  hidden: boolean;
  featured: boolean;
}

export interface ClientRequest {
  id: number;
  propertyId: number | null;
  propertyTitle: string | null;
  propertyReference: string | null;
  propertyImageUrl: string | null;
  fullName: string;
  phone: string;
  message: string;
  status: RequestStatus;
  privateNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientRequestPayload {
  fullName: string;
  phone: string;
  message: string;
  propertyId?: number | null;
}

export interface AgencySettings {
  agencyName: string;
  slogan: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  hours: string | null;
  aboutText: string | null;
  logoUrl: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  updatedAt?: string;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface Dashboard {
  totalProperties: number;
  publishedProperties: number;
  draftProperties: number;
  hiddenProperties: number;
  availableProperties: number;
  reservedProperties: number;
  soldProperties: number;
  rentedProperties: number;
  newRequests: number;
  inProgressRequests: number;
  processedRequests: number;
  totalRequests: number;
  totalViews: number;
  topViewed: PropertySummary[];
  recentRequests: ClientRequest[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PropertyFilters {
  q?: string;
  offerType?: OfferType | null;
  propertyType?: PropertyType | null;
  city?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  minRooms?: number | null;
  sort?: string;
  page?: number;
  size?: number;
}

export interface AdminPropertyFilters {
  q?: string;
  status?: PropertyStatus | null;
  offerType?: OfferType | null;
  published?: boolean | null;
  hidden?: boolean | null;
  sort?: string;
  page?: number;
  size?: number;
}

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  APPARTEMENT: 'Appartement',
  MAISON: 'Maison',
  VILLA: 'Villa',
  TERRAIN: 'Terrain',
  LOCAL_COMMERCIAL: 'Local commercial',
};

export const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  VENTE: 'À vendre',
  LOCATION: 'À louer',
};

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  DISPONIBLE: 'Disponible',
  RESERVE: 'Réservé',
  VENDU: 'Vendu',
  LOUE: 'Loué',
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  NOUVELLE: 'Nouvelle',
  EN_COURS: 'En cours',
  TRAITEE: 'Traitée',
};

export const PROPERTY_TYPES = Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[];
export const OFFER_TYPES = Object.keys(OFFER_TYPE_LABELS) as OfferType[];
export const PROPERTY_STATUSES = Object.keys(PROPERTY_STATUS_LABELS) as PropertyStatus[];
export const REQUEST_STATUSES = Object.keys(REQUEST_STATUS_LABELS) as RequestStatus[];

export const COMMON_FEATURES = [
  'Climatisation',
  'Parking',
  'Jardin',
  'Piscine',
  'Ascenseur',
  'Terrasse',
  'Garage',
  'Meublé',
  'Vue mer',
  'Cuisine équipée',
  'Balcon',
  'Proche plage',
];
