import type { EventVendorSpecialty } from './types/eventTypes';

export type UserRole = 'client' | 'entreprise' | 'livreur' | 'admin';

export type EnterpriseCategory =
  | 'toutes'
  | 'boulangerie' // Boulangeries & Pâtisseries
  | 'metaux_quincaillerie' // Quincailleries, Métaux, Outillage, Maçonnerie & Maison
  | 'tech_materiel' // Entreprises de Tech, Informatique, Électronique & Robotique
  | 'automobile_pieces' // Entreprises de Voitures, Concessionnaires, Pièces Auto & Convoyage
  | 'restaurant' // Restaurants & Gastronomie
  | 'marche' // Entreprises d'Aliments, Marchés Frais & Primeurs
  | 'station_essence' // Stations d'Essence, Carburants, Lubrifiants & Énergie
  | 'epicerie' // Épiceries, Boissons & Superettes
  | 'mode' // Mode & Habillement
  | 'evenementiel' // Traiteurs, Décorations, Location Matériel & Événementiel BFLV
  | 'autre';

export interface RegionItem {
  id: string;
  name: string;
  isPopular?: boolean;
}

export interface CountryItem {
  code: string;
  name: string;
  continent: 'Afrique' | 'Europe' | 'Asie' | 'International';
  flag: string;
  currency: string;
  currencySymbol: string;
  phoneCode: string;
  capital?: string;
  regions: RegionItem[];
  supportedPaymentMethods: PaymentMethod[];
}

export interface SavedAddress {
  id: string;
  label: string; // e.g. "Maison", "Bureau"
  recipientName: string;
  phone: string;
  country?: string;
  city: string;
  district: string;
  street: string;
  notes?: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  district: string;
  address: string;
  role: UserRole;
  avatar?: string;
  savedAddresses: SavedAddress[];
  createdAt: string;
  isVerified: boolean;
  preferredLanguage?: string;
  enterpriseId?: string; // If role is entreprise
  driverId?: string; // If role is livreur
}

export interface EnterpriseLicense {
  licenseNumber: string; // e.g. "LIC-BFLV-2026-AF-9842"
  enterpriseName: string;
  ownerName: string;
  businessEmail: string;
  businessPhone: string;
  registrationNumber: string; // Registre de Commerce / SIRET / NIF
  category: EnterpriseCategory;
  country: string;
  city: string;
  district: string;
  address: string;
  hasOwnVehicles: boolean;
  fleetDetails?: string; // e.g. "2 camionnettes, 3 scooters"
  hasOwnDrivers: boolean;
  driverCount?: number;
  securityCompliancePassed: boolean;
  antiFraudScore: number; // 98/100
  aiSecurityAuditNotes: string;
  issueDate: string;
  validUntil: string;
  status: 'CERTIFIÉ_ACTIF' | 'EN_REVUE' | 'SUSPENDU';
  signatureToken: string;
}

