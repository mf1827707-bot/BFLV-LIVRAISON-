export type DeliveryScope =
  | 'local' // Ville -> Adresse locale (< 35 km)
  | 'city_to_city' // 🏙️ Ville -> 🏙️ Ville (Interurbain, ex: Thiès -> Dakar, Bouaké -> Abidjan)
  | 'city_to_country' // 🏙️ Ville -> 🌍 Pays (ex: Dakar -> France)
  | 'country_to_city' // 🌍 Pays -> 🏙️ Ville (ex: France -> Dakar)
  | 'country_to_country' // 🌍 Pays -> 🌍 Pays (International, ex: France -> Sénégal)
  | 'b2b_enterprise'; // 🏬 B2B Entreprise -> Entreprise (Fournisseur / Grossiste)

export type ETAType =
  | 'gps_local' // Estimation GPS locale précise (Dernier km livreur BFLV: km + minutes)
  | 'logistical'; // Estimation logistique (Fret / Interurbain / International: jours ou créneau date)

export type TransportMode =
  | 'moto'
  | 'voiture'
  | 'camionnette'
  | 'camion'
  | 'avion'
  | 'bateau'
  | 'train';

export type TrafficCondition =
  | 'fluide'
  | 'modere'
  | 'dense'
  | 'embouteillage'
  | 'meteo_difficile';

export type LogisticsStageId =
  | 'COLLECTE_PREPARATION' // Commande prête & préparée
  | 'COLLECTE_LIVREUR' // Livreur en route pour collecte
  | 'HUB_DEPART_TRANSIT' // Acheminement vers le Hub de départ BFLV
  | 'FRET_PRINCIPAL' // Transport routier lourd / ferroviaire / aérien / maritime
  | 'DOUANE_INSPECTION' // Dédouanement & inspection de conformité
  | 'HUB_ARRIVEE' // Réception au Hub régional de destination
  | 'DISPATCH_LOCAL' // Prise en charge par le coursier BFLV local
  | 'DERNIER_KILOMETRE' // Livreur en approche finale (< 5 km)
  | 'LIVREE'; // Livrée au destinataire

export interface LogisticsStageItem {
  id: LogisticsStageId;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  mode: TransportMode;
  status: 'complete' | 'active' | 'upcoming';
  estimatedTimestamp?: string;
  actualTimestamp?: string;
  locationName: string;
  countryFlag?: string;
  carrierName?: string;
}

export interface ETAHistoryRecord {
  id: string;
  timestamp: string;
  stageId: LogisticsStageId;
  previousEta: string;
  newEta: string;
  reason: string;
  remainingDistanceKm: number;
  trafficCondition: TrafficCondition;
  driverSpeedKmH?: number;
}

export interface BflvSmartETA {
  orderId: string;
  orderNumber: string;
  scope: DeliveryScope;
  etaType: ETAType;
  transportMode: TransportMode;
  trafficCondition: TrafficCondition;
  trafficFactor: number; // 1.0 = normal, 1.3 = modéré, 1.6 = dense, 2.0 = bouchon

  // Origin & Destination Info
  origin: {
    name: string;
    city: string;
    country: string;
    flag: string;
    coordinates: { lat: number; lng: number };
  };
  destination: {
    recipientName: string;
    city: string;
    country: string;
    flag: string;
    street: string;
    coordinates: { lat: number; lng: number };
  };

  // Distance calculations
  totalTripDistanceKm: number;
  remainingDistanceKm: number;
  distanceDriverToEnterpriseKm?: number; // Distance Livreur -> Boutique
  distanceEnterpriseToClientKm?: number; // Distance Boutique -> Client
  distanceDriverToClientKm?: number; // Distance Livreur -> Client directe

  // Dynamic ETA output
  etaFormatted: string; // "14 min" ou "2 à 4 jours" ou "Arrivée entre le 3 et le 5 sept."
  etaShort: string; // "14 min" ou "2-4 j"
  etaExactTime?: string; // e.g. "15:42"
  estimatedDateRange?: { start: string; end: string };
  remainingMinutes?: number; // for local delivery
  confidenceScore: number; // 0-100% (ex: 96%)

  // Stages & Progress
  currentStageId: LogisticsStageId;
  currentStageIndex: number;
  totalStages: number;
  progressPercent: number; // 0 - 100%
  stages: LogisticsStageItem[];

  // Real-time GPS & Driver state
  isLocalGpsActive: boolean;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverVehicleType?: TransportMode;
  driverCoordinates?: { lat: number; lng: number };

  // Status & Dynamic Updates
  lastRecalculatedAt: string;
  recalculationCount: number;
  isDelayed: boolean;
  delayMinutes?: number;
  delayReason?: string;

  // Historical audit log
  history: ETAHistoryRecord[];

  // B2B Metadata
  isB2B?: boolean;
  b2bInvoiceNumber?: string;
  senderEnterpriseName?: string;
  recipientEnterpriseName?: string;
}
