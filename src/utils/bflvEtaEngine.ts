import { Order, OrderStatus } from '../types';
import {
  BflvSmartETA,
  DeliveryScope,
  ETAType,
  TransportMode,
  TrafficCondition,
  LogisticsStageId,
  LogisticsStageItem,
  ETAHistoryRecord,
} from '../types/etaTypes';
import { CITY_DEFAULT_COORDINATES } from './smartSearchAndEta';

// Realistic Road Speeds & Coefficients (km/h)
export const TRANSPORT_AVERAGE_SPEEDS_KMH: Record<TransportMode, number> = {
  moto: 32,
  voiture: 28,
  camionnette: 25,
  camion: 20,
  train: 75,
  avion: 720,
  bateau: 32,
};

// Traffic Multipliers
export const TRAFFIC_FACTORS: Record<TrafficCondition, { multiplier: number; label: string; delayAddMin: number }> = {
  fluide: { multiplier: 1.0, label: 'Circulation Fluide 🟢', delayAddMin: 0 },
  modere: { multiplier: 1.25, label: 'Trafic Modéré 🟡', delayAddMin: 3 },
  dense: { multiplier: 1.6, label: 'Trafic Dense 🟠 (+6-10 min)', delayAddMin: 8 },
  embouteillage: { multiplier: 2.1, label: 'Fort Ralentissement / Bouchon 🔴', delayAddMin: 15 },
  meteo_difficile: { multiplier: 1.45, label: 'Intempéries / Pluie 🌧️', delayAddMin: 7 },
};

// City-to-City realistic interurban distance database (km)
export const INTERURBAN_DISTANCES_KM: Record<string, number> = {
  'Thiès_Dakar': 72,
  'Dakar_Thiès': 72,
  'Saint-Louis_Dakar': 264,
  'Dakar_Saint-Louis': 264,
  'Touba_Dakar': 194,
  'Dakar_Touba': 194,
  'Mbour_Dakar': 84,
  'Dakar_Mbour': 84,
  'Kaolack_Dakar': 192,
  'Dakar_Kaolack': 192,
  'Ziguinchor_Dakar': 455,
  'Dakar_Ziguinchor': 455,
  'Bouaké_Abidjan': 345,
  'Abidjan_Bouaké': 345,
  'Yamoussoukro_Abidjan': 238,
  'Abidjan_Yamoussoukro': 238,
  'San-Pédro_Abidjan': 335,
  'Abidjan_San-Pédro': 335,
  'Rabat_Casablanca': 88,
  'Casablanca_Rabat': 88,
  'Marrakech_Casablanca': 240,
  'Casablanca_Marrakech': 240,
  'Tanger_Casablanca': 340,
  'Casablanca_Tanger': 340,
  'Ségou_Bamako': 235,
  'Bamako_Ségou': 235,
  'Sikasso_Bamako': 375,
  'Bamako_Sikasso': 375,
  'Kindia_Conakry': 135,
  'Conakry_Kindia': 135,
  'Yaoundé_Douala': 240,
  'Douala_Yaoundé': 240,
  'Lyon_Paris': 465,
  'Paris_Lyon': 465,
  'Marseille_Paris': 775,
  'Paris_Marseille': 775,
};

