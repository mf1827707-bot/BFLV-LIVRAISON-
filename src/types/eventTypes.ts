// Types officiels pour le service BFLV Événementiel

export type EventCategory =
  | 'mariage'
  | 'anniversaire'
  | 'concert_spectacle'
  | 'conference_islamique'
  | 'conference_pro'
  | 'bapteme_ceremonie'
  | 'evenement_entreprise'
  | 'rassemblement_associatif'
  | 'autre';

export type EventProductCategory = 'nourriture' | 'decoration' | 'fournitures';

export type EventProductSubcategory =
  // Nourriture
  | 'repas_prepare'
  | 'buffet'
  | 'gateaux_patisserie'
  | 'plateau_restauration'
  | 'snacks'
  | 'menus_invites'
  | 'commande_alimentaire_gros'
  // Décoration
  | 'deco_mariage'
  | 'deco_anniversaire'
  | 'deco_scene'
  | 'deco_table'
  | 'fleurs_compositions'
  | 'ballons_structures'
  | 'tissus_accessoires'
  | 'deco_conference'
  // Fournitures événementielles
  | 'tables_chaises_location'
  | 'nappes_housses'
  | 'vaisselle_ustensiles'
  | 'materiel_presentation'
  | 'accessoires_ceremonie';

export type EventPricingType = 'achat' | 'location';

export interface EventProduct {
  id: string;
  name: string;
  description: string;
  category: EventProductCategory;
  subcategory: EventProductSubcategory;
  pricingType: EventPricingType; // 'achat' ou 'location'
  price: number; // Prix d'achat ou tarif journalier de location
  rentalDeposit?: number; // Caution obligatoire si location
  rentalDurationHours?: number; // ex: 24h, 48h, 72h
  minOrderQuantity: number;
  availableStock: number;
  guestCapacityEstimate?: number; // Nombre d'invités couverts par unité (ex: pack 50 pers)
  image: string;
  enterpriseId: string;
  enterpriseName: string;
  enterpriseCity: string;
  enterprisePhone: string;
  isAvailable: boolean;
  leadTimeHours: number; // Délai de préparation min (ex: 24h, 48h)
  requiresBflvVerification?: boolean; // Pour gros volumes / buffet
  dimensionsOrSpecs?: string; // ex: "Tables rondes Ø 180cm (8-10 pers)"
  isHalalCertified?: boolean;
}

export interface EventOrderItem {
  productId: string;
  name: string;
  category: EventProductCategory;
  subcategory: EventProductSubcategory;
  pricingType: EventPricingType;
  price: number;
  rentalDeposit?: number;
  quantity: number;
  enterpriseId: string;
  enterpriseName: string;
  image: string;
}

export interface EventDeliverySchedule {
  phaseId: string;
  phaseLabel: string; // e.g. "Installation Matériel & Mobilier (J-1)", "Buffet Chaud & Gâteau (Jour J)"
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  notes?: string;
}

export type EventQuotationStatus =
  | 'devis_soumis'
  | 'en_verification_bflv'
  | 'valide_pret_paiement'
  | 'en_preparation'
  | 'livraisons_en_cours'
  | 'termine'
  | 'annule';

export interface EventQuotation {
  id: string;
  quoteNumber: string; // e.g. "BFLV-EVT-2026-9481"
  clientId: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  eventType: EventCategory;
  eventTitle: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:mm
  eventAddress: string;
  eventCity: string;
  guestCount: number;
  items: EventOrderItem[];
  subtotal: number;
  rentalDepositTotal: number;
  bflvServiceFee: number; // Frais de service BFLV Événementiel transparents (5%)
  deliveryFee: number; // Frais logistique selon volume (camionnette / camion BFLV)
  total: number;
  plannedBudget?: number;
  specialInstructions?: string;
  status: EventQuotationStatus;
  multipleDeliveriesRequired?: boolean;
  deliverySchedules: EventDeliverySchedule[];
  verifiedByBflvTeam?: {
    agentName: string;
    verifiedAt: string;
    logisticsFleetAssigned: 'moto_express' | 'camionnette_bflv' | 'camion_bflv' | 'flotte_multi_vehicules';
    notes?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export type EventVendorSpecialty =
  | 'traiteur_reception'
  | 'patisserie_evenementielle'
  | 'decoration_fleuriste'
  | 'location_mobilier_vaisselle'
  | 'sonorisation_eclairage_scene'
  | 'organisation_complete';

export interface EventVendorRegistrationData {
  enterpriseName: string;
  managerName: string;
  phone: string;
  email?: string;
  registrationNumber?: string; // NINEA / Registre de Commerce
  specialty: EventVendorSpecialty;
  primaryPillar: EventProductCategory; // 'nourriture' | 'decoration' | 'fournitures'
  country: string;
  city: string;
  district: string;
  address: string;
  description: string;
  minLeadDays: number; // Délai de préparation min en jours (ex: 3 jours)
  cautionPolicyNotes?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  paymentMethods: string[];
}