export interface Enterprise {
  id: string;
  ownerId: string;
  name: string;
  logo: string;
  coverImage: string;
  category: EnterpriseCategory;
  categoryLabel: string;
  description: string;
  country?: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  email?: string;
  currency?: string;
  rating: number;
  reviewCount: number;
  deliveryTimeMin: string; // e.g. "20-35 min"
  deliveryFee: number; // in local currency (e.g. 1000 FCFA or 3.50 EUR)
  isOpen: boolean;
  isVerified: boolean;
  isOfficial?: boolean;
  isBflvOfficial?: boolean;
  productCount: number;
  license?: EnterpriseLicense;
  payoutDetails?: {
    type: 'mobile_money' | 'sepa_iban' | 'paypal';
    accountNumber: string; // Phone or IBAN or Paypal email
    accountName: string;
    bankName?: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  freeDeliveryEnabled?: boolean; // Le commerçant choisit d'activer ou non la livraison gratuite pour sa boutique (défaut: true)
  customFreeDeliveryThreshold?: number; // Seuil spécifique choisi par l'entreprise (ex: 8000 FCFA)
  liveStatus?: 'ouvert' | 'delai_eleve' | 'ferme'; // 🟢 Ouvert, 🟠 Délai élevé (affluence), 🔴 Fermé
  operatingHours?: string; // Ex: "07h30 - 22h00"
  busyDelayMinutes?: number; // Ex: 45 min
  stockAlertThreshold?: number; // Seuil d'alerte stock (ex: 5 unités)
  isEventVendor?: boolean; // Partenaire spécialisé BFLV Événementiel
  eventSpecialty?: EventVendorSpecialty; // Traiteur, déco, location, etc.
  minLeadDays?: number; // Délai minimum de préparation requis en jours
  cautionPolicyNotes?: string; // Conditions de caution & restitution matériel
}

export interface DeliverySettings {
  globalFreeDeliveryThreshold: number; // e.g. 10 000 FCFA
  isGlobalFreeDeliveryActive: boolean; // default true
  defaultDeliveryFee: number; // e.g. 1 500 FCFA
  freeDeliveryPromoActive: boolean; // Promotion temporaire de livraison gratuite
  freeDeliveryPromoName?: string; // e.g. "Week-end Festif BFLV Livraison Offerte"
  freeDeliveryPromoThreshold?: number; // Seuil réduit pour promo temporaire
  freeDeliveryPromoMessage?: string;
  enterpriseThresholdOverrides: Record<string, number>; // Seuil spécifique par entreprise
  disabledEnterpriseIds?: string[]; // Entreprises ayant désactivé la livraison gratuite
}

export interface Product {
  id: string;
  enterpriseId: string;
  name: string;
  description: string;
  price: number; // in local currency (fixé par le vendeur)
  currency?: string;
  category: string;
  image: string;
  stock: number;
  isAvailable: boolean;
  preparationTime?: string;
  safetyInstructions?: string; // Consignes de sécurité & manipulation fixées par le vendeur
  sellerNotes?: string; // Consignes spécifiques du vendeur
  costPrice?: number; // Prix de revient / coût d'achat pour calcul des profits
  isEmptyCage?: boolean; // Cage blanche vide en attente de configuration par le vendeur
  cageNumber?: number; // Numéro séquentiel de la cage d'inventaire
}

export interface EnterpriseLossRecord {
  id: string;
  enterpriseId: string;
  productId?: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalLossAmount: number;
  reason: 'peremption' | 'casse_avarie' | 'vol_perte' | 'defaut_fabrication' | 'rupture_manque_a_gagner';
  reasonLabel: string;
  date: string;
  notes?: string;
}

export interface EnterpriseInstructions {
  packagingGuidelines: string;
  fragileHandling: string;
  coldChainRequired: boolean;
  coldChainTemperature?: string;
  driverHandoverNotes: string;
  clientUnpackingAdvice: string;
  securityPinRequired: boolean;
  returnPolicyDays: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  enterpriseId: string;
  enterpriseName: string;
}

export type OrderStatus =
  | 'recue' // 1. Commande reçue
  | 'preparee' // 2. Commande en préparation
  | 'prete' // 3. Commande prête (déclenche l'attribution intelligente BFLV)
  | 'attribuee' // 4. Livreur BFLV attribué
  | 'en_route_recuperation' // 5. Livreur en route vers l'entreprise
  | 'arrive_recuperation' // 6. Livreur arrivé chez le commerçant
  | 'recuperee' // 7. Commande récupérée par le livreur
  | 'en_route' // 8. Livreur en route vers le client
  | 'proximite' // 9. Arrivée à proximité du client (< 3 min)
  | 'livree' // 10. Commande livrée avec succès
  | 'annulee';

export type BflvVehicleType = 'moto' | 'voiture' | 'camionnette' | 'camion';
export type BflvVehicleStatus = 'disponible' | 'en_mission' | 'maintenance' | 'hors_service';

export interface BflvVehicle {
  id: string;
  vehicleCode: string; // e.g. "BFLV-FLOTTE-MOTO-01", "BFLV-FLOTTE-VAN-02"
  name: string;
  type: BflvVehicleType;
  licensePlate: string;
  model: string;
  year?: number;
  maxWeightKg: number; // e.g. 25kg (moto), 150kg (voiture), 800kg (camionnette), 4000kg (camion)
  maxVolumeM3: number;
  maxParcelsCount: number;
  status: BflvVehicleStatus;
  assignedDriverId?: string;
  assignedDriverName?: string;
  assignedDriverPhone?: string;
  zone: string;
  city?: string;
  district?: string;
  fuelLevelPercent: number;
  currentFuelPercentage?: number;
  mileageKm?: number;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  maintenanceNotes?: string;
  isBflvOwned: boolean;
  photoUrl?: string;
}

export type PaymentMethod =
  // Portefeuille BFLV
  | 'portefeuille_bflv'
  // Mobile Money Afrique & Moyen-Orient
  | 'wave'
  | 'orange_money'
  | 'mtn_momo'
  | 'moov_money'
  | 'airtel_money'
  | 'free_money'
  | 'carte_gim'
  | 'mada' // Carte Bancaire Mada (Arabie Saoudite)
  | 'stc_pay' // STC Pay (Arabie Saoudite & Golfe)
  // Europe & International Cartes / Wallets
  | 'carte_bancaire' // CB / Visa / Mastercard
  | 'paypal'
  | 'apple_pay'
  | 'google_pay'
  | 'sepa' // Virement Bancaire SEPA
  | 'ideal' // Pays-Bas
  | 'bancontact' // Belgique
  | 'sofort_klarna' // Allemagne / Europe
  | 'multibanco' // Portugal
  // Espèces
  | 'cash';

export type PaymentStatus = 'en_attente' | 'paye' | 'echoue' | 'rembourse' | 'paid' | 'bloque_sequestre' | 'libere_vendeur';

export interface DeliveryProof {
  photoUrl?: string;
  recipientSignatureName?: string;
  signatureDataUrl?: string;
  confirmedAt: string;
  confirmedByPin: string;
  driverNotes?: string;
  isVerified: boolean;
}

export interface DisputeRecord {
  id: string;
  orderId: string;
  filedBy: 'client' | 'entreprise' | 'livreur';
  reason: 'colis_endommage' | 'article_manquant' | 'non_recu' | 'retard_excessif' | 'autre';
  description: string;
  photoUrl?: string;
  createdAt: string;
  status: 'OUVERT' | 'EN_MEDIATION' | 'REMBOURSE' | 'RESOLU_CLOTURE';
  resolutionNotes?: string;
  refundAmount?: number;
}

export interface PayoutRecord {
  id: string;
  enterpriseId: string;
  orderId?: string;
  amount: number;
  currency: string;
  method: 'wave' | 'carte_bancaire' | 'orange_money' | 'sepa';
  destinationAccount: string; // e.g. "+221 77 123 45 67" or "FR76 3000..."
  referenceCode: string; // "WAVE-PAY-2026-X891"
  status: 'EFFECTUE' | 'EN_COURS';
  timestamp: string;
}

export interface OrderItem {
  id?: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderRecipientInfo {
  name: string;
  phone: string;
  relationship?: string; // e.g. "Mère / Parents", "Ami(e)", "Collègue", "Client professionnel", "Autre"
  noteToRecipient?: string; // Message personnalisé / Mot doux ou consigne pour le destinataire
  hidePriceOnDeliveryNote?: boolean; // Masquer les prix pour cadeau surprise
  sendSmsNotification?: boolean; // Notifier le destinataire par SMS/WhatsApp BFLV
}

export type ScheduledTimingType =
  | 'asap' // Immédiat / Dès que possible (20-35 min)
  | 'in_2_hours' // Dans 2 heures
  | 'today_later' // Aujourd'hui plus tard (ex: ce soir à 19h00)
  | 'tomorrow' // Demain (créneau précis)
  | 'custom_datetime' // Date et heure personnalisées (ex: Vendredi à 16h00)
  | 'custom_date'; // Date précise sélectionnée

export interface OrderScheduledTiming {
  type: ScheduledTimingType;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTimeSlot: string; // e.g. "16:00" or "10h00 - 11h00"
  displayLabel: string; // e.g. "Demain à 10h00", "Vendredi 28 Août à 16h00"
  occasion?: string; // e.g. "Anniversaire 🎂", "Repas festif 🍽️", "Gâteau surprise 🎁", "Événement professionnel 🏢"
  notes?: string;
  autoDispatchLeadMinutes?: number; // Déclenchement de l'attribution x minutes avant (ex: 45 min)
}

export interface OrderCreationOptions {
  isGiftOrForOther?: boolean;
  recipientInfo?: OrderRecipientInfo;
  isScheduled?: boolean;
  scheduledTiming?: OrderScheduledTiming;
}

export interface Order {
  id: string;
  orderNumber: string;
  invoiceNumber?: string;
  clientId: string;
  userId?: string;
  clientName: string;
  clientPhone: string;
  enterpriseId: string;
  enterpriseName: string;
  enterpriseLogo: string;
  enterpriseAddress: string;
  driverId?: string;
  driverName?: string;
  assignedDriverName?: string;
  driverPhone?: string;
  driverVehicle?: string;
  deliveryPin?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  totalAmount?: number;
  currency?: string;
  deliveryAddress: {
    recipientName: string;
    phone: string;
    country?: string;
    city: string;
    district: string;
    street: string;
    notes?: string;
    lat?: number;
    lng?: number;
  };
  // 1. Commander pour quelqu'un d'autre / Cadeau
  isGiftOrForOther?: boolean;
  recipientInfo?: OrderRecipientInfo;
  // 2. Livraison Programmée (Gâteaux, Repas, Événements, Commandes pro)
  isScheduled?: boolean;
  scheduledTiming?: OrderScheduledTiming;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  escrowStatus?: 'sequestre_actif' | 'fonds_liberes' | 'bloque_litige' | 'rembourse';
  deliveryProof?: DeliveryProof;
  dispute?: DisputeRecord;
  driverRating?: number;
  driverComment?: string;
  driverRatingTags?: string[];
  isRatedByClient?: boolean;
  ratedAt?: string;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryTime?: string;
  assignedVehicleId?: string;
  assignedVehicleCode?: string;
  assignedVehicleType?: BflvVehicleType;
  assignedVehicleModel?: string;
  packageWeightKg?: number;
  packageVolumeM3?: number;
  packageCount?: number;
  orderSize?: 'petit' | 'moyen' | 'volumineux' | 'lourd';
  dispatchAttempts?: number;
  dispatchStatus?: 'en_attente_attribution' | 'attribue' | 'manuel_requis' | 'en_cours' | 'livre';
  statusHistory?: Array<{
    status: OrderStatus;
    timestamp: string;
    label: string;
    actor: 'client' | 'entreprise' | 'livreur' | 'bflv_ia_dispatch' | 'admin';
    note?: string;
  }>;
  coordinates?: {
    enterprise: { lat: number; lng: number };
    client: { lat: number; lng: number };
    driver?: { lat: number; lng: number };
  };
  isMultiEnterprise?: boolean;
  multiEnterpriseBreakdown?: Array<{
    enterpriseId: string;
    enterpriseName: string;
    enterpriseLogo?: string;
    subtotal: number;
    status: 'recue' | 'preparee' | 'recuperee' | 'livree';
    readyTime?: string;
  }>;
  isGroupedDelivery?: boolean;
  groupedRouteId?: string;
  loyaltyPointsEarned?: number;
  isBflvPlusOrder?: boolean;
}

export interface DriverBadge {
  id: 'excellent_livreur' | 'tres_apprecie' | 'livraison_rapide' | 'cinq_etoiles';
  title: string;
  description: string;
  icon: string;
  criteria: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  levelColor: string;
}

export interface DriverReview {
  id: string;
  orderId: string;
  orderNumber: string;
  driverId: string;
  driverName: string;
  clientId: string;
  clientName: string;
  clientCity?: string;
  rating: number; // 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0
  comment?: string;
  positiveTags?: string[];
  createdAt: string;
  isVerifiedDelivery: boolean;
  moderationStatus: 'VALIDE' | 'EN_MODERATION' | 'REJETE';
}

export interface EnterpriseReview {
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  orderId?: string;
  orderNumber?: string;
  clientId: string;
  clientName: string;
  clientCity?: string;
  rating: number; // 1 to 5
  comment: string;
  positiveTags?: string[];
  createdAt: string;
  date?: string;
  response?: string;
  responseDate?: string;
  isVerifiedPurchase: boolean;
  responseFromVendor?: {
    comment: string;
    respondedAt: string;
  };
}

export interface DriverProfile {
  id: string;
  userId: string;
  name: string;
  phone: string;
  country?: string;
  countryCode?: string;
  city: string;
  district?: string;
  vehicleType: 'moto' | 'voiture' | 'velo' | 'utilitaire' | 'scooter';
  vehicleNumber?: string;
  isVerified: boolean;
  isAvailable: boolean;
  activeOrderId?: string;
  rating: number;
  totalDeliveries: number;
  earningsToday: number;
  earningsThisWeek?: number;
  earningsTotal?: number;
  withdrawableBalance?: number;
  payoutPhoneWave?: string;
  punctualityRate?: number; // e.g. 98.6%
  successDeliveryRate?: number; // e.g. 99.2% (Taux de livraisons réussies)
  lastActiveDate?: string; // Date et heure de dernière activité (ex: "En service il y a 8 min", "Aujourd'hui à 14h20")
  avgDeliveryMinutes?: number; // e.g. 18 min
  badges?: DriverBadge[];
  avatar?: string;
  enterpriseId?: string;
  enterpriseName?: string;
  hiringPrice?: number; // 5300 FCFA or equivalent in local currency
  hiringStatus?: 'disponible' | 'recrute' | 'en_mission';
  idCardVerified?: boolean;
  drivingLicenseVerified?: boolean;
  criminalRecordChecked?: boolean;
  experienceYears?: number;
  languages?: string[];
  specialties?: string[];
  skills?: string[];
  coordinates?: { lat: number; lng: number };
  badgeNumber?: string;
  assignedBflvVehicleId?: string;
  assignedBflvVehicleCode?: string;
  assignedBflvVehicleType?: BflvVehicleType;
}

export interface DriverHiringContract {
  id: string;
  contractNumber: string; // e.g. "CTR-BFLV-2026-DRV-3437"
  driverId: string;
  driverName: string;
  driverPhone: string;
  driverCity: string;
  driverCountry: string;
  driverVehicle: string;
  driverVehicleNumber: string;
  employerId: string;
  employerName: string;
  employerType: 'entreprise' | 'particulier' | 'commerce' | 'concessionnaire';
  employerPhone: string;
  employerEmail: string;
  pricePaid: number; // 5300 FCFA / 8.00 € / etc.
  currency: string;
  secretWorkCodeUsed: string; // "BFLV@3437"
  aiContractText: string; // Generated official legal & assignment text by AI
  qrVerificationCode: string;
  antiFraudHash: string;
  createdAt: string;
  status: 'ACTIF_VALIDE' | 'EN_COURS' | 'TERMINE';
  missionType: 'livraison_exclusive' | 'flotte_partagee' | 'convoyage_express' | 'quincaillerie_tech';
  coverageZone: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'delivery' | 'promo' | 'system' | 'bflv_team';
  timestamp: string;
  read: boolean;
  orderId?: string;
  senderName?: string;
  actionLabel?: string;
  actionScreen?: string;
}

export interface PushNotificationPreferences {
  browserPushEnabled: boolean;
  soundEnabled: boolean;
  deliveryStatusAlerts: boolean;
  bflvTeamMessages: boolean;
  vibrationEnabled: boolean;
}

export interface ActivePushToast {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'delivery' | 'promo' | 'system' | 'bflv_team';
  orderId?: string;
  senderName?: string;
  actionLabel?: string;
  actionScreen?: string;
  timestamp: string;
  autoDismissMs?: number;
}

export interface BflvTeamMessage {
  id: string;
  sender: 'bflv_team' | 'user';
  senderName: string;
  avatar?: string;
  text: string;
  timestamp: string;
  orderId?: string;
}

export interface SecurityAlert {
  id: string;
  accountId: string;
  accountName: string;
  type: string;
  title?: string;
  riskLevel: 'FAIBLE' | 'MOYEN' | 'ÉLEVÉ' | 'CRITIQUE';
  description: string;
  timestamp: string;
  status: 'EN_ATTENTE' | 'VÉRIFIÉ' | 'RÉSOLU' | 'en_attente' | 'resolu';
  actionTaken?: string;
}

export interface SecretWorkCodeContract {
  id: string;
  secretCode: string; // e.g. "BFLV-OUVRAGE-2026-X9", "BFLV-SEC-INFLU-7841"
  authorizedTo: string; // Nom de l'influenceur ou du magasin
  assignedRole: 'influenceur' | 'vendeur';
  discountRate: number; // 10%
  commissionRate: number; // 10%
  issuedBy: string; // Modi Fall (Fondateur & Super Admin BFLV@3437)
  antiFraudHash: string; // SHA-256 style signature
  isClaimed: boolean;
  claimedBy?: string;
  claimedAt?: string;
  createdAt: string;
  status: 'VALIDE' | 'UTILISE' | 'REVOQUE';
}

export interface SponsorAffiliate {
  id: string;
  name: string;
  type: 'influenceur' | 'vendeur';
  channelName: string; // e.g. "@MoussaTech / TikTok & Instagram"
  socialLink: string;
  secretWorkCode: string;
  promoCode: string; // e.g. "MOUSSA10", "SAHEL10"
  discountPercent: number; // 10%
  commissionPercent: number; // 10%
  totalScans: number;
  totalOrdersReferred: number;
  totalEarnings: number; // Commission accumulée
  availableBalance: number; // Solde retirable
  avatar: string;
  isVerified: boolean;
  status: 'ACTIF' | 'EN_REVUE' | 'SUSPENDU';
  createdAt: string;
}

export interface SponsorQrUnlockData {
  secretCode: string;
  fullName: string;
  email: string;
  password?: string;
  phone: string;
  city: string;
  sponsorName: string; // À qui appartient le code promo qu'il veut scanner
  sponsorId?: string;
  userType: 'client' | 'entreprise' | 'livreur'; // 1: Client (acheteur), 2: Entrepreneur (vendeur), 3: Livreur (travailleur)
}

export interface UnlockedSponsorSession {
  unlockedAt: string;
  unlockedBy: string;
  fullName?: string;
  userType: 'client' | 'entreprise' | 'livreur';
  sponsorName: string;
  sponsorPromoCode: string;
  city: string;
  isVerified: boolean;
}

// 1. LIVRAISON GROUPÉE (Smart Batch Routing)
export interface GroupedStop {
  id: string;
  orderId: string;
  stopType: 'pickup' | 'dropoff';
  locationName: string;
  address: string;
  clientName?: string;
  clientPhone?: string;
  status: 'en_attente' | 'en_cours' | 'complete';
  estimatedArrival: string;
  coordinates?: { lat: number; lng: number };
  notes?: string;
}

export interface GroupedDeliveryRoute {
  id: string;
  routeName: string; // e.g. "Tournée Groupée Almadies-Plateau"
  status: 'proposee' | 'en_cours' | 'complete';
  ordersCount: number;
  orderIds: string[];
  estimatedTotalDistanceKm: number;
  estimatedTotalDurationMin: number;
  carbonSavingsGrams: number;
  batchEarningsReward: number; // e.g. 4500 FCFA
  stops: GroupedStop[];
  driverId?: string;
  driverName?: string;
  createdAt: string;
}

// 2. ATTRIBUTION INTELLIGENTE DES LIVREURS (Smart Driver Dispatch)
export interface SmartDispatchCriteria {
  distanceScore: number; // 1. Distance du livreur jusqu'à l'entreprise
  pickupEtaScore: number; // 2. Temps estimé pour rejoindre l'entreprise
  dropoffEtaScore: number; // 3. Destination de la commande / itinéraire
  workloadScore: number; // 4. Missions déjà attribuées / charge
  vehicleSuitabilityScore: number; // 5. Véhicule adapté et disponible
  capacityScore: number; // 6. Capacité nécessaire (poids/volume)
  urgencyScore: number; // 7. Heure prévue de livraison / priorité
  trafficScore: number; // 8. Circulation et fluidité de trajet
  zoneScore: number; // 9. Zone de travail habituelle
  historicalPunctualityScore: number; // 10. Fiabilité professionnelle & note ⭐
}

export interface DriverDispatchOffer {
  id: string;
  orderId: string;
  orderNumber: string;
  driverId: string;
  driverName: string;
  driverPhone?: string;
  enterpriseName: string;
  enterpriseAddress: string;
  enterprisePhone?: string;
  deliveryDistrict: string;
  clientName: string;
  clientPhone?: string;
  packageWeightKg: number;
  packageVolumeM3?: number;
  packageCount?: number;
  assignedVehicleId?: string;
  assignedVehicleCode?: string;
  assignedVehicleType?: BflvVehicleType;
  assignedVehicleModel?: string;
  distanceKm: number;
  estimatedDurationMin: number;
  driverPayout: number;
  currency: string;
  matchScore: number; // 0 to 100%
  matchCriteria: SmartDispatchCriteria;
  status: 'en_attente' | 'acceptee' | 'refusee' | 'expiree';
  declineReason?: string;
  expiresAt: string;
  createdAt: string;
}

// 4. PORTEFEUILLE BFLV (Digital Wallet)
export interface WalletTransaction {
  id: string;
  type: 'rechargement' | 'paiement_commande' | 'remboursement' | 'bonus' | 'cashback';
  amount: number;
  date: string;
  status: 'complete' | 'en_attente' | 'echoue';
  reference: string;
  description: string;
  orderId?: string;
  paymentMethodUsed?: string;
}

export interface BflvWallet {
  userId: string;
  balance: number;
  currency: string;
  promotionalCredits: number;
  totalCashbackEarned: number;
  transactions: WalletTransaction[];
}

// 5. PROGRAMME DE FIDÉLITÉ BFLV (Loyalty Program)
export interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  costInPoints: number;
  rewardType: 'livraison_gratuite' | 'reduction_panier' | 'credit_portefeuille' | 'cadeau_partenaire';
  value: number;
  tierRequired: 'Bronze' | 'Argent' | 'Or' | 'Platine';
  icon: string;
  isAvailable: boolean;
}

export interface LoyaltyTransaction {
  id: string;
  type: 'gain' | 'utilisation' | 'bonus';
  points: number;
  reason: string;
  date: string;
}

export interface LoyaltyProfile {
  userId: string;
  points: number;
  lifetimePoints: number;
  tier: 'Bronze' | 'Argent' | 'Or' | 'Platine';
  history: LoyaltyTransaction[];
}

// 8. BFLV ANALYTICS DATA (Admin Centre)
export interface BflvAnalyticsData {
  period: 'jour' | 'semaine' | 'mois';
  totalPlatformRevenue: number;
  totalOrdersCount: number;
  avgDeliveryTimeMinutes: number;
  activeDriversCount: number;
  activeEnterprisesCount: number;
  topEnterprises: Array<{
    id: string;
    name: string;
    ordersCount: number;
    revenue: number;
  }>;
  peakHours: Array<{
    hour: string;
    volume: number;
  }>;
}

// 9. BFLV PLUS (VIP Subscription Program)
export interface BflvPlusSubscription {
  isFeatureEnabled: boolean; // Master toggle pour activer/déconnecter tout l'espace BFLV Plus
  isActive: boolean;
  plan: 'mensuel' | 'annuel';
  startDate?: string;
  renewalDate?: string;
  freeDeliveriesUsed: number;
  totalMoneySaved: number;
  monthlyPrice: number;
  annualPrice: number;
  cashbackMultiplier: number;
}

// 10. BFLV LOGISTICS NETWORK (B2B Scalable Vision)
export interface B2BLogisticsShipment {
  id: string;
  trackingNumber: string;
  senderEnterpriseName: string;
  recipientName: string;
  recipientAddress: string;
  originHub: string;
  destinationHub: string;
  status: 'enregistree' | 'en_transit_hub' | 'arrivee_hub_dest' | 'distribution_locale' | 'livree';
  weightKg: number;
  parcelsCount: number;
  shippingCost: number;
  currency: string;
  estimatedDeliveryDate: string;
  notes?: string;
  createdAt: string;
}

export interface LogisticsHub {
  id: string;
  name: string;
  city: string;
  country: string;
  status: 'Actif' | 'Forte Affluence' | 'Maintenance';
  capacityParcelsPerDay: number;
  activeFleetCount: number;
}

export type MessageType =
  | 'text'
  | 'voice'
  | 'image'
  | 'video'
  | 'document'
  | 'product_share'
  | 'price_offer'
  | 'price_counter'
  | 'price_accepted'
  | 'price_rejected';

export interface PriceOfferDetails {
  productId: string;
  productName: string;
  productImage: string;
  initialPrice: number;
  proposedPrice: number;
  quantity: number;
  currency: string;
  status: 'pending' | 'accepted' | 'rejected' | 'countered';
  counterPrice?: number;
  expiresAt?: string;
}

export interface BflvMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'client' | 'entreprise' | 'admin';
  text: string;
  timestamp: string;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  type: MessageType;
  mediaUrl?: string;
  voiceDurationSec?: number;
  productShare?: {
    productId: string;
    name: string;
    price: number;
    image: string;
    category: string;
    isAvailable: boolean;
  };
  priceOffer?: PriceOfferDetails;
}

export interface BflvConversation {
  id: string;
  clientId: string;
  clientName: string;
  clientAvatar: string;
  enterpriseId: string;
  enterpriseName: string;
  enterpriseLogo: string;
  lastMessageText: string;
  lastMessageTimestamp: string;
  unreadCountClient: number;
  unreadCountEnterprise: number;
  isArchivedClient: boolean;
  isArchivedEnterprise: boolean;
  category: 'general' | 'price_negotiation' | 'order';
  relatedOrderId?: string;
  createdAt: string;
}