// International Flight/Maritime Reference Distances (km)
export const INTERNATIONAL_REFERENCE_DISTANCES_KM: Record<string, { km: number; daysMin: number; daysMax: number; defaultMode: TransportMode }> = {
  'France_Sénégal': { km: 4200, daysMin: 2, daysMax: 4, defaultMode: 'avion' },
  'Sénégal_France': { km: 4200, daysMin: 2, daysMax: 4, defaultMode: 'avion' },
  'France_Côte d’Ivoire': { km: 4850, daysMin: 3, daysMax: 5, defaultMode: 'avion' },
  'Côte d’Ivoire_France': { km: 4850, daysMin: 3, daysMax: 5, defaultMode: 'avion' },
  'France_Maroc': { km: 1800, daysMin: 1, daysMax: 3, defaultMode: 'avion' },
  'Maroc_France': { km: 1800, daysMin: 1, daysMax: 3, defaultMode: 'avion' },
  'Sénégal_Côte d’Ivoire': { km: 1850, daysMin: 2, daysMax: 3, defaultMode: 'camion' },
  'Côte d’Ivoire_Sénégal': { km: 1850, daysMin: 2, daysMax: 3, defaultMode: 'camion' },
  'Sénégal_Mali': { km: 1250, daysMin: 2, daysMax: 4, defaultMode: 'camion' },
  'Mali_Sénégal': { km: 1250, daysMin: 2, daysMax: 4, defaultMode: 'camion' },
  'Sénégal_Guinée': { km: 950, daysMin: 2, daysMax: 3, defaultMode: 'camion' },
  'Guinée_Sénégal': { km: 950, daysMin: 2, daysMax: 3, defaultMode: 'camion' },
  'France_Cameroun': { km: 5050, daysMin: 3, daysMax: 5, defaultMode: 'avion' },
  'Cameroun_France': { km: 5050, daysMin: 3, daysMax: 5, defaultMode: 'avion' },
};

// Haversine formula for calculating direct geographic distance
export function calculateHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Determine transport scope based on Origin & Destination
export function determineDeliveryScope(
  originCity: string = 'Dakar',
  originCountry: string = 'Sénégal',
  destCity: string = 'Dakar',
  destCountry: string = 'Sénégal',
  isB2B: boolean = false
): DeliveryScope {
  if (isB2B) return 'b2b_enterprise';

  const isSameCountry = originCountry.trim().toLowerCase() === destCountry.trim().toLowerCase();
  const isSameCity = originCity.trim().toLowerCase() === destCity.trim().toLowerCase();

  if (isSameCountry && isSameCity) {
    return 'local';
  }
  if (isSameCountry && !isSameCity) {
    return 'city_to_city';
  }
  if (!isSameCountry && isSameCity) {
    return 'country_to_city';
  }
  if (!isSameCountry && !isSameCity) {
    // Check if origin has city and dest has country
    if (originCity && destCountry && !destCity) return 'city_to_country';
    if (!originCity && originCountry && destCity) return 'country_to_city';
    return 'country_to_country';
  }

  return 'local';
}

// Get country flag helper
export function getCountryFlag(countryName: string = 'Sénégal'): string {
  const c = countryName.toLowerCase();
  if (c.includes('sénégal') || c.includes('senegal')) return '🇸🇳';
  if (c.includes('france')) return '🇫🇷';
  if (c.includes('côte') || c.includes('ivoire')) return '🇨🇮';
  if (c.includes('maroc')) return '🇲🇦';
  if (c.includes('mali')) return '🇲🇱';
  if (c.includes('guinée') || c.includes('guinee')) return '🇬🇳';
  if (c.includes('cameroun')) return '🇨🇲';
  if (c.includes('algérie') || c.includes('algerie')) return '🇩🇿';
  if (c.includes('tunisie')) return '🇹🇳';
  if (c.includes('nigeria')) return '🇳🇬';
  if (c.includes('ghana')) return '🇬🇭';
  if (c.includes('allemagne') || c.includes('germany')) return '🇩🇪';
  if (c.includes('royaume') || c.includes('uk') || c.includes('angleterre')) return '🇬🇧';
  if (c.includes('espagne')) return '🇪🇸';
  if (c.includes('italie')) return '🇮🇹';
  if (c.includes('belgique')) return '🇧🇪';
  if (c.includes('canada')) return '🇨🇦';
  if (c.includes('états-unis') || c.includes('usa')) return '🇺🇸';
  if (c.includes('suisse')) return '🇨🇭';
  return '🌍';
}

// Generate Stages Timeline according to Scope and Current Order Status
export function generateLogisticsStages(
  scope: DeliveryScope,
  status: OrderStatus,
  originCity: string,
  originCountry: string,
  destCity: string,
  destCountry: string,
  transportMode: TransportMode
): LogisticsStageItem[] {
  const originFlag = getCountryFlag(originCountry);
  const destFlag = getCountryFlag(destCountry);

  if (scope === 'local') {
    return [
      {
        id: 'COLLECTE_PREPARATION',
        order: 1,
        label: 'Préparation Commande',
        shortLabel: 'Préparation',
        description: `Boutique à ${originCity} prépare soigneusement les articles.`,
        icon: '👨‍🍳',
        mode: 'moto',
        status: status === 'recue' || status === 'preparee' ? 'active' : 'complete',
        locationName: originCity,
        countryFlag: originFlag,
      },
      {
        id: 'COLLECTE_LIVREUR',
        order: 2,
        label: 'Attribution & Trajet vers Boutique',
        shortLabel: 'Livreur vers Boutique',
        description: 'Livreur BFLV assigné et en route pour récupérer le colis scellé.',
        icon: '🛵',
        mode: transportMode,
        status:
          status === 'recue' || status === 'preparee'
            ? 'upcoming'
            : status === 'prete' || status === 'attribuee' || status === 'en_route_recuperation' || status === 'arrive_recuperation'
            ? 'active'
            : 'complete',
        locationName: originCity,
        countryFlag: originFlag,
        carrierName: 'BFLV Express Local',
      },
      {
        id: 'DISPATCH_LOCAL',
        order: 3,
        label: 'Colis Récupéré & En Route Client',
        shortLabel: 'En Route',
        description: 'Le livreur a vérifié le colis et se dirige vers votre adresse.',
        icon: '📦',
        mode: transportMode,
        status:
          ['recue', 'preparee', 'prete', 'attribuee', 'en_route_recuperation', 'arrive_recuperation'].includes(status)
            ? 'upcoming'
            : status === 'recuperee' || status === 'en_route'
            ? 'active'
            : 'complete',
        locationName: destCity,
        countryFlag: destFlag,
        carrierName: 'BFLV Coursier Dédié',
      },
      {
        id: 'DERNIER_KILOMETRE',
        order: 4,
        label: 'Arrivée Imminente (< 3 min)',
        shortLabel: 'Proximité',
        description: 'Votre livreur est à moins de 800m. Préparez votre code PIN de réception.',
        icon: '📍',
        mode: transportMode,
        status:
          status === 'proximite'
            ? 'active'
            : status === 'livree'
            ? 'complete'
            : 'upcoming',
        locationName: destCity,
        countryFlag: destFlag,
      },
      {
        id: 'LIVREE',
        order: 5,
        label: 'Commande Livrée avec Succès',
        shortLabel: 'Livrée',
        description: 'Colis remis en main propre avec validation sécurisée.',
        icon: '🎉',
        mode: transportMode,
        status: status === 'livree' ? 'complete' : 'upcoming',
        locationName: destCity,
        countryFlag: destFlag,
      },
    ];
  }

  if (scope === 'city_to_city') {
    return [
      {
        id: 'COLLECTE_PREPARATION',
        order: 1,
        label: `Collecte Expéditeur (${originCity})`,
        shortLabel: 'Collecte',
        description: `Colis récupéré et scellé chez le commerçant à ${originCity}.`,
        icon: '📦',
        mode: 'camionnette',
        status: ['recue', 'preparee'].includes(status) ? 'active' : 'complete',
        locationName: originCity,
        countryFlag: originFlag,
      },
      {
        id: 'HUB_DEPART_TRANSIT',
        order: 2,
        label: `Hub Logistique Départ (${originCity})`,
        shortLabel: 'Hub Départ',
        description: `Tri et consolidation au Hub BFLV ${originCity}.`,
        icon: '🏢',
        mode: 'camionnette',
        status: ['prete', 'attribuee', 'en_route_recuperation'].includes(status) ? 'active' : ['recuperee', 'en_route', 'proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
        locationName: `Hub BFLV ${originCity}`,
        countryFlag: originFlag,
      },
      {
        id: 'FRET_PRINCIPAL',
        order: 3,
        label: `Transport Interurbain (${originCity} ➔ ${destCity})`,
        shortLabel: 'Transit Interurbain',
        description: `Acheminement routier express vers ${destCity}.`,
        icon: '🚚',
        mode: 'camion',
        status: status === 'recuperee' ? 'active' : ['en_route', 'proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
        locationName: `Axe ${originCity} - ${destCity}`,
        countryFlag: originFlag,
        carrierName: 'BFLV Ligne Interurbaine',
      },
      {
        id: 'HUB_ARRIVEE',
        order: 4,
        label: `Hub Régional (${destCity})`,
        shortLabel: 'Hub Destination',
        description: `Arrivée et déchargement au Hub BFLV ${destCity}.`,
        icon: '🏬',
        mode: 'camionnette',
        status: status === 'en_route' ? 'active' : ['proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
        locationName: `Hub BFLV ${destCity}`,
        countryFlag: destFlag,
      },
      {
        id: 'DISPATCH_LOCAL',
        order: 5,
        label: `Livraison Finale BFLV (${destCity})`,
        shortLabel: 'Livreur Final',
        description: `Prise en charge par le livreur BFLV pour remise au destinataire.`,
        icon: '🛵',
        mode: 'moto',
        status: status === 'proximite' ? 'active' : status === 'livree' ? 'complete' : 'upcoming',
        locationName: destCity,
        countryFlag: destFlag,
        carrierName: 'BFLV Dernier Kilomètre',
      },
      {
        id: 'LIVREE',
        order: 6,
        label: 'Livré au Destinataire',
        shortLabel: 'Livré',
        description: 'Livraison confirmée par signature et code PIN.',
        icon: '🎉',
        mode: 'moto',
        status: status === 'livree' ? 'complete' : 'upcoming',
        locationName: destCity,
        countryFlag: destFlag,
      },
    ];
  }

  // International / Country to Country / City to Country
  const freightIcon = transportMode === 'bateau' ? '🚢' : transportMode === 'camion' ? '🚚' : '✈️';
  const freightLabel = transportMode === 'bateau' ? 'Fret Maritime BFLV' : transportMode === 'camion' ? 'Transport Routier Transfrontalier' : 'Fret Aérien Express';

  return [
    {
      id: 'COLLECTE_PREPARATION',
      order: 1,
      label: `Collecte Origine (${originCity}, ${originCountry})`,
      shortLabel: 'Collecte',
      description: `Colis enregistré et contrôlé au départ de ${originCity}.`,
      icon: '📦',
      mode: 'camionnette',
      status: ['recue', 'preparee'].includes(status) ? 'active' : 'complete',
      locationName: `${originCity}, ${originCountry}`,
      countryFlag: originFlag,
    },
    {
      id: 'HUB_DEPART_TRANSIT',
      order: 2,
      label: `Plateforme Logistique Export (${originCountry})`,
      shortLabel: 'Hub Export',
      description: `Conditionnement international au Hub Export BFLV.`,
      icon: '🏢',
      mode: 'camion',
      status: ['prete', 'attribuee'].includes(status) ? 'active' : ['recuperee', 'en_route', 'proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
      locationName: `Hub Export ${originCountry}`,
      countryFlag: originFlag,
    },
    {
      id: 'FRET_PRINCIPAL',
      order: 3,
      label: `${freightLabel} (${originCountry} ➔ ${destCountry})`,
      shortLabel: 'Fret International',
      description: `En vol / en transit international vers ${destCountry}.`,
      icon: freightIcon,
      mode: transportMode,
      status: status === 'en_route_recuperation' || status === 'recuperee' ? 'active' : ['en_route', 'proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
      locationName: `Corridor ${originCountry} ➔ ${destCountry}`,
      countryFlag: '🌍',
      carrierName: `BFLV Global Cargo (${transportMode.toUpperCase()})`,
    },
    {
      id: 'DOUANE_INSPECTION',
      order: 4,
      label: `Dédouanement & Sécurité (${destCountry})`,
      shortLabel: 'Douanes',
      description: `Formalités douanières et contrôle de conformité BFLV.`,
      icon: '🛡️',
      mode: 'camionnette',
      status: status === 'arrive_recuperation' ? 'active' : ['en_route', 'proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
      locationName: `Douanes BFLV ${destCountry}`,
      countryFlag: destFlag,
    },
    {
      id: 'HUB_ARRIVEE',
      order: 5,
      label: `Hub Régional Import (${destCity}, ${destCountry})`,
      shortLabel: 'Hub Arrivée',
      description: `Réception et affectation au réseau de distribution locale.`,
      icon: '🏬',
      mode: 'camionnette',
      status: status === 'en_route' ? 'active' : ['proximite', 'livree'].includes(status) ? 'complete' : 'upcoming',
      locationName: `Hub Central ${destCity}`,
      countryFlag: destFlag,
    },
    {
      id: 'DISPATCH_LOCAL',
      order: 6,
      label: `Livraison Locale BFLV (${destCity})`,
      shortLabel: 'Livreur BFLV',
      description: `Livreur final assigné avec suivi GPS temps réel activé.`,
      icon: '🛵',
      mode: 'moto',
      status: status === 'proximite' ? 'active' : status === 'livree' ? 'complete' : 'upcoming',
      locationName: destCity,
      countryFlag: destFlag,
      carrierName: 'BFLV Coursier Final',
    },
    {
      id: 'LIVREE',
      order: 7,
      label: 'Livraison Terminée',
      shortLabel: 'Livré',
      description: 'Colis remis au destinataire en mains propres.',
      icon: '🎉',
      mode: 'moto',
      status: status === 'livree' ? 'complete' : 'upcoming',
      locationName: destCity,
      countryFlag: destFlag,
    },
  ];
}

// Master Function: Calculate Smart Dynamic ETA for any Order
export function calculateBflvSmartETA(
  order: Order,
  options?: {
    driverLocation?: { lat: number; lng: number };
    trafficCondition?: TrafficCondition;
    overrideTransportMode?: TransportMode;
    additionalDelayMinutes?: number;
    isB2B?: boolean;
  }
): BflvSmartETA {
  const originCity = order.enterpriseAddress?.split(',')[1]?.trim() || 'Dakar';
  const originCountry = order.deliveryAddress?.country || 'Sénégal';
  const destCity = order.deliveryAddress?.city || 'Dakar';
  const destCountry = order.deliveryAddress?.country || 'Sénégal';

  const isB2B = options?.isB2B || false;
  const scope = determineDeliveryScope(originCity, originCountry, destCity, destCountry, isB2B);

  const traffic = options?.trafficCondition || 'fluide';
  const trafficFactor = TRAFFIC_FACTORS[traffic].multiplier;

  // Origin Coordinates
  const originCoords = order.coordinates?.enterprise ||
    CITY_DEFAULT_COORDINATES[originCity] || { lat: 14.7167, lng: -17.4677 };

  // Destination Coordinates
  const destCoords = order.coordinates?.client ||
    CITY_DEFAULT_COORDINATES[destCity] || { lat: 14.7450, lng: -17.5120 };

  // Driver Coordinates (if assigned)
  const driverCoords = options?.driverLocation ||
    order.coordinates?.driver || {
      lat: originCoords.lat - 0.008,
      lng: originCoords.lng + 0.005,
    };

  // Determine Distance
  let totalDistanceKm = 8.5;
  let defaultTransportMode: TransportMode = 'moto';
  let isLocalGps = false;

  if (scope === 'local') {
    const rawDist = calculateHaversineKm(originCoords.lat, originCoords.lng, destCoords.lat, destCoords.lng);
    totalDistanceKm = Math.max(1.8, Math.round(rawDist * 1.35 * 10) / 10); // 1.35x winding road factor
    defaultTransportMode = totalDistanceKm > 15 ? 'camionnette' : 'moto';
    isLocalGps = true;
  } else if (scope === 'city_to_city') {
    const routeKey = `${originCity}_${destCity}`;
    totalDistanceKm = INTERURBAN_DISTANCES_KM[routeKey] ||
      Math.round(calculateHaversineKm(originCoords.lat, originCoords.lng, destCoords.lat, destCoords.lng) * 1.25);
    defaultTransportMode = 'camion';
    // Local GPS activates only when order is in final delivery phase
    isLocalGps = ['en_route', 'proximite', 'livree'].includes(order.status);
  } else {
    // International / Country to Country
    const intlKey = `${originCountry}_${destCountry}`;
    const intlInfo = INTERNATIONAL_REFERENCE_DISTANCES_KM[intlKey] || { km: 4200, daysMin: 2, daysMax: 4, defaultMode: 'avion' };
    totalDistanceKm = intlInfo.km;
    defaultTransportMode = intlInfo.defaultMode;
    isLocalGps = ['proximite', 'livree'].includes(order.status);
  }

  const transportMode = options?.overrideTransportMode || defaultTransportMode;

  // Breakdown Distances for Driver Tracking
  const distDriverToEnterpriseKm = Math.round(calculateHaversineKm(driverCoords.lat, driverCoords.lng, originCoords.lat, originCoords.lng) * 1.3 * 10) / 10;
  const distEnterpriseToClientKm = totalDistanceKm;
  const distDriverToClientKm = Math.round(calculateHaversineKm(driverCoords.lat, driverCoords.lng, destCoords.lat, destCoords.lng) * 1.3 * 10) / 10;

  // Compute Remaining Distance according to order status
  let remainingDistanceKm = totalDistanceKm;
  let remainingMinutes = 25;
  let etaFormatted = '25 min';
  let etaShort = '25 min';
  let dateRange: { start: string; end: string } | undefined;

  const now = new Date();

  // STAGES
  const stages = generateLogisticsStages(scope, order.status, originCity, originCountry, destCity, destCountry, transportMode);
  const activeStageIndex = stages.findIndex((s) => s.status === 'active');
  const currentStageIndex = activeStageIndex >= 0 ? activeStageIndex : stages.length - 1;
  const currentStage = stages[currentStageIndex];
  const progressPercent = Math.round(((currentStageIndex + 1) / stages.length) * 100);

  if (scope === 'local') {
    const speed = TRANSPORT_AVERAGE_SPEEDS_KMH[transportMode] || 30;

    if (order.status === 'recue' || order.status === 'preparee') {
      remainingDistanceKm = totalDistanceKm;
      remainingMinutes = Math.round((totalDistanceKm / speed) * 60 * trafficFactor) + 12; // 12 min prep
    } else if (order.status === 'prete' || order.status === 'attribuee' || order.status === 'en_route_recuperation') {
      remainingDistanceKm = distDriverToEnterpriseKm + distEnterpriseToClientKm;
      remainingMinutes = Math.round((remainingDistanceKm / speed) * 60 * trafficFactor) + 3;
    } else if (order.status === 'arrive_recuperation' || order.status === 'recuperee') {
      remainingDistanceKm = distEnterpriseToClientKm;
      remainingMinutes = Math.round((distEnterpriseToClientKm / speed) * 60 * trafficFactor) + 2;
    } else if (order.status === 'en_route') {
      remainingDistanceKm = Math.max(1.2, Math.round(distDriverToClientKm * 0.7 * 10) / 10);
      remainingMinutes = Math.round((remainingDistanceKm / speed) * 60 * trafficFactor);
    } else if (order.status === 'proximite') {
      remainingDistanceKm = 0.6;
      remainingMinutes = 3;
    } else if (order.status === 'livree') {
      remainingDistanceKm = 0;
      remainingMinutes = 0;
      etaFormatted = 'Livrée ✅';
      etaShort = 'Livrée';
    }

    if (options?.additionalDelayMinutes) {
      remainingMinutes += options.additionalDelayMinutes;
    }

    if (order.status !== 'livree') {
      etaFormatted = `${Math.max(1, remainingMinutes)} min`;
      etaShort = `${Math.max(1, remainingMinutes)} min`;
    }
  } else if (scope === 'city_to_city') {
    if (['recue', 'preparee', 'prete'].includes(order.status)) {
      remainingDistanceKm = totalDistanceKm;
      etaFormatted = `Aujourd'hui (${Math.round(totalDistanceKm / 45)}h de trajet)`;
      etaShort = 'Aujourd’hui';
    } else if (['attribuee', 'recuperee'].includes(order.status)) {
      remainingDistanceKm = Math.round(totalDistanceKm * 0.7);
      etaFormatted = `Arrivée estimée dans ~${Math.round(remainingDistanceKm / 55 * 60)} min`;
      etaShort = `~${Math.round(remainingDistanceKm / 55 * 60)} min`;
    } else if (['en_route', 'proximite'].includes(order.status)) {
      isLocalGps = true;
      remainingDistanceKm = 4.8;
      remainingMinutes = 16;
      etaFormatted = '16 min (Livreur BFLV local)';
      etaShort = '16 min';
    } else if (order.status === 'livree') {
      remainingDistanceKm = 0;
      remainingMinutes = 0;
      etaFormatted = 'Livrée ✅';
      etaShort = 'Livrée';
    }
  } else {
    // International
    const intlKey = `${originCountry}_${destCountry}`;
    const intlInfo = INTERNATIONAL_REFERENCE_DISTANCES_KM[intlKey] || { km: 4200, daysMin: 2, daysMax: 4, defaultMode: 'avion' };

    const startDate = new Date(now.getTime() + intlInfo.daysMin * 24 * 60 * 60 * 1000);
    const endDate = new Date(now.getTime() + intlInfo.daysMax * 24 * 60 * 60 * 1000);

    const startFormatted = startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const endFormatted = endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

    dateRange = { start: startFormatted, end: endFormatted };

    if (['recue', 'preparee', 'prete'].includes(order.status)) {
      etaFormatted = `${intlInfo.daysMin} à ${intlInfo.daysMax} jours (${startFormatted} - ${endFormatted})`;
      etaShort = `${intlInfo.daysMin}-${intlInfo.daysMax} j`;
    } else if (['attribuee', 'recuperee'].includes(order.status)) {
      etaFormatted = `En vol international (${intlInfo.daysMin} jours)`;
      etaShort = `${intlInfo.daysMin} j`;
    } else if (order.status === 'en_route') {
      etaFormatted = `Dédouané • Livraison finale aujourd'hui`;
      etaShort = 'Aujourd’hui';
    } else if (order.status === 'proximite') {
      isLocalGps = true;
      remainingMinutes = 12;
      remainingDistanceKm = 3.5;
      etaFormatted = '12 min (Livreur BFLV final)';
      etaShort = '12 min';
    } else if (order.status === 'livree') {
      remainingDistanceKm = 0;
      etaFormatted = 'Livrée ✅';
      etaShort = 'Livrée';
    }
  }

  // Exact Arrival Time Calculation
  let exactTimeStr: string | undefined;
  if (remainingMinutes && remainingMinutes > 0) {
    const arrivalDate = new Date(now.getTime() + remainingMinutes * 60 * 1000);
    exactTimeStr = arrivalDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const initialHistoryItem: ETAHistoryRecord = {
    id: `eta-hist-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    stageId: currentStage.id,
    previousEta: 'Initialisation',
    newEta: etaFormatted,
    reason: `Calcul initial automatique BFLV (${TRAFFIC_FACTORS[traffic].label})`,
    remainingDistanceKm,
    trafficCondition: traffic,
  };

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    scope,
    etaType: isLocalGps ? 'gps_local' : 'logistical',
    transportMode,
    trafficCondition: traffic,
    trafficFactor,

    origin: {
      name: order.enterpriseName,
      city: originCity,
      country: originCountry,
      flag: getCountryFlag(originCountry),
      coordinates: originCoords,
    },
    destination: {
      recipientName: order.deliveryAddress?.recipientName || order.clientName,
      city: destCity,
      country: destCountry,
      flag: getCountryFlag(destCountry),
      street: order.deliveryAddress?.street || 'Adresse Destinataire',
      coordinates: destCoords,
    },

    totalTripDistanceKm: totalDistanceKm,
    remainingDistanceKm,
    distanceDriverToEnterpriseKm: distDriverToEnterpriseKm,
    distanceEnterpriseToClientKm: distEnterpriseToClientKm,
    distanceDriverToClientKm: distDriverToClientKm,

    etaFormatted,
    etaShort,
    etaExactTime: exactTimeStr,
    estimatedDateRange: dateRange,
    remainingMinutes,
    confidenceScore: isLocalGps ? 98 : 91,

    currentStageId: currentStage.id,
    currentStageIndex,
    totalStages: stages.length,
    progressPercent,
    stages,

    isLocalGpsActive: isLocalGps,
    driverId: order.driverId || 'drv_1',
    driverName: order.driverName || 'Moussa Sow',
    driverPhone: order.driverPhone || '+221 78 456 12 34',
    driverVehicleType: transportMode,
    driverCoordinates: driverCoords,

    lastRecalculatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    recalculationCount: 1,
    isDelayed: (options?.additionalDelayMinutes || 0) > 5,
    delayMinutes: options?.additionalDelayMinutes,
    delayReason: options?.additionalDelayMinutes ? 'Ralentissement exceptionnel sur l’axe principal' : undefined,

    history: [initialHistoryItem],

    isB2B,
    senderEnterpriseName: isB2B ? order.enterpriseName : undefined,
    recipientEnterpriseName: isB2B ? order.deliveryAddress?.recipientName : undefined,
  };
}

// Function to simulate real-time live progression & recalculation
export function recalculateDynamicETA(
  currentETA: BflvSmartETA,
  updates: {
    newRemainingDistanceKm?: number;
    newTrafficCondition?: TrafficCondition;
    additionalDelayMinutes?: number;
    reason?: string;
  }
): BflvSmartETA {
  const traffic = updates.newTrafficCondition || currentETA.trafficCondition;
  const trafficFactor = TRAFFIC_FACTORS[traffic].multiplier;
  const speed = TRANSPORT_AVERAGE_SPEEDS_KMH[currentETA.transportMode] || 30;

  const newKm =
    updates.newRemainingDistanceKm !== undefined
      ? Math.max(0, Math.round(updates.newRemainingDistanceKm * 10) / 10)
      : Math.max(0.5, Math.round((currentETA.remainingDistanceKm * 0.75) * 10) / 10);

  let newMinutes = Math.round((newKm / speed) * 60 * trafficFactor);
  if (updates.additionalDelayMinutes) newMinutes += updates.additionalDelayMinutes;
  newMinutes = Math.max(1, newMinutes);

  const previousEta = currentETA.etaFormatted;
  const newEtaFormatted = newKm === 0 ? 'Livrée ✅' : `${newMinutes} min`;

  const now = new Date();
  const arrivalDate = new Date(now.getTime() + newMinutes * 60 * 1000);
  const exactTimeStr = arrivalDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const historyRecord: ETAHistoryRecord = {
    id: `eta-hist-${Date.now()}`,
    timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    stageId: currentETA.currentStageId,
    previousEta,
    newEta: newEtaFormatted,
    reason: updates.reason || `Mise à jour dynamique de position (${newKm} km restants, ${TRAFFIC_FACTORS[traffic].label})`,
    remainingDistanceKm: newKm,
    trafficCondition: traffic,
  };

  return {
    ...currentETA,
    remainingDistanceKm: newKm,
    remainingMinutes: newMinutes,
    etaFormatted: newEtaFormatted,
    etaShort: newKm === 0 ? 'Livrée' : `${newMinutes} min`,
    etaExactTime: exactTimeStr,
    trafficCondition: traffic,
    trafficFactor,
    lastRecalculatedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    recalculationCount: currentETA.recalculationCount + 1,
    isDelayed: (updates.additionalDelayMinutes || 0) > 5,
    delayMinutes: updates.additionalDelayMinutes,
    history: [historyRecord, ...currentETA.history].slice(0, 15),
  };
}
