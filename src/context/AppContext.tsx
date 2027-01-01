import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Enterprise,
  Product,
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  NotificationItem,
  SecurityAlert,
  DriverProfile,
  SavedAddress,
  EnterpriseCategory,
  EnterpriseLicense,
  CountryItem,
  SecretWorkCodeContract,
  SponsorAffiliate,
  DriverHiringContract,
  SponsorQrUnlockData,
  UnlockedSponsorSession,
  DriverReview,
  DriverBadge,
  DeliverySettings,
  BflvWallet,
  WalletTransaction,
  LoyaltyProfile,
  LoyaltyReward,
  LoyaltyTransaction,
  BflvPlusSubscription,
  GroupedDeliveryRoute,
  GroupedStop,
  DriverDispatchOffer,
  SmartDispatchCriteria,
  BflvVehicle,
  BflvVehicleType,
  BflvVehicleStatus,
  BflvAnalyticsData,
  LogisticsHub,
  B2BLogisticsShipment,
  EnterpriseReview,
  OrderCreationOptions,
  PushNotificationPreferences,
  ActivePushToast,
  BflvTeamMessage,
  BflvConversation,
  BflvMessage,
  MessageType,
} from '../types';
import {
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
} from '../data/discussionInitialData';
import {
  EventCategory,
  EventProduct,
  EventQuotation,
  EventOrderItem,
  EventQuotationStatus,
} from '../types/eventTypes';
import {
  INITIAL_EVENT_PRODUCTS,
  INITIAL_EVENT_QUOTATIONS,
  INITIAL_EVENT_ENTERPRISES,
} from '../data/eventInitialData';
import {
  playPushNotificationSound,
  triggerDeviceVibration,
  sendBrowserPushNotification,
  requestBrowserNotificationPermission,
  BFLV_TEAM_MESSAGE_TEMPLATES,
} from '../utils/pushNotificationEngine';
import {
  INITIAL_USERS,
  INITIAL_ENTERPRISES,
  INITIAL_PRODUCTS,
  INITIAL_DRIVERS,
  INITIAL_ORDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SECURITY_ALERTS,
  INITIAL_SECRET_WORK_CODES,
  INITIAL_SPONSOR_AFFILIATES,
  INITIAL_DRIVER_HIRING_CONTRACTS,
  INITIAL_DRIVER_HIRING_PRICE_FCFA,
  INITIAL_DELIVERY_SETTINGS,
} from '../data/initialData';
import { INITIAL_BFLV_VEHICLES } from '../data/fleetData';
import {
  INITIAL_WALLET,
  INITIAL_LOYALTY_PROFILE,
  INITIAL_LOYALTY_REWARDS,
  INITIAL_BFLV_PLUS,
  INITIAL_GROUPED_ROUTES,
  INITIAL_DISPATCH_OFFERS,
  INITIAL_ANALYTICS_DATA,
  INITIAL_LOGISTICS_HUBS,
  INITIAL_B2B_SHIPMENTS,
} from '../data/advancedFeaturesData';
import {
  INITIAL_DRIVER_REVIEWS,
  INITIAL_DRIVER_BADGES,
  INITIAL_ENTERPRISE_REVIEWS,
} from '../data/reviewsData';
import { AFRICAN_COUNTRIES, EUROPEAN_COUNTRIES, ALL_COUNTRIES, getCountryByCode } from '../data/geoData';
import { generateEnterprisesAndProductsForLocation, generateDriversForLocation } from '../utils/geoEnterpriseGenerator';

export type AppScreen =
  | 'welcome'
  | 'register'
  | 'register_success'
  | 'registered_success'
  | 'login'
  | 'home'
  | 'enterprise_detail'
  | 'cart'
  | 'checkout_address'
  | 'checkout_confirm'
  | 'order_tracking'
  | 'driver_space'
  | 'driver_marketplace'
  | 'driver_recruitment_card'
  | 'enterprise_space'
  | 'enterprise_add_products'
  | 'enterprise_license_onboarding'
  | 'enterprise_license_view'
  | 'sponsor_hub'
  | 'admin_space'
  | 'profile'
  | 'wallet'
  | 'loyalty'
  | 'bflv_plus'
  | 'logistics_network'
  | 'ai_assistant'
  | 'bflv_discussion'
  | 'bflv_event';

interface AppContextType {
  // Navigation & View
  currentScreen: AppScreen;
  navigateTo: (screen: AppScreen) => void;
  selectedEnterpriseId: string | null;
  setSelectedEnterpriseId: (id: string | null) => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  activeLicenseToView: EnterpriseLicense | null;
  setActiveLicenseToView: (lic: EnterpriseLicense | null) => void;

  // Authentication & Users
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  loginAsRole: (role: UserRole) => void;
  registerUser: (
    userData: Partial<User> & {
      password?: string;
      enterpriseName?: string;
      enterpriseCategory?: EnterpriseCategory;
      driverPhoto?: string;
      vehicleType?: 'moto' | 'scooter' | 'velo' | 'voiture' | 'utilitaire';
      vehicleNumber?: string;
      drivingLicensePhoto?: string;
      drivingLicenseNumber?: string;
      experienceYears?: number;
    }
  ) => void;
  logout: () => void;
  allUsers: User[];

  // Geo / Country / Regions
  selectedCountryCode: string;
  setSelectedCountryCode: (code: string) => void;
  selectedCountry: CountryItem;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  africanCountries: CountryItem[];
  europeanCountries: CountryItem[];
  allCountries: CountryItem[];

  // Catalog & Enterprises
  enterprises: Enterprise[];
  products: Product[];
  selectedCategory: EnterpriseCategory;
  setSelectedCategory: (cat: EnterpriseCategory) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  addEmptyCages: (enterpriseId: string, count: number) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addEnterprise: (enterprise: Omit<Enterprise, 'id'> & { id?: string }) => void;
  updateEnterprise: (enterprise: Enterprise) => void;
  deleteEnterprise: (enterpriseId: string) => void;
  integrateEnterpriseWithAiLicense: (data: {
    enterpriseName: string;
    ownerName: string;
    email: string;
    phone: string;
    category: EnterpriseCategory;
    description: string;
    country: string;
    city: string;
    district: string;
    address: string;
    registrationNumber: string;
    hasOwnVehicles: boolean;
    fleetDetails?: string;
    hasOwnDrivers: boolean;
    driverCount?: number;
    logo?: string;
    coverImage?: string;
    payoutType: 'mobile_money' | 'sepa_iban' | 'paypal';
    payoutAccountNumber: string;
    payoutAccountName: string;
    initialProducts?: Array<{
      name: string;
      description: string;
      price: number;
      category: string;
      image?: string;
    }>;
  }) => EnterpriseLicense;

  // Cart & Promo
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartDeliveryFee: number;
  originalCartDeliveryFee: number;
  isCartFreeDelivery: boolean;
  freeDeliveryRemainingAmount: number;
  freeDeliveryProgressPercent: number;
  cartDiscount: number;
  cartTotal: number;
  appliedPromoCode: string | null;
  promoDiscountPercent: number;
  applyPromoCode: (code: string) => { success: boolean; message: string; discountPercent: number };
  removePromoCode: () => void;

  // Livraison Gratuite & Stratégie Commerciale
  deliverySettings: DeliverySettings;
  updateDeliverySettings: (newSettings: Partial<DeliverySettings>) => void;
  setEnterpriseFreeDeliveryThreshold: (enterpriseId: string, threshold: number | null) => void;
  setEnterpriseFreeDeliveryPolicy: (enterpriseId: string, enabled: boolean, threshold: number | null) => void;
  getEffectiveFreeDeliveryThreshold: (enterpriseId?: string) => number;
  isEnterpriseFreeDeliveryEnabled: (enterpriseId?: string) => boolean;
  isFreeDeliveryEligible: (subtotal: number, enterpriseId?: string) => boolean;
  calculateAverageOrderValue: (
    period: 'today' | '7days' | '30days' | 'month' | 'all' | 'custom',
    customRange?: { start: string; end: string },
    filterEnterpriseId?: string
  ) => { aov: number; totalOrders: number; totalRevenue: number; ordersList: Order[] };

  // Sponsor, Influenceurs & Codes d'Ouvrage Anti-Fraude
  secretWorkCodes: SecretWorkCodeContract[];
  sponsorAffiliates: SponsorAffiliate[];
  generateSecretWorkCode: (data: {
    authorizedTo: string;
    assignedRole: 'influenceur' | 'vendeur';
    discountRate?: number;
    commissionRate?: number;
  }) => SecretWorkCodeContract;
  claimInfluencerProfileWithSecretCode: (data: {
    name: string;
    channelName: string;
    socialLink: string;
    secretWorkCode: string;
    customPromoCode?: string;
  }) => { success: boolean; message: string; affiliate?: SponsorAffiliate };
  withdrawAffiliateEarnings: (
    affiliateId: string,
    amount: number,
    method: string,
    destination: string
  ) => { success: boolean; message: string };
  recordPromoCodeScan: (promoCode: string) => void;
  unlockedSponsorSession: UnlockedSponsorSession | null;
  unlockSponsorQrCode: (data: SponsorQrUnlockData) => {
    success: boolean;
    message: string;
    affiliate?: SponsorAffiliate;
  };
  lockSponsorQrCode: () => void;

  // Checkout, Options & Addresses
  selectedAddress: SavedAddress | null;
  setSelectedAddress: (addr: SavedAddress | null) => void;
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  checkoutOptions: OrderCreationOptions;
  setCheckoutOptions: React.Dispatch<React.SetStateAction<OrderCreationOptions>>;
  updateCheckoutOptions: (options: Partial<OrderCreationOptions>) => void;
  resetCheckoutOptions: () => void;

  // Orders & Tracking
  orders: Order[];
  createOrder: (paymentMethod: PaymentMethod, notes?: string, options?: OrderCreationOptions) => Order | null;
  addOrder: (order: Order) => void;
  advanceOrderStatus: (orderId: string, nextStatus?: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
  activeOrder: Order | null;

  // Drivers & Marketplace
  drivers: DriverProfile[];
  currentDriver: DriverProfile | null;
  acceptDeliveryMission: (orderId: string) => void;
  driverHiringContracts: DriverHiringContract[];
  getFilteredDrivers: (city?: string, countryCode?: string) => DriverProfile[];
  getFilteredEnterprises: (city?: string, countryCode?: string) => Enterprise[];
  getDriverHiringPrice: (countryCode?: string) => {
    amount: number;
    formatted: string;
    currency: string;
    currencySymbol: string;
  };
  hireDriver: (data: {
    driverId: string;
    employerName: string;
    employerPhone: string;
    employerEmail: string;
    employerType: 'entreprise' | 'particulier' | 'commerce' | 'concessionnaire';
    missionType: 'livraison_exclusive' | 'flotte_partagee' | 'convoyage_express' | 'quincaillerie_tech';
    secretWorkCode?: string;
    coverageZone?: string;
    specialNotes?: string;
  }) => { success: boolean; contract?: DriverHiringContract; message: string };
  generateAiDriverContractText: (
    driver: DriverProfile,
    employerData: {
      employerName: string;
      employerPhone: string;
      employerEmail: string;
      employerType: string;
      missionType: string;
      coverageZone: string;
      secretWorkCode?: string;
      specialNotes?: string;
    }
  ) => string;
  refineAiDriverContractWithPrompt: (
    contractId: string,
    userInstruction: string
  ) => Promise<string>;

  // Enterprise Driver Fleet Management
  toggleDriverAvailability: (driverId: string) => void;
  setDriverAvailability: (driverId: string, isAvailable: boolean) => void;
  assignDriverToEnterprise: (driverId: string, enterpriseId: string, enterpriseName?: string) => void;
  addDriverToEnterprise: (driverData: {
    name: string;
    phone: string;
    vehicleType: 'moto' | 'voiture' | 'velo' | 'utilitaire' | 'scooter';
    vehicleNumber?: string;
    enterpriseId: string;
    enterpriseName: string;
    avatar?: string;
    district?: string;
    city?: string;
  }) => DriverProfile;
  removeDriverFromEnterprise: (driverId: string) => void;

  // Notifications & Real-Time Push Alerts
  notifications: NotificationItem[];
  unreadNotifsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'> & { read?: boolean }) => void;
  pushPreferences: PushNotificationPreferences;
  updatePushPreferences: (prefs: Partial<PushNotificationPreferences>) => void;
  requestPushPermission: () => Promise<boolean>;
  activePushToast: ActivePushToast | null;
  dismissPushToast: () => void;
  triggerPushNotification: (params: {
    title: string;
    message: string;
    type?: 'order' | 'delivery' | 'promo' | 'system' | 'bflv_team';
    orderId?: string;
    senderName?: string;
    actionLabel?: string;
    actionScreen?: string;
    autoDismissMs?: number;
  }) => void;
  bflvTeamMessages: BflvTeamMessage[];
  sendBflvTeamMessage: (text: string, orderId?: string) => void;
  simulateBflvTeamIncomingMessage: (customText?: string) => void;
  isBflvTeamChatOpen: boolean;
  setIsBflvTeamChatOpen: (open: boolean) => void;

  // Driver Reviews, Evaluations & Badges
  driverReviews: DriverReview[];
  driverBadges: DriverBadge[];
  addDriverReview: (review: Omit<DriverReview, 'id' | 'createdAt'>) => void;
  moderateDriverReview: (reviewId: string, status: 'VALIDE' | 'EN_MODERATION' | 'REJETE') => void;
  deleteDriverReview: (reviewId: string) => void;
  getDriverReviews: (driverId: string) => DriverReview[];
  getDriverBadges: (driverId: string) => DriverBadge[];
  requestDriverPayoutWave: (
    driverId: string,
    amount: number,
    phone: string
  ) => { success: boolean; message: string; reference?: string };

  // Enterprise Reviews & Evaluations
  enterpriseReviews: EnterpriseReview[];
  addEnterpriseReview: (review: Omit<EnterpriseReview, 'id' | 'createdAt'>) => void;
  respondToEnterpriseReview: (reviewId: string, responseComment: string) => void;
  getEnterpriseReviews: (enterpriseId: string) => EnterpriseReview[];

  // Security & Admin
  securityAlerts: SecurityAlert[];
  driverServicePrice: number;
  setDriverServicePrice: (price: number) => void;
  toggleEnterpriseStatus: (enterpriseId: string) => void;
  updateEnterpriseStatus: (enterpriseId: string, isOpen: boolean) => void;
  toggleUserStatus: (userId: string) => void;
  resolveSecurityAlert: (alertId: string, action: string) => void;

  // 1. LIVRAISON GROUPÉE (Smart Batch Routing)
  groupedRoutes: GroupedDeliveryRoute[];
  createOrOptimizeGroupedRoute: (orderIds: string[]) => GroupedDeliveryRoute;
  acceptGroupedRoute: (routeId: string, driverId: string) => void;
  completeGroupedStop: (routeId: string, stopId: string) => void;

  // 2. ATTRIBUTION INTELLIGENTE DES LIVREURS & FLOTTE BFLV (Smart Dispatch & Fleet Engine)
  bflvVehicles: BflvVehicle[];
  addVehicle: (vehicle: Omit<BflvVehicle, 'id'>) => void;
  updateVehicle: (vehicle: BflvVehicle) => void;
  deleteVehicle: (vehicleId: string) => void;
  assignDriverToVehicle: (vehicleId: string, driverId: string | null) => void;
  updateVehicleStatus: (vehicleId: string, status: BflvVehicleStatus) => void;
  logVehicleMaintenance: (vehicleId: string, notes: string, nextDate: string) => void;

  dispatchOffers: DriverDispatchOffer[];
  activeDispatchProposal: DriverDispatchOffer | null;
  setActiveDispatchProposal: (offer: DriverDispatchOffer | null) => void;
  generateSmartDriverProposal: (orderId: string) => DriverDispatchOffer | null;
  triggerAutoDispatchForOrder: (orderId: string) => DriverDispatchOffer | null;
  manualDispatchOrder: (orderId: string, driverId: string, vehicleId?: string) => void;
  respondToDispatchOffer: (offerId: string, accept: boolean, declineReason?: string) => void;
  calculateSmartDriverScore: (
    driver: DriverProfile,
    order: Order,
    vehicle?: BflvVehicle
  ) => { score: number; criteria: SmartDispatchCriteria; suitableVehicle?: BflvVehicle };

  // 3. LIVRAISON MULTI-ENTREPRISES
  cartByEnterprise: Array<{
    enterpriseId: string;
    enterpriseName: string;
    enterpriseLogo: string;
    items: CartItem[];
    subtotal: number;
  }>;
  isMultiEnterpriseCart: boolean;
  updateVendorStatus: (
    orderId: string,
    enterpriseId: string,
    status: 'recue' | 'preparee' | 'recuperee' | 'livree'
  ) => void;

  // 4. PORTEFEUILLE BFLV (Digital Wallet)
  wallet: BflvWallet;
  topUpWallet: (amount: number, method: string) => boolean;
  payWithWallet: (amount: number, orderId?: string, description?: string) => boolean;
  refundToWallet: (amount: number, orderId: string, reason: string) => void;

  // 5. PROGRAMME DE FIDÉLITÉ (Loyalty Program)
  loyaltyProfile: LoyaltyProfile;
  loyaltyRewards: LoyaltyReward[];
  earnLoyaltyPoints: (points: number, reason: string) => void;
  redeemLoyaltyReward: (rewardId: string) => boolean;
  updateLoyaltyRewardRule: (reward: LoyaltyReward) => void;

  // 6 & 7. TABLEAU DE BORD PROFESSIONNEL ENTREPRISE & CARTE DES STATUTS
  enterpriseLiveStatuses: Record<string, 'ouvert' | 'delai_eleve' | 'ferme'>;
  updateProductStock: (productId: string, newStock: number) => void;
  toggleEnterpriseLiveStatus: (enterpriseId: string, status: 'ouvert' | 'delai_eleve' | 'ferme') => void;
  getEnterpriseLiveStatus: (enterpriseId: string) => 'ouvert' | 'delai_eleve' | 'ferme';

  // 8. BFLV ANALYTICS (Admin Centre)
  analyticsData: BflvAnalyticsData;
  refreshAnalyticsPeriod: (period: 'jour' | 'semaine' | 'mois') => void;

  // 9. BFLV PLUS (VIP Subscription Program)
  bflvPlusSubscription: BflvPlusSubscription;
  toggleBflvPlusSubscription: (plan?: 'mensuel' | 'annuel') => void;
  setBflvPlusFeatureEnabled: (enabled: boolean) => void;

  // 10. BFLV LOGISTICS NETWORK (B2B Scalable Network)
  logisticsHubs: LogisticsHub[];
  b2bShipments: B2BLogisticsShipment[];
  createB2BShipment: (
    shipment: Omit<B2BLogisticsShipment, 'id' | 'trackingNumber' | 'createdAt'>
  ) => B2BLogisticsShipment;
  advanceB2BShipmentStatus: (shipmentId: string) => void;

  // 11. BFLV ÉVÉNEMENTIEL (Mariages, Baptêmes, Conférences, Anniversaires, etc.)
  eventProducts: EventProduct[];
  eventQuotations: EventQuotation[];
  eventCartItems: EventOrderItem[];
  activeEventQuotation: EventQuotation | null;
  selectedEventCategory: EventCategory | null;
  setSelectedEventCategory: (category: EventCategory | null) => void;
  addEventProduct: (prod: Omit<EventProduct, 'id'>) => void;
  updateEventProduct: (prod: EventProduct) => void;
  deleteEventProduct: (prodId: string) => void;
  addEventCartItem: (product: EventProduct, quantity?: number) => void;
  removeEventCartItem: (productId: string) => void;
  updateEventCartQuantity: (productId: string, quantity: number) => void;
  clearEventCart: () => void;
  submitEventQuotation: (
    data: Omit<EventQuotation, 'id' | 'quoteNumber' | 'createdAt' | 'updatedAt' | 'status'>
  ) => EventQuotation;
  updateEventQuotationStatus: (
    quoteId: string,
    status: EventQuotationStatus,
    verificationNotes?: string,
    fleetAssigned?: 'moto_express' | 'camionnette_bflv' | 'camion_bflv' | 'flotte_multi_vehicules'
  ) => void;
  setActiveEventQuotationId: (id: string | null) => void;

  // BFLV Discussion
  conversations: BflvConversation[];
  messages: Record<string, BflvMessage[]>;
  startConversation: (clientId: string, enterpriseId: string, initialProduct?: Product) => string;
  sendMessage: (conversationId: string, text: string, type?: MessageType, metadata?: any) => void;
  sendPriceOffer: (conversationId: string, productId: string, productName: string, productImage: string, initialPrice: number, proposedPrice: number, quantity: number) => void;
  respondToPriceOffer: (conversationId: string, messageId: string, action: 'accept' | 'reject' | 'counter', counterPrice?: number) => void;
  markConversationAsRead: (conversationId: string, userRole: 'client' | 'entreprise') => void;
  archiveConversation: (conversationId: string, userRole: 'client' | 'entreprise', archive: boolean) => void;
  resetConversations: () => void;

  // Toast / System messages
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper for local storage
const loadStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    return defaultValue;
  }
};

const saveStorage = <T,>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // ignore
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation: Default to 'welcome' for first-time visitors to greet them with the BFLV Chick Mascot and onboarding steps
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(() =>
    loadStorage<AppScreen>('bflv_screen', 'welcome')
  );
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<string | null>(() =>
    loadStorage<string | null>('bflv_sel_ent', null)
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() =>
    loadStorage<string | null>('bflv_sel_ord', 'ord_demo_1')
  );
  const [activeLicenseToView, setActiveLicenseToView] = useState<EnterpriseLicense | null>(null);

  // Users & Auth
  const [allUsers, setAllUsers] = useState<User[]>(() =>
    loadStorage<User[]>('bflv_all_users', INITIAL_USERS)
  );
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    loadStorage<User | null>('bflv_user', INITIAL_USERS[0])
  );

  // Geo
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(() =>
    loadStorage<string>('bflv_country_code', 'SN')
  );
  const selectedCountry = getCountryByCode(selectedCountryCode) || AFRICAN_COUNTRIES[0];
  const [selectedCity, setSelectedCity] = useState<string>(() => {
    const raw = loadStorage<string>('bflv_city', 'Dakar (Capitale / Plateau / Almadies / Mermoz)');
    if (!raw || raw.includes('undefined') || raw.includes('null') || raw.trim() === '') {
      return 'Dakar (Capitale / Plateau / Almadies / Mermoz)';
    }
    return raw;
  });

  // Catalog - Merge INITIAL_ENTERPRISES, INITIAL_EVENT_ENTERPRISES and INITIAL_PRODUCTS to always reflect new catalog items
  const [enterprises, setEnterprises] = useState<Enterprise[]>(() => {
    const stored = loadStorage<Enterprise[]>('bflv_enterprises_v4', []);
    const map = new Map<string, Enterprise>();
    INITIAL_ENTERPRISES.forEach((e) => map.set(e.id, e));
    INITIAL_EVENT_ENTERPRISES.forEach((e) => map.set(e.id, e));
    stored.forEach((e) => {
      if (!map.has(e.id)) map.set(e.id, e);
    });
    return Array.from(map.values());
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const stored = loadStorage<Product[]>('bflv_products_v4', []);
    const map = new Map<string, Product>();
    INITIAL_PRODUCTS.forEach((p) => map.set(p.id, p));
    stored.forEach((p) => {
      if (!map.has(p.id)) map.set(p.id, p);
    });
    return Array.from(map.values());
  });
  const [selectedCategory, setSelectedCategory] = useState<EnterpriseCategory>('toutes');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStorage<CartItem[]>('bflv_cart', [
      {
        product: INITIAL_PRODUCTS[0],
        quantity: 2,
        enterpriseId: 'ent_touba',
        enterpriseName: 'Boulangerie Touba',
      },
      {
        product: INITIAL_PRODUCTS[1],
        quantity: 1,
        enterpriseId: 'ent_touba',
        enterpriseName: 'Boulangerie Touba',
      },
    ])
  );

  // Addresses
  const [selectedAddress, setSelectedAddress] = useState<SavedAddress | null>(() =>
    loadStorage<SavedAddress | null>('bflv_address', INITIAL_USERS[0].savedAddresses[0] || null)
  );

  // Checkout Options (Commander pour quelqu'un d'autre & Livraison Programmée)
  const [checkoutOptions, setCheckoutOptions] = useState<OrderCreationOptions>({
    isGiftOrForOther: false,
    recipientInfo: undefined,
    isScheduled: false,
    scheduledTiming: undefined,
  });

  const updateCheckoutOptions = (options: Partial<OrderCreationOptions>) => {
    setCheckoutOptions((prev) => ({
      ...prev,
      ...options,
    }));
  };

  const resetCheckoutOptions = () => {
    setCheckoutOptions({
      isGiftOrForOther: false,
      recipientInfo: undefined,
      isScheduled: false,
      scheduledTiming: undefined,
    });
  };

  // Orders
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStorage<Order[]>('bflv_orders', INITIAL_ORDERS)
  );

  // Drivers
  const [drivers, setDrivers] = useState<DriverProfile[]>(() => {
    const stored = loadStorage<DriverProfile[]>('bflv_drivers_v5', []);
    const map = new Map<string, DriverProfile>();
    INITIAL_DRIVERS.forEach((d) => map.set(d.id, d));
    stored.forEach((d) => {
      if (!map.has(d.id)) map.set(d.id, d);
    });
    return Array.from(map.values());
  });

  // Driver Hiring Contracts & Marketplace
  const [driverHiringContracts, setDriverHiringContracts] = useState<DriverHiringContract[]>(() => {
    const stored = loadStorage<DriverHiringContract[]>('bflv_driver_contracts_v5', []);
    const map = new Map<string, DriverHiringContract>();
    INITIAL_DRIVER_HIRING_CONTRACTS.forEach((c) => map.set(c.id, c));
    stored.forEach((c) => {
      if (!map.has(c.id)) map.set(c.id, c);
    });
    return Array.from(map.values());
  });

  // Notifications & Alerts
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStorage<NotificationItem[]>('bflv_notifs', INITIAL_NOTIFICATIONS)
  );
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>(() =>
    loadStorage<SecurityAlert[]>('bflv_alerts', INITIAL_SECURITY_ALERTS)
  );

  // Push Notifications & Real-Time Alerts State
  const [pushPreferences, setPushPreferences] = useState<PushNotificationPreferences>(() =>
    loadStorage<PushNotificationPreferences>('bflv_push_prefs_v1', {
      browserPushEnabled: true,
      soundEnabled: true,
      deliveryStatusAlerts: true,
      bflvTeamMessages: true,
      vibrationEnabled: true,
    })
  );
  const [activePushToast, setActivePushToast] = useState<ActivePushToast | null>(null);
  const [isBflvTeamChatOpen, setIsBflvTeamChatOpen] = useState<boolean>(false);
  const [bflvTeamMessages, setBflvTeamMessages] = useState<BflvTeamMessage[]>(() =>
    loadStorage<BflvTeamMessage[]>('bflv_team_msgs_v1', [
      {
        id: 'msg_welcome_1',
        sender: 'bflv_team',
        senderName: 'Équipe Logistique BFLV',
        avatar: '🛵',
        text: 'Bienvenue sur le canal d’assistance et de suivi direct BFLV ! Les notifications push en temps réel sont activées.',
        timestamp: '10:00',
      },
      {
        id: 'msg_welcome_2',
        sender: 'bflv_team',
        senderName: 'Assistance BFLV Conciergerie',
        avatar: '🎧',
        text: 'Chaque évolution de statut de votre livraison ou message de notre équipe vous alertera instantanément par notification sonore et visuelle.',
        timestamp: '10:02',
      },
    ])
  );
  const [driverServicePrice, setDriverServicePrice] = useState<number>(INITIAL_DRIVER_HIRING_PRICE_FCFA);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sponsor & Anti-Fraud Secret Work Codes
  const [secretWorkCodes, setSecretWorkCodes] = useState<SecretWorkCodeContract[]>(() => {
    const stored = loadStorage<SecretWorkCodeContract[]>('bflv_work_codes_v4', []);
    const map = new Map<string, SecretWorkCodeContract>();
    INITIAL_SECRET_WORK_CODES.forEach((c) => map.set(c.id, c));
    stored.forEach((c) => {
      if (!map.has(c.id)) map.set(c.id, c);
    });
    return Array.from(map.values());
  });

  const [sponsorAffiliates, setSponsorAffiliates] = useState<SponsorAffiliate[]>(() => {
    const stored = loadStorage<SponsorAffiliate[]>('bflv_affiliates_v4', []);
    const map = new Map<string, SponsorAffiliate>();
    INITIAL_SPONSOR_AFFILIATES.forEach((a) => map.set(a.id, a));
    stored.forEach((a) => {
      if (!map.has(a.id)) map.set(a.id, a);
    });
    return Array.from(map.values());
  });

  // Driver Reviews & Evaluations
  const [driverReviews, setDriverReviews] = useState<DriverReview[]>(() => {
    const stored = loadStorage<DriverReview[]>('bflv_driver_reviews_v1', []);
    const map = new Map<string, DriverReview>();
    INITIAL_DRIVER_REVIEWS.forEach((r) => map.set(r.id, r));
    stored.forEach((r) => {
      if (!map.has(r.id)) map.set(r.id, r);
    });
    return Array.from(map.values());
  });

  // Enterprise Reviews & Evaluations
  const [enterpriseReviews, setEnterpriseReviews] = useState<EnterpriseReview[]>(() => {
    const stored = loadStorage<EnterpriseReview[]>('bflv_enterprise_reviews_v1', []);
    const map = new Map<string, EnterpriseReview>();
    INITIAL_ENTERPRISE_REVIEWS.forEach((r) => map.set(r.id, r));
    stored.forEach((r) => {
      if (!map.has(r.id)) map.set(r.id, r);
    });
    return Array.from(map.values());
  });

  // Driver Badges
  const [driverBadges, setDriverBadges] = useState<DriverBadge[]>(() => {
    const stored = loadStorage<DriverBadge[]>('bflv_driver_badges_v1', []);
    const map = new Map<string, DriverBadge>();
    INITIAL_DRIVER_BADGES.forEach((b) => map.set(b.id, b));
    stored.forEach((b) => {
      if (!map.has(b.id)) map.set(b.id, b);
    });
    return Array.from(map.values());
  });

  // Applied Promo Code
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(() =>
    loadStorage<string | null>('bflv_applied_promo', null)
  );
  const [promoDiscountPercent, setPromoDiscountPercent] = useState<number>(() =>
    loadStorage<number>('bflv_promo_discount', 0)
  );

  // Delivery Settings & Free Delivery Threshold
  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings>(() =>
    loadStorage<DeliverySettings>('bflv_delivery_settings_v2', INITIAL_DELIVERY_SETTINGS)
  );

  // 1. Digital Wallet State
  const [wallet, setWallet] = useState<BflvWallet>(() =>
    loadStorage<BflvWallet>('bflv_wallet_v2', INITIAL_WALLET)
  );

  // 2. Loyalty Profile & Rewards State
  const [loyaltyProfile, setLoyaltyProfile] = useState<LoyaltyProfile>(() =>
    loadStorage<LoyaltyProfile>('bflv_loyalty_v2', INITIAL_LOYALTY_PROFILE)
  );
  const [loyaltyRewards, setLoyaltyRewards] = useState<LoyaltyReward[]>(() =>
    loadStorage<LoyaltyReward[]>('bflv_rewards_v2', INITIAL_LOYALTY_REWARDS)
  );

  // 3. BFLV Plus Subscription
  const [bflvPlusSubscription, setBflvPlusSubscription] = useState<BflvPlusSubscription>(() =>
    loadStorage<BflvPlusSubscription>('bflv_plus_v2', INITIAL_BFLV_PLUS)
  );

  // 4. Grouped Routes
  const [groupedRoutes, setGroupedRoutes] = useState<GroupedDeliveryRoute[]>(() =>
    loadStorage<GroupedDeliveryRoute[]>('bflv_grouped_routes_v2', INITIAL_GROUPED_ROUTES)
  );

  // 5. Smart Driver Dispatch Offers & BFLV Fleet Vehicles
  const [bflvVehicles, setBflvVehicles] = useState<BflvVehicle[]>(() => {
    const stored = loadStorage<BflvVehicle[]>('bflv_fleet_vehicles_v2', []);
    const map = new Map<string, BflvVehicle>();
    INITIAL_BFLV_VEHICLES.forEach((v) => map.set(v.id, v));
    stored.forEach((v) => {
      if (!map.has(v.id)) map.set(v.id, v);
    });
    return Array.from(map.values());
  });

  const [dispatchOffers, setDispatchOffers] = useState<DriverDispatchOffer[]>(() =>
    loadStorage<DriverDispatchOffer[]>('bflv_dispatch_offers_v2', INITIAL_DISPATCH_OFFERS)
  );
  const [activeDispatchProposal, setActiveDispatchProposal] = useState<DriverDispatchOffer | null>(null);

  // 6. Enterprise Live Statuses (Ouvert / Délai élevé / Fermé)
  const [enterpriseLiveStatuses, setEnterpriseLiveStatuses] = useState<Record<string, 'ouvert' | 'delai_eleve' | 'ferme'>>(() => {
    const initial: Record<string, 'ouvert' | 'delai_eleve' | 'ferme'> = {};
    INITIAL_ENTERPRISES.forEach((e) => {
      initial[e.id] = e.liveStatus || (e.isOpen ? 'ouvert' : 'ferme');
    });
    return loadStorage('bflv_ent_live_status_v2', initial);
  });

  // 7. BFLV Analytics Summary
  const [analyticsData, setAnalyticsData] = useState<BflvAnalyticsData>(() =>
    loadStorage<BflvAnalyticsData>('bflv_analytics_v2', INITIAL_ANALYTICS_DATA)
  );

  // 8. B2B Logistics Network & Hubs
  const [logisticsHubs, setLogisticsHubs] = useState<LogisticsHub[]>(() =>
    loadStorage<LogisticsHub[]>('bflv_logistics_hubs_v2', INITIAL_LOGISTICS_HUBS)
  );
  const [b2bShipments, setB2BShipments] = useState<B2BLogisticsShipment[]>(() =>
    loadStorage<B2BLogisticsShipment[]>('bflv_b2b_shipments_v2', INITIAL_B2B_SHIPMENTS)
  );

  // 9. BFLV Événementiel States
  const [eventProducts, setEventProducts] = useState<EventProduct[]>(() => {
    const stored = loadStorage<EventProduct[]>('bflv_event_products_v1', []);
    const map = new Map<string, EventProduct>();
    INITIAL_EVENT_PRODUCTS.forEach((p) => map.set(p.id, p));
    stored.forEach((p) => {
      if (!map.has(p.id)) map.set(p.id, p);
    });
    return Array.from(map.values());
  });

  const [eventQuotations, setEventQuotations] = useState<EventQuotation[]>(() => {
    const stored = loadStorage<EventQuotation[]>('bflv_event_quotations_v1', []);
    const map = new Map<string, EventQuotation>();
    INITIAL_EVENT_QUOTATIONS.forEach((q) => map.set(q.id, q));
    stored.forEach((q) => {
      if (!map.has(q.id)) map.set(q.id, q);
    });
    return Array.from(map.values());
  });

  const [eventCartItems, setEventCartItems] = useState<EventOrderItem[]>(() =>
    loadStorage<EventOrderItem[]>('bflv_event_cart_v1', [])
  );
  const [activeEventQuotationId, setActiveEventQuotationId] = useState<string | null>(null);
  const [selectedEventCategory, setSelectedEventCategory] = useState<EventCategory | null>(null);

  const activeEventQuotation = eventQuotations.find((q) => q.id === activeEventQuotationId) || null;

  useEffect(() => {
    saveStorage('bflv_event_products_v1', eventProducts);
  }, [eventProducts]);

  useEffect(() => {
    saveStorage('bflv_event_quotations_v1', eventQuotations);
  }, [eventQuotations]);

  useEffect(() => {
    saveStorage('bflv_event_cart_v1', eventCartItems);
  }, [eventCartItems]);

  // BFLV Discussion State
  const [conversations, setConversations] = useState<BflvConversation[]>(() => {
    const stored = loadStorage<BflvConversation[]>('bflv_conversations_v1', []);
    const map = new Map<string, BflvConversation>();
    INITIAL_CONVERSATIONS.forEach((c) => map.set(c.id, c));
    stored.forEach((c) => {
      if (!map.has(c.id)) map.set(c.id, c);
    });
    return Array.from(map.values());
  });

  const [messages, setMessages] = useState<Record<string, BflvMessage[]>>(() => {
    const stored = loadStorage<Record<string, BflvMessage[]>>('bflv_messages_v1', {});
    return { ...INITIAL_MESSAGES, ...stored };
  });

  useEffect(() => {
    saveStorage('bflv_conversations_v1', conversations);
  }, [conversations]);

  useEffect(() => {
    saveStorage('bflv_messages_v1', messages);
  }, [messages]);

  const startConversation = (clientId: string, enterpriseId: string, initialProduct?: Product) => {
    const existing = conversations.find(
      (c) => c.clientId === clientId && c.enterpriseId === enterpriseId
    );
    if (existing) {
      return existing.id;
    }

    const ent = enterprises.find((e) => e.id === enterpriseId);
    const newConvId = `conv_${Date.now()}`;
    const newConv: BflvConversation = {
      id: newConvId,
      clientId,
      clientName: currentUser?.name || 'Amadou Fall',
      clientAvatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      enterpriseId,
      enterpriseName: ent?.name || 'Boutique Partenaire',
      enterpriseLogo: ent?.logo || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&auto=format&fit=crop&q=80',
      lastMessageText: initialProduct ? `Intéressé par : ${initialProduct.name}` : 'Nouvelle conversation démarrée',
      lastMessageTimestamp: 'À l’instant',
      unreadCountClient: 0,
      unreadCountEnterprise: 1,
      isArchivedClient: false,
      isArchivedEnterprise: false,
      category: initialProduct ? 'price_negotiation' : 'general',
      createdAt: new Date().toISOString(),
    };

    setConversations((prev) => [newConv, ...prev]);
    setMessages((prev) => ({
      ...prev,
      [newConvId]: [
        {
          id: `msg_${Date.now()}`,
          conversationId: newConvId,
          senderId: clientId,
          senderName: currentUser?.name || 'Client',
          senderRole: 'client',
          text: initialProduct
            ? `Bonjour, je souhaite poser une question ou négocier le tarif pour le produit : ${initialProduct.name}`
            : 'Bonjour, je souhaite en savoir plus sur vos produits et services.',
          timestamp: 'À l’instant',
          status: 'sent',
          type: initialProduct ? 'product_share' : 'text',
          productShare: initialProduct
            ? {
                productId: initialProduct.id,
                name: initialProduct.name,
                price: initialProduct.price,
                image: initialProduct.image,
                category: initialProduct.category,
                isAvailable: initialProduct.isAvailable,
              }
            : undefined,
        },
      ],
    }));

    return newConvId;
  };

  const resetConversations = () => {
    setConversations(INITIAL_CONVERSATIONS);
    setMessages(INITIAL_MESSAGES);
    saveStorage('bflv_conversations_v1', INITIAL_CONVERSATIONS);
    saveStorage('bflv_messages_v1', INITIAL_MESSAGES);
  };

  const sendMessage = (
    conversationId: string,
    text: string,
    type: MessageType = 'text',
    metadata?: any
  ) => {
    const isVendor = currentUser?.role === 'entreprise';
    const senderRole = isVendor ? 'entreprise' : 'client';
    const senderName = currentUser?.name || (isVendor ? 'Vendeur' : 'Client');
    const senderId = currentUser?.id || 'usr_current';

    const newMsg: BflvMessage = {
      id: `msg_${Date.now()}`,
      conversationId,
      senderId,
      senderName,
      senderRole,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
      type,
      ...metadata,
    };

    setMessages((prev) => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), newMsg],
    }));

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            lastMessageText: text,
            lastMessageTimestamp: 'À l’instant',
            unreadCountClient: senderRole === 'entreprise' ? c.unreadCountClient + 1 : c.unreadCountClient,
            unreadCountEnterprise: senderRole === 'client' ? c.unreadCountEnterprise + 1 : c.unreadCountEnterprise,
          };
        }
        return c;
      })
    );
  };

  const sendPriceOffer = (
    conversationId: string,
    productId: string,
    productName: string,
    productImage: string,
    initialPrice: number,
    proposedPrice: number,
    quantity: number
  ) => {
    const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';
    const offerText = `Proposition de prix : ${proposedPrice.toLocaleString()} ${currencySymbol} pour x${quantity} ${productName}`;

    sendMessage(conversationId, offerText, 'price_offer', {
      priceOffer: {
        productId,
        productName,
        productImage,
        initialPrice,
        proposedPrice,
        quantity,
        currency: currencySymbol,
        status: 'pending',
      },
    });
  };

  const respondToPriceOffer = (
    conversationId: string,
    messageId: string,
    action: 'accept' | 'reject' | 'counter',
    counterPrice?: number
  ) => {
    setMessages((prev) => {
      const list = prev[conversationId] || [];
      const updated = list.map((m) => {
        if (m.id === messageId && m.priceOffer) {
          const newStatus = action === 'accept' ? 'accepted' : 'rejected';
          return {
            ...m,
            priceOffer: {
              ...m.priceOffer,
              status: newStatus as any,
              counterPrice: counterPrice || m.priceOffer.counterPrice,
            },
          };
        }
        return m;
      });
      return { ...prev, [conversationId]: updated };
    });

    const actionText =
      action === 'accept'
        ? '✅ Le vendeur a accepté votre proposition de prix !'
        : '❌ Proposition de prix refusée.';
    sendMessage(conversationId, actionText, 'text');
  };

  const markConversationAsRead = (conversationId: string, userRole: 'client' | 'entreprise') => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            unreadCountClient: userRole === 'client' ? 0 : c.unreadCountClient,
            unreadCountEnterprise: userRole === 'entreprise' ? 0 : c.unreadCountEnterprise,
          };
        }
        return c;
      })
    );
  };

  const archiveConversation = (
    conversationId: string,
    userRole: 'client' | 'entreprise',
    archive: boolean
  ) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            isArchivedClient: userRole === 'client' ? archive : c.isArchivedClient,
            isArchivedEnterprise: userRole === 'entreprise' ? archive : c.isArchivedEnterprise,
          };
        }
        return c;
      })
    );
  };

  // Persistent storage synchronizations
  useEffect(() => {
    saveStorage('bflv_wallet_v2', wallet);
  }, [wallet]);

  useEffect(() => {
    saveStorage('bflv_loyalty_v2', loyaltyProfile);
  }, [loyaltyProfile]);

  useEffect(() => {
    saveStorage('bflv_rewards_v2', loyaltyRewards);
  }, [loyaltyRewards]);

  useEffect(() => {
    saveStorage('bflv_plus_v2', bflvPlusSubscription);
  }, [bflvPlusSubscription]);

  useEffect(() => {
    saveStorage('bflv_grouped_routes_v2', groupedRoutes);
  }, [groupedRoutes]);

  useEffect(() => {
    saveStorage('bflv_dispatch_offers_v2', dispatchOffers);
  }, [dispatchOffers]);

  useEffect(() => {
    saveStorage('bflv_fleet_vehicles_v2', bflvVehicles);
  }, [bflvVehicles]);

  useEffect(() => {
    saveStorage('bflv_ent_live_status_v2', enterpriseLiveStatuses);
  }, [enterpriseLiveStatuses]);

  useEffect(() => {
    saveStorage('bflv_analytics_v2', analyticsData);
  }, [analyticsData]);

  useEffect(() => {
    saveStorage('bflv_logistics_hubs_v2', logisticsHubs);
  }, [logisticsHubs]);

  useEffect(() => {
    saveStorage('bflv_b2b_shipments_v2', b2bShipments);
  }, [b2bShipments]);

  // Persistent storage synchronizations
  useEffect(() => {
    saveStorage('bflv_drivers_v5', drivers);
  }, [drivers]);

  useEffect(() => {
    saveStorage('bflv_driver_contracts_v5', driverHiringContracts);
  }, [driverHiringContracts]);

  useEffect(() => {
    saveStorage('bflv_driver_reviews_v1', driverReviews);
  }, [driverReviews]);

  useEffect(() => {
    saveStorage('bflv_enterprise_reviews_v1', enterpriseReviews);
  }, [enterpriseReviews]);

  useEffect(() => {
    saveStorage('bflv_driver_badges_v1', driverBadges);
  }, [driverBadges]);

  // Persistent storage synchronizations
  useEffect(() => {
    saveStorage('bflv_work_codes_v4', secretWorkCodes);
  }, [secretWorkCodes]);

  useEffect(() => {
    saveStorage('bflv_affiliates_v4', sponsorAffiliates);
  }, [sponsorAffiliates]);

  useEffect(() => {
    saveStorage('bflv_applied_promo', appliedPromoCode);
  }, [appliedPromoCode]);

  useEffect(() => {
    saveStorage('bflv_promo_discount', promoDiscountPercent);
  }, [promoDiscountPercent]);

  useEffect(() => {
    saveStorage('bflv_delivery_settings_v2', deliverySettings);
  }, [deliverySettings]);
  useEffect(() => {
    saveStorage('bflv_screen', currentScreen);
  }, [currentScreen]);

  useEffect(() => {
    saveStorage('bflv_user', currentUser);
  }, [currentUser]);

  useEffect(() => {
    saveStorage('bflv_all_users', allUsers);
  }, [allUsers]);

  useEffect(() => {
    saveStorage('bflv_enterprises_v4', enterprises);
  }, [enterprises]);

  useEffect(() => {
    saveStorage('bflv_products_v4', products);
  }, [products]);

  useEffect(() => {
    saveStorage('bflv_cart', cart);
  }, [cart]);

  useEffect(() => {
    saveStorage('bflv_orders', orders);
  }, [orders]);

  useEffect(() => {
    saveStorage('bflv_address', selectedAddress);
  }, [selectedAddress]);

  useEffect(() => {
    saveStorage('bflv_notifs', notifications);
  }, [notifications]);

  useEffect(() => {
    saveStorage('bflv_push_prefs_v1', pushPreferences);
  }, [pushPreferences]);

  useEffect(() => {
    saveStorage('bflv_team_msgs_v1', bflvTeamMessages);
  }, [bflvTeamMessages]);

  useEffect(() => {
    saveStorage('bflv_alerts', securityAlerts);
  }, [securityAlerts]);

  useEffect(() => {
    saveStorage('bflv_country_code', selectedCountryCode);
  }, [selectedCountryCode]);

  useEffect(() => {
    saveStorage('bflv_city', selectedCity);
  }, [selectedCity]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3500);
  };

  const navigateTo = (screen: AppScreen) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentScreen(screen);
  };

  // Switch role helper for quick testing
  const loginAsRole = (role: UserRole) => {
    let found = allUsers.find((u) => u.role === role);
    if (!found) {
      const initial = INITIAL_USERS.find((u) => u.role === role);
      if (initial) {
        found = initial;
        setAllUsers((prev) => [...prev, initial]);
      }
    }
    if (found) {
      setCurrentUser(found);
      if (found.savedAddresses && found.savedAddresses.length > 0) {
        setSelectedAddress(found.savedAddresses[0]);
      }
      if (role === 'client') navigateTo('home');
      else if (role === 'entreprise') navigateTo('enterprise_space');
      else if (role === 'livreur') navigateTo('driver_space');
      else if (role === 'admin') navigateTo('admin_space');
      showToast(`Connecté en tant que ${found.name} (${role.toUpperCase()})`);
    } else {
      if (role === 'client') navigateTo('home');
      else if (role === 'entreprise') navigateTo('enterprise_space');
      else if (role === 'livreur') navigateTo('driver_space');
      else if (role === 'admin') navigateTo('admin_space');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    navigateTo('welcome');
    showToast('Déconnexion réussie');
  };

  const registerUser = (
    userData: Partial<User> & {
      password?: string;
      enterpriseName?: string;
      enterpriseCategory?: EnterpriseCategory;
      driverPhoto?: string;
      vehicleType?: 'moto' | 'scooter' | 'velo' | 'voiture' | 'utilitaire';
      vehicleNumber?: string;
      drivingLicensePhoto?: string;
      drivingLicenseNumber?: string;
      experienceYears?: number;
    }
  ) => {
    const newId = `usr_${Date.now()}`;
    const isEntrepriseRole = userData.role === 'entreprise';
    const isLivreurRole = userData.role === 'livreur';
    const newEntId = isEntrepriseRole ? `ent_${Date.now()}` : undefined;
    const newDriverId = isLivreurRole ? `drv_${Date.now()}` : undefined;

    const userAvatar =
      userData.driverPhoto ||
      userData.avatar ||
      (isLivreurRole
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');

    const newUser: User = {
      id: newId,
      name: userData.name || (isLivreurRole ? 'Livreur Pro BFLV' : 'Nouvel Utilisateur'),
      email: userData.email || 'user@bflv.com',
      phone: userData.phone || '+221 77 000 00 00',
      country: userData.country || selectedCountry.name,
      city: userData.city || selectedCity,
      district: userData.district || 'Centre',
      address: userData.address || '',
      role: userData.role || 'client',
      enterpriseId: newEntId,
      driverId: newDriverId,
      avatar: userAvatar,
      isVerified: true,
      createdAt: new Date().toISOString(),
      savedAddresses: userData.address
        ? [
            {
              id: `addr_${Date.now()}`,
              label: 'Principale',
              recipientName: userData.name || '',
              phone: userData.phone || '',
              country: userData.country || selectedCountry.name,
              city: userData.city || selectedCity,
              district: userData.district || '',
              street: userData.address || '',
              isDefault: true,
            },
          ]
        : [],
    };

    // If role is livreur, automatically instantiate the genuine DriverProfile entity
    if (isLivreurRole && newDriverId) {
      const newDriverProfile: DriverProfile = {
        id: newDriverId,
        userId: newId,
        name: userData.name || 'Livreur Partenaire',
        phone: userData.phone || '+221 77 000 00 00',
        country: userData.country || selectedCountry.name,
        countryCode: selectedCountry.code,
        city: userData.city || selectedCity,
        district: userData.district || userData.address || 'Plateau / Almadies',
        vehicleType: userData.vehicleType || 'moto',
        vehicleNumber: userData.vehicleNumber || `DK-${Math.floor(1000 + Math.random() * 8999)}-AF`,
        isVerified: true,
        isAvailable: true,
        rating: 5.0,
        totalDeliveries: 0,
        earningsToday: 0,
        earningsThisWeek: 0,
        earningsTotal: 0,
        withdrawableBalance: 0,
        payoutPhoneWave: userData.phone || '+221 77 000 00 00',
        punctualityRate: 100,
        avgDeliveryMinutes: 18,
        avatar: userAvatar,
        idCardVerified: true,
        drivingLicenseVerified: true,
        criminalRecordChecked: true,
        experienceYears: userData.experienceYears || 2,
        badgeNumber: `BFLV-DRV-${selectedCountry.code}-${Math.floor(1000 + Math.random() * 9000)}`,
        badges: [
          {
            id: 'excellent_livreur',
            title: 'Livreur Agréé IA',
            description: 'Identité et permis de conduire validés par l\'IA BFLV',
            icon: '🛡️',
            criteria: 'Inscription vérifiée par l\'IA BFLV',
            isUnlocked: true,
            unlockedAt: new Date().toISOString(),
            levelColor: 'emerald',
          },
        ],
      };

      setDrivers((prev) => [newDriverProfile, ...prev]);
    }

    // If role is entreprise, automatically instantiate the enterprise entity and its initial inventory
    if (isEntrepriseRole && newEntId) {
      const entName = userData.enterpriseName || `${userData.name || 'Entreprise'} Commerce`;
      const entCategory: EnterpriseCategory = (userData.enterpriseCategory as EnterpriseCategory) || 'marche';
      
      const newEnterprise: Enterprise = {
        id: newEntId,
        ownerId: newId,
        name: entName,
        logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80',
        coverImage: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1200&auto=format&fit=crop&q=80',
        category: entCategory,
        categoryLabel: entCategory === 'marche' ? 'Alimentation & Frais' : entCategory,
        description: `Boutique officielle de ${entName}. Vente d'articles authentiques et livraisons express sécurisées via BFLV.`,
        country: userData.country || selectedCountry.name,
        city: userData.city || selectedCity,
        district: userData.district || 'Centre-ville',
        address: userData.address || 'Avenue Principale',
        phone: userData.phone || '+221 77 000 00 00',
        email: userData.email,
        rating: 5.0,
        reviewCount: 1,
        deliveryTimeMin: '20-30 min',
        deliveryFee: 1000,
        isOpen: true,
        isVerified: true,
        productCount: 3,
        freeDeliveryEnabled: true,
        coordinates: { lat: 14.71, lng: -17.46 },
        payoutDetails: {
          type: 'mobile_money',
          accountNumber: userData.phone || '+221 77 000 00 00',
          accountName: userData.name || entName,
        },
      };

      const starterProducts: Product[] = [
        {
          id: `prod_${newEntId}_1`,
          enterpriseId: newEntId,
          name: 'Pack Découverte Premium',
          description: 'Article phare de haute qualité, préparé avec soin dans nos ateliers.',
          price: 4500,
          costPrice: 2800,
          category: 'Alimentation & Frais',
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
          stock: 45,
          isAvailable: true,
          preparationTime: '15 min',
          safetyInstructions: 'Manipulation avec soin, emballage hermétique scellé. Garder au sec.',
          sellerNotes: 'Vérifier la conformité du scellé lors de la remise au livreur.',
        },
        {
          id: `prod_${newEntId}_2`,
          enterpriseId: newEntId,
          name: 'Sélection Spéciale Maison',
          description: 'Produit authentique et certifié, plébiscité par nos clients fidèles.',
          price: 8000,
          costPrice: 5000,
          category: 'Alimentation & Frais',
          image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80',
          stock: 28,
          isAvailable: true,
          preparationTime: '20 min',
          safetyInstructions: 'Transport vertical recommandé. Ne pas exposer au soleil direct.',
          sellerNotes: 'Emballer avec double protection pour le transport.',
        },
        {
          id: `prod_${newEntId}_3`,
          enterpriseId: newEntId,
          name: 'Édition Grand Format',
          description: 'Format économique familial avec garantie de fraîcheur et d\'authenticité.',
          price: 15000,
          costPrice: 9500,
          category: 'Alimentation & Frais',
          image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&auto=format&fit=crop&q=80',
          stock: 15,
          isAvailable: true,
          preparationTime: '15 min',
          safetyInstructions: 'Produit lourd. Vérifier les poignées du carton avant départ livreur.',
          sellerNotes: 'Code PIN de sécurité obligatoire à la remise client.',
        },
      ];

      setEnterprises((prev) => [newEnterprise, ...prev]);
      setProducts((prev) => [...starterProducts, ...prev]);

      // Add a starter order for immediate visibility of sales, profits and analytics
      const starterOrder: Order = {
        id: `ord_${newEntId}_init`,
        orderNumber: `CMD-${Math.floor(100000 + Math.random() * 900000)}`,
        clientId: 'usr_client_sample',
        clientName: 'Amadou Fall',
        clientPhone: '+221 77 812 34 56',
        enterpriseId: newEntId,
        enterpriseName: entName,
        enterpriseLogo: newEnterprise.logo,
        enterpriseAddress: newEnterprise.address,
        driverId: 'drv_1',
        driverName: 'Moussa Diop (Livreur Express BFLV)',
        driverPhone: '+221 77 555 12 34',
        driverVehicle: 'Scooter Honda 125',
        items: [
          {
            productId: starterProducts[0].id,
            name: starterProducts[0].name,
            price: starterProducts[0].price,
            quantity: 2,
            image: starterProducts[0].image,
          },
          {
            productId: starterProducts[1].id,
            name: starterProducts[1].name,
            price: starterProducts[1].price,
            quantity: 1,
            image: starterProducts[1].image,
          },
        ],
        subtotal: 17000,
        deliveryFee: 1000,
        discount: 0,
        total: 18000,
        status: 'livree',
        deliveryAddress: {
          recipientName: 'Amadou Fall',
          phone: '+221 77 812 34 56',
          country: userData.country || selectedCountry.name,
          city: userData.city || selectedCity,
          district: 'Almadies',
          street: 'Rue des Jardins, Villa 14',
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paymentMethod: 'wave',
        paymentStatus: 'paye',
        coordinates: {
          enterprise: { lat: 14.71, lng: -17.46 },
          client: { lat: 14.72, lng: -17.48 },
          driver: { lat: 14.715, lng: -17.47 },
        },
        deliveryProof: {
          confirmedAt: new Date().toISOString(),
          confirmedByPin: '4821',
          isVerified: true,
          driverNotes: 'Remise au client effectuée en main propre avec code PIN.',
        },
      };

      setOrders((prev) => [starterOrder, ...prev]);
    }

    setAllUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    if (newUser.savedAddresses.length > 0) {
      setSelectedAddress(newUser.savedAddresses[0]);
    }

    addNotification({
      userId: newId,
      title: isEntrepriseRole ? 'Bienvenue Entrepreneur BFLV ! 🏢🎉' : 'Compte créé avec succès ! 🎉',
      message: isEntrepriseRole
        ? `Votre boutique et votre Tableau de bord d'Entreprise ont été créés et initialisés avec succès.`
        : `Bienvenue sur BFLV Livraison, ${newUser.name}. Profitez de livraisons rapides et sécurisées.`,
      type: 'system',
    });

    if (isEntrepriseRole) {
      showToast('🎉 Félicitations ! Votre Tableau de bord Entreprise est prêt.');
      navigateTo('enterprise_space');
    } else if (userData.role === 'livreur') {
      showToast('🛵 Bienvenue dans votre Espace Livreur !');
      navigateTo('driver_space');
    } else {
      navigateTo('register_success');
    }
  };

  // AI Enterprise Integration & Anti-Fraud Licensing
  const integrateEnterpriseWithAiLicense = (data: {
    enterpriseName: string;
    ownerName: string;
    email: string;
    phone: string;
    category: EnterpriseCategory;
    description: string;
    country: string;
    city: string;
    district: string;
    address: string;
    registrationNumber: string;
    hasOwnVehicles: boolean;
    fleetDetails?: string;
    hasOwnDrivers: boolean;
    driverCount?: number;
    logo?: string;
    coverImage?: string;
    payoutType: 'mobile_money' | 'sepa_iban' | 'paypal';
    payoutAccountNumber: string;
    payoutAccountName: string;
    initialProducts?: Array<{
      name: string;
      description: string;
      price: number;
      category: string;
      image?: string;
    }>;
  }): EnterpriseLicense => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const countryCode = (data.country ? data.country.substring(0, 2) : 'AF').toUpperCase();
    const licenseNumber = `LIC-BFLV-2026-${countryCode}-${randomSuffix}`;
    const newEntId = `ent_${Date.now()}`;
    const token = `BFLV_SEC_VERIFIED_AUTH_${Math.random().toString(36).substring(2, 12).toUpperCase()}`;

    const newLicense: EnterpriseLicense = {
      licenseNumber,
      enterpriseName: data.enterpriseName,
      ownerName: data.ownerName,
      businessEmail: data.email,
      businessPhone: data.phone,
      registrationNumber: data.registrationNumber || `RC-${countryCode}-2026-B-${randomSuffix}`,
      category: data.category,
      country: data.country,
      city: data.city,
      district: data.district,
      address: data.address,
      hasOwnVehicles: data.hasOwnVehicles,
      fleetDetails: data.fleetDetails || (data.hasOwnVehicles ? '2 véhicules de livraison' : 'Flotte de livreurs BFLV Express'),
      hasOwnDrivers: data.hasOwnDrivers,
      driverCount: data.driverCount || (data.hasOwnDrivers ? 2 : 0),
      securityCompliancePassed: true,
      antiFraudScore: 99,
      aiSecurityAuditNotes: `Audit de conformité IA BFLV validé. Identité du dirigeant ${data.ownerName} certifiée. Registre officiel de commerce vérifié. Dispositif de sécurité anti-fraude approuvé.`,
      issueDate: new Date().toISOString(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'CERTIFIÉ_ACTIF',
      signatureToken: token,
    };

    const isEurope = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(data.country);

    const newEnterprise: Enterprise = {
      id: newEntId,
      ownerId: currentUser?.id || `usr_${Date.now()}`,
      name: data.enterpriseName,
      logo: data.logo || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80',
      coverImage: data.coverImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
      category: data.category,
      categoryLabel: data.category.charAt(0).toUpperCase() + data.category.slice(1),
      description: data.description,
      country: data.country,
      city: data.city,
      district: data.district,
      address: data.address,
      phone: data.phone,
      email: data.email,
      rating: 5.0,
      reviewCount: 1,
      deliveryTimeMin: '20-35 min',
      deliveryFee: isEurope ? 3.5 : 1000,
      isOpen: true,
      isVerified: true,
      productCount: data.initialProducts?.length || 0,
      license: newLicense,
      payoutDetails: {
        type: data.payoutType,
        accountNumber: data.payoutAccountNumber,
        accountName: data.payoutAccountName,
      },
      coordinates: { lat: 14.71, lng: -17.46 },
    };

    setEnterprises((prev) => [newEnterprise, ...prev]);

    if (data.initialProducts && data.initialProducts.length > 0) {
      const addedProds: Product[] = data.initialProducts.map((p, idx) => ({
        id: `prod_${newEntId}_${idx + 1}`,
        enterpriseId: newEntId,
        name: p.name,
        description: p.description,
        price: p.price,
        category: p.category || 'Général',
        image: p.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
        stock: 50,
        isAvailable: true,
        preparationTime: '15 min',
      }));
      setProducts((prev) => [...addedProds, ...prev]);
    }

    if (currentUser) {
      const updatedUser: User = {
        ...currentUser,
        role: 'entreprise',
        enterpriseId: newEntId,
      };
      setCurrentUser(updatedUser);
    }

    addNotification({
      userId: currentUser?.id || 'all',
      title: 'Licence BFLV Certifiée par l\'IA ! 📜✨',
      message: `Votre entreprise ${data.enterpriseName} a été vérifiée sans fraude et intégrée avec succès (Licence n° ${licenseNumber}).`,
      type: 'system',
    });

    setActiveLicenseToView(newLicense);
    showToast(`Entreprise ${data.enterpriseName} certifiée & intégrée avec succès !`);
    return newLicense;
  };

  // Cart operations (Multi-Entreprises support)
  const addToCart = (product: Product, quantity = 1) => {
    const ent = enterprises.find((e) => e.id === product.enterpriseId);
    const entName = ent?.name || 'Entreprise BFLV';

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity, enterpriseId: product.enterpriseId, enterpriseName: entName }];
    });

    const isDifferentVendor = cart.length > 0 && cart.some((i) => i.enterpriseId !== product.enterpriseId);
    if (isDifferentVendor) {
      showToast(`📦 Panier Multi-Entreprises : Produit ajouté depuis ${entName}`);
    } else {
      showToast(`${quantity}x ${product.name} ajouté(s) au panier`);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Article retiré du panier');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Grouped cart items by enterprise
  const cartByEnterprise = React.useMemo(() => {
    const map = new Map<
      string,
      { enterpriseId: string; enterpriseName: string; enterpriseLogo: string; items: CartItem[]; subtotal: number }
    >();

    cart.forEach((item) => {
      const ent = enterprises.find((e) => e.id === item.enterpriseId);
      const existing = map.get(item.enterpriseId);
      const itemSubtotal = item.product.price * item.quantity;

      if (existing) {
        existing.items.push(item);
        existing.subtotal += itemSubtotal;
      } else {
        map.set(item.enterpriseId, {
          enterpriseId: item.enterpriseId,
          enterpriseName: item.enterpriseName || ent?.name || 'Commerce BFLV',
          enterpriseLogo: ent?.logo || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&auto=format&fit=crop&q=80',
          items: [item],
          subtotal: itemSubtotal,
        });
      }
    });

    return Array.from(map.values());
  }, [cart, enterprises]);

  const isMultiEnterpriseCart = cartByEnterprise.length > 1;

  // Delivery settings helpers
  const isEnterpriseFreeDeliveryEnabled = (enterpriseId?: string): boolean => {
    if (!deliverySettings.isGlobalFreeDeliveryActive && !deliverySettings.freeDeliveryPromoActive) {
      return false;
    }
    if (enterpriseId) {
      if (deliverySettings.disabledEnterpriseIds?.includes(enterpriseId)) {
        return false;
      }
      const ent = enterprises.find((e) => e.id === enterpriseId);
      if (ent && ent.freeDeliveryEnabled === false) {
        return false;
      }
    }
    return true;
  };

  const getEffectiveFreeDeliveryThreshold = (enterpriseId?: string): number => {
    if (deliverySettings.freeDeliveryPromoActive && deliverySettings.freeDeliveryPromoThreshold) {
      return deliverySettings.freeDeliveryPromoThreshold;
    }
    if (enterpriseId) {
      const customThreshold =
        deliverySettings.enterpriseThresholdOverrides[enterpriseId] ??
        enterprises.find((e) => e.id === enterpriseId)?.customFreeDeliveryThreshold;
      if (typeof customThreshold === 'number' && customThreshold > 0) {
        return customThreshold;
      }
    }
    return deliverySettings.globalFreeDeliveryThreshold || 10000;
  };

  const isFreeDeliveryEligible = (subtotal: number, enterpriseId?: string): boolean => {
    if (!isEnterpriseFreeDeliveryEnabled(enterpriseId)) {
      return false;
    }
    const threshold = getEffectiveFreeDeliveryThreshold(enterpriseId);
    return subtotal >= threshold;
  };

  const updateDeliverySettings = (newSettings: Partial<DeliverySettings>) => {
    setDeliverySettings((prev) => ({
      ...prev,
      ...newSettings,
    }));
    showToast('Paramètres de livraison BFLV mis à jour avec succès');
  };

  const setEnterpriseFreeDeliveryThreshold = (enterpriseId: string, threshold: number | null) => {
    setEnterpriseFreeDeliveryPolicy(enterpriseId, true, threshold);
  };

  const setEnterpriseFreeDeliveryPolicy = (
    enterpriseId: string,
    enabled: boolean,
    threshold: number | null
  ) => {
    // 1. Update enterprise in state
    setEnterprises((prev) =>
      prev.map((ent) =>
        ent.id === enterpriseId
          ? {
              ...ent,
              freeDeliveryEnabled: enabled,
              customFreeDeliveryThreshold: threshold && threshold > 0 ? threshold : undefined,
            }
          : ent
      )
    );

    // 2. Update global deliverySettings
    setDeliverySettings((prev) => {
      const updatedOverrides = { ...prev.enterpriseThresholdOverrides };
      if (threshold === null || threshold <= 0) {
        delete updatedOverrides[enterpriseId];
      } else {
        updatedOverrides[enterpriseId] = threshold;
      }

      const prevDisabled = prev.disabledEnterpriseIds || [];
      let nextDisabled = [...prevDisabled];
      if (!enabled) {
        if (!nextDisabled.includes(enterpriseId)) {
          nextDisabled.push(enterpriseId);
        }
      } else {
        nextDisabled = nextDisabled.filter((id) => id !== enterpriseId);
      }

      return {
        ...prev,
        enterpriseThresholdOverrides: updatedOverrides,
        disabledEnterpriseIds: nextDisabled,
      };
    });

    const ent = enterprises.find((e) => e.id === enterpriseId);
    if (!enabled) {
      showToast(`Livraison gratuite désactivée pour « ${ent?.name || 'votre boutique'} »`);
    } else if (threshold) {
      showToast(
        `Seuil de livraison gratuite pour « ${ent?.name || 'votre boutique'} » fixé à ${threshold.toLocaleString()} FCFA`
      );
    } else {
      showToast(`« ${ent?.name || 'Votre boutique'} » utilise le seuil standard de la plateforme`);
    }
  };

  const calculateAverageOrderValue = (
    period: 'today' | '7days' | '30days' | 'month' | 'all' | 'custom',
    customRange?: { start: string; end: string },
    filterEnterpriseId?: string
  ) => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 3600 * 1000);

    const filteredOrders = orders.filter((order) => {
      if (filterEnterpriseId && order.enterpriseId !== filterEnterpriseId) {
        return false;
      }

      const orderDate = new Date(order.createdAt);
      if (isNaN(orderDate.getTime())) return true;

      switch (period) {
        case 'today':
          return orderDate >= startOfToday;
        case '7days':
          return orderDate >= sevenDaysAgo;
        case '30days':
          return orderDate >= thirtyDaysAgo;
        case 'month':
          return orderDate >= startOfMonth;
        case 'custom':
          if (customRange?.start && customRange?.end) {
            const startDate = new Date(customRange.start);
            const endDate = new Date(customRange.end);
            endDate.setHours(23, 59, 59, 999);
            return orderDate >= startDate && orderDate <= endDate;
          }
          return true;
        case 'all':
        default:
          return true;
      }
    });

    const totalOrders = filteredOrders.length;
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + (o.subtotal || o.total), 0);
    const aov = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    return {
      aov,
      totalOrders,
      totalRevenue,
      ordersList: filteredOrders,
    };
  };

  // Cart calculations with Multi-Enterprise Bundling, BFLV Plus VIP Free Delivery, Threshold & Promo
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const distinctEnterpriseCount = cartByEnterprise.length;
  const primaryEnterpriseId = cart.length > 0 ? cart[0].enterpriseId : undefined;
  const primaryEnterprise = enterprises.find((e) => e.id === primaryEnterpriseId);
  const isEurope = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(
    selectedCountry.name
  );
  
  const baseDeliveryFee =
    cart.length > 0
      ? primaryEnterprise?.deliveryFee || deliverySettings.defaultDeliveryFee || (isEurope ? 3.5 : 1500)
      : 0;
  
  // Extra multi-merchant batch pickup fee (e.g. 500 FCFA or 1.00 € per additional store)
  const additionalStoreFee =
    distinctEnterpriseCount > 1
      ? (distinctEnterpriseCount - 1) * (isEurope ? 1.0 : 500)
      : 0;
  
  const originalCartDeliveryFee = cart.length > 0 ? baseDeliveryFee + additionalStoreFee : 0;

  const effectiveThreshold = getEffectiveFreeDeliveryThreshold(primaryEnterpriseId);
  const isEligibleThreshold = cart.length > 0 && isFreeDeliveryEligible(cartSubtotal, primaryEnterpriseId);
  const isBflvPlusFree = bflvPlusSubscription.isActive;
  const isCartFreeDelivery = isBflvPlusFree || isEligibleThreshold;
  const cartDeliveryFee = isCartFreeDelivery ? 0 : originalCartDeliveryFee;
  const freeDeliveryRemainingAmount = Math.max(0, effectiveThreshold - cartSubtotal);
  const freeDeliveryProgressPercent =
    isBflvPlusFree
      ? 100
      : effectiveThreshold > 0
      ? Math.min(100, Math.round((cartSubtotal / effectiveThreshold) * 100))
      : 100;

  const cartDiscount = appliedPromoCode ? Math.round((cartSubtotal * promoDiscountPercent) / 100) : 0;
  const cartTotal = Math.max(0, cartSubtotal + cartDeliveryFee - cartDiscount);

  // Promo Code Handling
  const applyPromoCode = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, message: 'Veuillez saisir un code promo', discountPercent: 0 };
    }

    // Check if matching affiliate or general promo
    const affiliate = sponsorAffiliates.find(
      (a) => a.promoCode.toUpperCase() === cleanCode && a.status === 'ACTIF'
    );

    if (affiliate) {
      setAppliedPromoCode(affiliate.promoCode);
      setPromoDiscountPercent(affiliate.discountPercent || 10);
      // Increment scans/referred tracking
      setSponsorAffiliates((prev) =>
        prev.map((a) => (a.id === affiliate.id ? { ...a, totalScans: a.totalScans + 1 } : a))
      );
      showToast(`Code promo "${affiliate.promoCode}" appliqué : -${affiliate.discountPercent}% de réduction !`);
      return {
        success: true,
        message: `Réduction de ${affiliate.discountPercent}% offerte par ${affiliate.name} (${affiliate.channelName}) !`,
        discountPercent: affiliate.discountPercent,
      };
    }

    // Generic system promo (e.g. BFLV10, PROMO10, SPONSOR10)
    if (cleanCode === 'BFLV10' || cleanCode === 'PROMO10' || cleanCode === 'SPONSOR10' || cleanCode.includes('10')) {
      setAppliedPromoCode(cleanCode);
      setPromoDiscountPercent(10);
      showToast(`Code promo "${cleanCode}" appliqué : -10% de réduction immédiate !`);
      return {
        success: true,
        message: 'Réduction de 10% appliquée avec succès sur votre commande !',
        discountPercent: 10,
      };
    }

    return {
      success: false,
      message: 'Code promo introuvable ou inactif. Vérifiez le code ou scannez le QR code de votre influenceur.',
      discountPercent: 0,
    };
  };

  const removePromoCode = () => {
    setAppliedPromoCode(null);
    setPromoDiscountPercent(0);
    showToast('Code promo retiré');
  };

  // Sponsor & Anti-Fraud Secret Work Code Methods
  const generateSecretWorkCode = (data: {
    authorizedTo: string;
    assignedRole: 'influenceur' | 'vendeur';
    discountRate?: number;
    commissionRate?: number;
  }): SecretWorkCodeContract => {
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const hash = `0x${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
    const codeNumber = Math.floor(1000 + Math.random() * 9000);
    const prefix = data.assignedRole === 'influenceur' ? 'INFLU' : 'VENDEUR';
    const secretCode = `BFLV-OUVRAGE-${prefix}-${codeNumber}-${randomHex}`;

    const newContract: SecretWorkCodeContract = {
      id: `swc_${Date.now()}`,
      secretCode,
      authorizedTo: data.authorizedTo,
      assignedRole: data.assignedRole,
      discountRate: data.discountRate || 10,
      commissionRate: data.commissionRate || 10,
      issuedBy: 'MASTER_ADMIN_BFLV',
      antiFraudHash: hash,
      isClaimed: false,
      createdAt: new Date().toISOString(),
      status: 'VALIDE',
    };

    setSecretWorkCodes((prev) => [newContract, ...prev]);
    showToast(`Code d'Ouvrage Secret Anti-Fraude généré : ${secretCode}`);
    return newContract;
  };

  const claimInfluencerProfileWithSecretCode = (data: {
    name: string;
    channelName: string;
    socialLink: string;
    secretWorkCode: string;
    customPromoCode?: string;
  }) => {
    const cleanCode = data.secretWorkCode.trim().toUpperCase();
    const contract = secretWorkCodes.find(
      (c) => c.secretCode.toUpperCase() === cleanCode && c.status === 'VALIDE' && !c.isClaimed
    );

    if (!contract) {
      // Check if already claimed or invalid
      const alreadyClaimed = secretWorkCodes.find(
        (c) => c.secretCode.toUpperCase() === cleanCode && c.isClaimed
      );
      if (alreadyClaimed) {
        return {
          success: false,
          message: "Ce Code d'Ouvrage Secret a déjà été activé par un autre compte ou a expiré.",
        };
      }
      return {
        success: false,
        message: "Code d'Ouvrage Secret invalide ou non reconnu par le serveur Master Admin BFLV.",
      };
    }

    // Build promo code from name or custom
    const promoCode = (
      data.customPromoCode ||
      `${data.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 7)}10`
    ).toUpperCase();

    const newAffiliate: SponsorAffiliate = {
      id: `aff_${Date.now()}`,
      name: data.name,
      type: contract.assignedRole,
      channelName: data.channelName,
      socialLink: data.socialLink,
      secretWorkCode: contract.secretCode,
      promoCode,
      discountPercent: contract.discountRate || 10,
      commissionPercent: contract.commissionRate || 10,
      totalScans: 0,
      totalOrdersReferred: 0,
      totalEarnings: 0,
      availableBalance: 0,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      isVerified: true,
      status: 'ACTIF',
      createdAt: new Date().toISOString(),
    };

    // Mark contract as claimed
    setSecretWorkCodes((prev) =>
      prev.map((c) =>
        c.id === contract.id
          ? {
              ...c,
              isClaimed: true,
              claimedBy: newAffiliate.id,
              claimedAt: new Date().toISOString(),
              status: 'UTILISE',
            }
          : c
      )
    );

    setSponsorAffiliates((prev) => [newAffiliate, ...prev]);
    showToast(`Félicitations ! Espace Sponsor certifié avec le code promo ${promoCode}`);
    return {
      success: true,
      message: 'Compte Influenceur / Vendeur certifié avec succès avec Code d’Ouvrage vérifié.',
      affiliate: newAffiliate,
    };
  };

  const withdrawAffiliateEarnings = (
    affiliateId: string,
    amount: number,
    method: string,
    destination: string
  ) => {
    const affiliate = sponsorAffiliates.find((a) => a.id === affiliateId);
    if (!affiliate) {
      return { success: false, message: 'Compte affilié introuvable' };
    }
    if (amount <= 0 || amount > affiliate.availableBalance) {
      return {
        success: false,
        message: 'Montant invalide ou solde disponible insuffisant pour ce retrait.',
      };
    }

    setSponsorAffiliates((prev) =>
      prev.map((a) =>
        a.id === affiliateId ? { ...a, availableBalance: a.availableBalance - amount } : a
      )
    );

    showToast(`Virement de ${amount.toLocaleString()} ${selectedCountry.currencySymbol} initié vers ${destination} (${method}) !`);
    return {
      success: true,
      message: `Retrait validé avec succès. Les fonds ont été envoyés vers votre ${method}.`,
    };
  };

  const recordPromoCodeScan = (promoCode: string) => {
    const affiliate = sponsorAffiliates.find(
      (a) => a.promoCode.toUpperCase() === promoCode.trim().toUpperCase()
    );
    if (affiliate) {
      setSponsorAffiliates((prev) =>
        prev.map((a) => (a.id === affiliate.id ? { ...a, totalScans: a.totalScans + 1 } : a))
      );
    }
  };

  // Sponsor QR Code Security & Unlock Session
  const [unlockedSponsorSession, setUnlockedSponsorSession] = useState<UnlockedSponsorSession | null>(null);

  const unlockSponsorQrCode = (data: SponsorQrUnlockData) => {
    const inputCodeClean = (data.secretCode || '').trim().toUpperCase();

    // Check validity of Secret Work Code:
    // 1. Master code BFLV@3437 (held exclusively by Founder Modi Fall)
    // 2. Or any active secret contract in secretWorkCodes
    // 3. Or any affiliate secretWorkCode
    const isValidMaster = inputCodeClean === 'BFLV@3437';
    const matchingContract = secretWorkCodes.find(
      (c) => c.secretCode.toUpperCase() === inputCodeClean && c.status !== 'REVOQUE'
    );
    const matchingAffiliate = sponsorAffiliates.find(
      (a) => a.secretWorkCode.toUpperCase() === inputCodeClean
    );

    if (!isValidMaster && !matchingContract && !matchingAffiliate) {
      return {
        success: false,
        message: "Code d'Ouvrage invalide ou non autorisé. Seul le code d'ouvrage confidentiel transmis par Modi Fall ou un sponsor certifié permet d'ouvrir ce QR Code.",
      };
    }

    // Determine targeted sponsor
    let targetedAffiliate = sponsorAffiliates.find(
      (a) =>
        (data.sponsorId && a.id === data.sponsorId) ||
        a.name.toLowerCase().includes((data.sponsorName || '').toLowerCase()) ||
        (data.sponsorName || '').toLowerCase().includes(a.name.toLowerCase()) ||
        a.promoCode.toLowerCase() === (data.sponsorName || '').toLowerCase()
    );

    if (!targetedAffiliate) {
      targetedAffiliate = sponsorAffiliates[0]; // fallback to first certified sponsor
    }

    // Register / update the user profile with the chosen role (1: client, 2: entreprise, 3: livreur)
    const newUserId = currentUser?.id || `usr_onboard_${Date.now()}`;
    const updatedUser: User = {
      id: newUserId,
      name: data.fullName || (currentUser?.name ?? 'Utilisateur BFLV'),
      email: data.email || (currentUser?.email ?? 'contact@bflv.app'),
      phone: data.phone || (currentUser?.phone ?? '+221 77 000 00 00'),
      country: selectedCountry.name,
      city: data.city || selectedCity || 'Marseille',
      district: 'Centre',
      address: `${data.city || selectedCity}, Secteur Officiel`,
      role: data.userType, // 'client' | 'entreprise' | 'livreur'
      savedAddresses: currentUser?.savedAddresses || [],
      createdAt: currentUser?.createdAt || new Date().toISOString(),
      isVerified: true,
    };

    setCurrentUser(updatedUser);
    setAllUsers((prev) => {
      const exists = prev.some((u) => u.id === updatedUser.id);
      return exists ? prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)) : [updatedUser, ...prev];
    });

    // Automatically apply the Sponsor's -10% promo code to current cart/session!
    if (targetedAffiliate) {
      applyPromoCode(targetedAffiliate.promoCode);
      // Increment scans on affiliate
      setSponsorAffiliates((prev) =>
        prev.map((a) =>
          a.id === targetedAffiliate!.id ? { ...a, totalScans: a.totalScans + 1 } : a
        )
      );
    }

    const session: UnlockedSponsorSession = {
      unlockedAt: new Date().toISOString(),
      unlockedBy: data.fullName,
      userType: data.userType,
      sponsorName: targetedAffiliate?.name || data.sponsorName,
      sponsorPromoCode: targetedAffiliate?.promoCode || 'BFLV10',
      city: data.city,
      isVerified: true,
    };

    setUnlockedSponsorSession(session);

    addNotification({
      userId: updatedUser.id,
      title: `🔓 QR Code Sponsor Débloqué (-10%) !`,
      message: `Bienvenue ${data.fullName} en tant que ${
        data.userType === 'client'
          ? 'Client Acheteur'
          : data.userType === 'entreprise'
          ? 'Entrepreneur Vendeur'
          : 'Livreur Professionnel'
      }. Le QR Code de ${targetedAffiliate?.name} est validé avec -10% de réduction immédiate.`,
      type: 'promo',
    });

    showToast(`🎉 QR Code déverrouillé avec succès ! -10% appliqués avec ${targetedAffiliate?.name}`);
    return {
      success: true,
      message: `Accès sécurisé accordé. Profil ${data.userType.toUpperCase()} activé et QR Code de ${targetedAffiliate?.name} débloqué.`,
      affiliate: targetedAffiliate,
    };
  };

  const lockSponsorQrCode = () => {
    setUnlockedSponsorSession(null);
    showToast('Le QR Code Sponsor a été reverrouillé.');
  };

  // Addresses
  const addSavedAddress = (addr: Omit<SavedAddress, 'id'>) => {
    const newAddr: SavedAddress = {
      ...addr,
      id: `addr_${Date.now()}`,
    };
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        savedAddresses: [newAddr, ...currentUser.savedAddresses],
      };
      setCurrentUser(updatedUser);
      setAllUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));
    }
    setSelectedAddress(newAddr);
    showToast('Nouvelle adresse de livraison enregistrée');
  };

  // Products
  const addProduct = (prodData: Omit<Product, 'id'>) => {
    const newP: Product = {
      ...prodData,
      id: `prod_${Date.now()}`,
    };
    setProducts((prev) => [newP, ...prev]);
    showToast(`Produit "${newP.name}" ajouté au catalogue`);
  };

  const addEmptyCages = (enterpriseId: string, count: number) => {
    const targetEnterprise = enterprises.find((e) => e.id === enterpriseId) || enterprises[0];
    const currentEnterpriseProducts = products.filter((p) => p.enterpriseId === (enterpriseId || targetEnterprise?.id));
    const currentMaxCageNum = currentEnterpriseProducts.reduce(
      (max, p) => Math.max(max, p.cageNumber || 0),
      currentEnterpriseProducts.length
    );

    const targetEntId = enterpriseId || targetEnterprise?.id || 'ent_bflv_1';

    const newCages: Product[] = Array.from({ length: count }, (_, i) => {
      const cageNum = currentMaxCageNum + i + 1;
      return {
        id: `cage_${targetEntId}_${Date.now()}_${i + 1}`,
        enterpriseId: targetEntId,
        name: '', // Empty slot awaiting merchant product
        description: '',
        price: 0,
        currency: selectedCountry.currencySymbol,
        category: 'Général',
        image: '', // Pristine blank white cage, no poster
        stock: 0,
        isAvailable: false,
        isEmptyCage: true,
        cageNumber: cageNum,
        safetyInstructions: '',
        sellerNotes: '',
        costPrice: 0,
      };
    });

    setProducts((prev) => [...newCages, ...prev]);
    showToast(`✨ L'IA BFLV a généré +${count} cages blanches prêtes pour vos produits !`);
  };

  const updateProduct = (prod: Product) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === prod.id) {
          // If filled with a name, image or price > 0, it's no longer an empty cage
          const hasContent = Boolean(prod.name.trim() || prod.image || prod.price > 0);
          return {
            ...prod,
            isEmptyCage: !hasContent,
          };
        }
        return p;
      })
    );
    showToast('Produit & Cage d\'inventaire mis à jour avec succès');
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Produit supprimé du catalogue');
  };

  const addEnterprise = (entData: Omit<Enterprise, 'id'> & { id?: string }) => {
    const newE: Enterprise = {
      ...entData,
      id: entData.id || `ent_${Date.now()}`,
    };
    setEnterprises((prev) => [newE, ...prev]);
    showToast(`Entreprise "${newE.name}" enregistrée sur BFLV`);
  };

  const updateEnterprise = (entData: Enterprise) => {
    setEnterprises((prev) =>
      prev.map((e) => (e.id === entData.id ? { ...e, ...entData } : e))
    );
    showToast(`Entreprise "${entData.name}" mise à jour avec succès`);
  };

  const deleteEnterprise = (enterpriseId: string) => {
    setEnterprises((prev) => prev.filter((e) => e.id !== enterpriseId));
    setProducts((prev) => prev.filter((p) => p.enterpriseId !== enterpriseId));
    showToast('Entreprise et ses produits retirés du réseau');
  };

  // Orders
  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setSelectedOrderId(order.id);
  };

  const createOrder = (
    paymentMethod: PaymentMethod,
    notes?: string,
    options?: OrderCreationOptions
  ): Order | null => {
    if (cart.length === 0 || !selectedAddress || !currentUser) {
      showToast('Erreur : panier ou adresse manquante');
      return null;
    }

    // Process Portefeuille BFLV Payment
    if (paymentMethod === 'portefeuille_bflv') {
      const availableFunds = wallet.balance + (wallet.promotionalCredits || 0);
      if (availableFunds < cartTotal) {
        showToast('Solde Portefeuille BFLV insuffisant. Veuillez recharger votre compte.');
        return null;
      }
    }

    const firstItem = cart[0];
    const ent = enterprises.find((e) => e.id === firstItem.enterpriseId);
    const orderNumber = `BFLV-${Math.floor(100000 + Math.random() * 900000)}`;

    const isMultiEnt = cartByEnterprise.length > 1;
    const multiEnterpriseBreakdown = isMultiEnt
      ? cartByEnterprise.map((group) => ({
          enterpriseId: group.enterpriseId,
          enterpriseName: group.enterpriseName,
          enterpriseLogo: group.enterpriseLogo,
          items: group.items.map((ci) => ({
            productId: ci.product.id,
            name: ci.product.name,
            price: ci.product.price,
            quantity: ci.quantity,
            image: ci.product.image,
          })),
          subtotal: group.subtotal,
          status: 'recue' as const,
        }))
      : undefined;

    // Recipient & Address details (supports "Commander pour quelqu'un d'autre" / Cadeau)
    const effectiveOptions = options || checkoutOptions;
    const isGift = Boolean(effectiveOptions?.isGiftOrForOther);
    const recipientInfo = effectiveOptions?.recipientInfo;
    const isScheduled = Boolean(effectiveOptions?.isScheduled);
    const scheduledTiming = effectiveOptions?.scheduledTiming;

    const deliveryRecipientName = isGift && recipientInfo?.name
      ? recipientInfo.name
      : selectedAddress.recipientName;
    const deliveryRecipientPhone = isGift && recipientInfo?.phone
      ? recipientInfo.phone
      : (selectedAddress.phone || currentUser.phone);

    let estimatedDeliveryLabel = isMultiEnt ? '30-45 minutes (Tournée groupée)' : '25-35 minutes';
    if (isScheduled && scheduledTiming?.displayLabel) {
      estimatedDeliveryLabel = scheduledTiming.displayLabel;
    }

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber,
      clientId: currentUser.id,
      clientName: currentUser.name,
      clientPhone: selectedAddress.phone || currentUser.phone,
      enterpriseId: firstItem.enterpriseId,
      enterpriseName: isMultiEnt
        ? `Multi-Commerces (${cartByEnterprise.length} enseignes)`
        : firstItem.enterpriseName,
      enterpriseLogo: ent?.logo || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&auto=format&fit=crop&q=80',
      enterpriseAddress: ent?.address || 'Dakar Plateau',
      driverId: 'drv_1',
      driverName: 'Moussa Sow',
      driverPhone: '+221 78 456 12 34',
      driverVehicle: 'Yamaha XTZ 125 (Moto Express)',
      items: cart.map((ci) => ({
        productId: ci.product.id,
        name: ci.product.name,
        price: ci.product.price,
        quantity: ci.quantity,
        image: ci.product.image,
      })),
      subtotal: cartSubtotal,
      deliveryFee: cartDeliveryFee,
      discount: cartDiscount,
      total: cartTotal,
      currency: selectedCountry.currencySymbol,
      deliveryAddress: {
        recipientName: deliveryRecipientName,
        phone: deliveryRecipientPhone,
        country: selectedAddress.country || selectedCountry.name,
        city: selectedAddress.city,
        district: selectedAddress.district,
        street: selectedAddress.street,
        notes: notes || selectedAddress.notes,
      },
      isGiftOrForOther: isGift,
      recipientInfo: recipientInfo,
      isScheduled: isScheduled,
      scheduledTiming: scheduledTiming,
      status: 'recue',
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'en_attente' : 'paye',
      isMultiEnterprise: isMultiEnt,
      multiEnterpriseBreakdown,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      estimatedDeliveryTime: estimatedDeliveryLabel,
      coordinates: {
        enterprise: ent?.coordinates || { lat: 14.671, lng: -17.432 },
        client: { lat: 14.712, lng: -17.478 },
        driver: { lat: 14.685, lng: -17.445 },
      },
    };

    // Deduct from wallet if paid via Portefeuille BFLV
    if (paymentMethod === 'portefeuille_bflv') {
      payWithWallet(cartTotal, newOrder.id, `Commande #${newOrder.orderNumber}`);
    }

    // Award Loyalty Points (1 pt per 100 FCFA or 10 pts per €)
    const isEur = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(selectedCountry.name);
    const basePts = isEur ? Math.max(5, Math.round(cartTotal * 10)) : Math.max(10, Math.round(cartTotal / 100));
    earnLoyaltyPoints(basePts, `Commande #${newOrder.orderNumber}`);

    // Update BFLV Plus stats if subscribed
    if (bflvPlusSubscription.isActive) {
      setBflvPlusSubscription((prev) => ({
        ...prev,
        freeDeliveriesUsed: prev.freeDeliveriesUsed + 1,
        totalMoneySaved: prev.totalMoneySaved + originalCartDeliveryFee,
      }));
    }

    // Credit affiliate commission if promo code was used (10% of subtotal)
    if (appliedPromoCode) {
      const affiliate = sponsorAffiliates.find(
        (a) => a.promoCode.toUpperCase() === appliedPromoCode.toUpperCase()
      );
      if (affiliate) {
        const commissionAmount = Math.round((cartSubtotal * affiliate.commissionPercent) / 100);
        setSponsorAffiliates((prev) =>
          prev.map((a) =>
            a.id === affiliate.id
              ? {
                  ...a,
                  totalOrdersReferred: a.totalOrdersReferred + 1,
                  totalEarnings: a.totalEarnings + commissionAmount,
                  availableBalance: a.availableBalance + commissionAmount,
                }
              : a
          )
        );
      }
    }

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newOrder.id);
    clearCart();
    resetCheckoutOptions();

    const notifTitle = isGift
      ? `Commande Cadeau #${newOrder.orderNumber} pour ${deliveryRecipientName} confirmée ! 🎁`
      : `Commande #${newOrder.orderNumber} confirmée ! 📦`;

    const notifMessage = isScheduled
      ? `Votre commande est programmée pour : ${scheduledTiming?.displayLabel || 'Créneau sélectionné'}. L'entreprise et le livreur BFLV sont synchronisés.`
      : isMultiEnt
      ? `Votre commande multi-commerces (${cartByEnterprise.length} enseignes) est en préparation centralisée.`
      : `Votre commande chez ${newOrder.enterpriseName} est en cours de préparation.`;

    addNotification({
      userId: currentUser.id,
      title: notifTitle,
      message: notifMessage,
      type: 'order',
      orderId: newOrder.id,
    });

    navigateTo('order_tracking');
    if (isGift) {
      showToast(`🎁 Commande pour ${deliveryRecipientName} validée avec succès !`);
    } else if (isScheduled) {
      showToast(`📅 Commande programmée pour ${scheduledTiming?.displayLabel} validée !`);
    } else {
      showToast(`Commande #${newOrder.orderNumber} validée avec succès !`);
    }
    return newOrder;
  };

  const advanceOrderStatus = (orderId: string, nextStatus?: OrderStatus, customNote?: string) => {
    const statusSequence: OrderStatus[] = [
      'recue', // 1. Reçue
      'preparee', // 2. En préparation
      'prete', // 3. Prête (déclenche auto-dispatch)
      'attribuee', // 4. Livreur attribué
      'en_route_recuperation', // 5. En route récupération
      'arrive_recuperation', // 6. Arrivé commerçant
      'recuperee', // 7. Colis récupéré
      'en_route', // 8. En route client
      'proximite', // 9. À proximité
      'livree', // 10. Livrée
    ];

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const currentIndex = statusSequence.indexOf(ord.status);
          const newStatus =
            nextStatus ||
            (currentIndex < statusSequence.length - 1 && currentIndex >= 0
              ? statusSequence[currentIndex + 1]
              : ord.status === 'recue' ? 'preparee' : 'livree');

          const statusMessages: Record<OrderStatus, string> = {
            recue: 'Commande reçue par le vendeur.',
            preparee: 'Votre commande est en cours de préparation en magasin.',
            prete: 'Commande prête chez le commerçant ! Attribution intelligente du livreur BFLV en cours... 📦',
            attribuee: `Livreur BFLV attribué (${ord.driverName || 'Livreur Pro BFLV'}). Préparation de la collecte. 🛵`,
            en_route_recuperation: 'Le livreur BFLV fait route vers le commerce pour récupérer votre colis. 📍',
            arrive_recuperation: 'Le livreur BFLV est arrivé chez le commerçant. Contrôle et prise en charge du colis. 🏪',
            recuperee: 'Le livreur a vérifié et récupéré votre colis chez le commerçant. 🛍️',
            en_route: 'Le livreur BFLV est en route vers votre adresse de livraison ! 🚀',
            proximite: 'Le livreur BFLV arrive à proximité de votre adresse (moins de 3 min) ! 🔔',
            livree: 'Votre commande a été livrée avec succès ! Merci de votre confiance en BFLV. 🎉',
            annulee: 'La commande a été annulée.',
          };

          const statusActors: Record<OrderStatus, 'client' | 'entreprise' | 'livreur' | 'bflv_ia_dispatch' | 'admin'> = {
            recue: 'client',
            preparee: 'entreprise',
            prete: 'entreprise',
            attribuee: 'bflv_ia_dispatch',
            en_route_recuperation: 'livreur',
            arrive_recuperation: 'livreur',
            recuperee: 'livreur',
            en_route: 'livreur',
            proximite: 'livreur',
            livree: 'livreur',
            annulee: 'admin',
          };

          const newHistoryItem = {
            status: newStatus,
            timestamp: new Date().toISOString(),
            label: statusMessages[newStatus] || `Statut : ${newStatus}`,
            actor: statusActors[newStatus] || 'admin',
            note: customNote,
          };

          const existingHistory = ord.statusHistory || [];

          addNotification({
            userId: ord.clientId,
            title: `Commande #${ord.orderNumber} - ${newStatus.toUpperCase()}`,
            message: statusMessages[newStatus] || `Statut mis à jour : ${newStatus}`,
            type: 'delivery',
            orderId: ord.id,
          });

          const pushTitleMap: Record<OrderStatus, string> = {
            recue: `📝 Commande #${ord.orderNumber} Reçue`,
            preparee: `👨‍🍳 En préparation chez ${ord.enterpriseName}`,
            prete: `🛍️ Commande #${ord.orderNumber} Prête !`,
            attribuee: `⚡ Livreur BFLV attribué (${ord.driverName || 'Livreur Pro'})`,
            en_route_recuperation: `🛵 Livreur en route vers ${ord.enterpriseName}`,
            arrive_recuperation: `🏪 Livreur arrivé au commerce`,
            recuperee: `📦 Colis #${ord.orderNumber} récupéré et scellé`,
            en_route: `🚀 Livreur BFLV en route vers votre adresse !`,
            proximite: `📍 Livreur BFLV à proximité (< 3 min) !`,
            livree: `🎉 Commande #${ord.orderNumber} Livrée avec succès !`,
            annulee: `⚠️ Commande #${ord.orderNumber} Annulée`,
          };

          triggerPushNotification({
            title: pushTitleMap[newStatus] || `Livraison BFLV : ${newStatus.toUpperCase()}`,
            message: statusMessages[newStatus] || `Mise à jour statut : ${newStatus}`,
            type: 'delivery',
            orderId: ord.id,
            actionLabel: 'Suivre le colis',
          });

          return {
            ...ord,
            status: newStatus,
            paymentStatus: newStatus === 'livree' ? 'paye' : ord.paymentStatus,
            dispatchStatus: newStatus === 'livree' ? 'livre' : newStatus === 'attribuee' ? 'attribue' : ord.dispatchStatus,
            updatedAt: new Date().toISOString(),
            statusHistory: [...existingHistory, newHistoryItem],
          };
        }
        return ord;
      })
    );

    // If order was marked as ready (prete), trigger intelligent dispatch proposal
    if (nextStatus === 'prete' || nextStatus === 'preparee') {
      setTimeout(() => {
        triggerAutoDispatchForOrder(orderId);
      }, 300);
    }
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'annulee',
              updatedAt: new Date().toISOString(),
            }
          : ord
      )
    );
    showToast('Commande annulée');
  };

  // Pricing by Country / Currency
  const getDriverHiringPrice = (countryCode?: string) => {
    const code = (countryCode || selectedCountryCode || 'SN').toUpperCase();
    if (
      code === 'SN' ||
      code === 'CI' ||
      code === 'BF' ||
      code === 'ML' ||
      code === 'NE' ||
      code === 'TG' ||
      code === 'BJ' ||
      code === 'GW' ||
      code === 'CM' ||
      code === 'GA' ||
      code === 'CG' ||
      code === 'CD'
    ) {
      return { amount: 5300, formatted: '5 300 FCFA', currency: 'FCFA', currencySymbol: 'FCFA' };
    }
    if (
      code === 'FR' ||
      code === 'DE' ||
      code === 'BE' ||
      code === 'ES' ||
      code === 'IT' ||
      code === 'NL' ||
      code === 'PT' ||
      code === 'AT' ||
      code === 'IE' ||
      code === 'FI' ||
      code === 'GR'
    ) {
      return { amount: 8, formatted: '8,00 €', currency: 'EUR', currencySymbol: '€' };
    }
    if (code === 'US' || code === 'CA') {
      return { amount: 8.5, formatted: '$8.50', currency: 'USD', currencySymbol: '$' };
    }
    if (code === 'GB') {
      return { amount: 7, formatted: '£7.00', currency: 'GBP', currencySymbol: '£' };
    }
    if (code === 'MA') {
      return { amount: 85, formatted: '85 MAD', currency: 'MAD', currencySymbol: 'MAD' };
    }
    if (code === 'JP') {
      return { amount: 1300, formatted: '1 300 ¥', currency: 'JPY', currencySymbol: '¥' };
    }
    if (code === 'CN') {
      return { amount: 60, formatted: '60 ¥', currency: 'CNY', currencySymbol: '¥' };
    }
    return { amount: 5300, formatted: '5 300 FCFA', currency: 'FCFA', currencySymbol: 'FCFA' };
  };

  // Geo-filtering for Drivers strictly matching selected country & city across all regions
  const getFilteredDrivers = (targetCity?: string, targetCountryCode?: string): DriverProfile[] => {
    const activeCountry = (targetCountryCode || selectedCountryCode || 'SN').toUpperCase();
    const activeCity = targetCity || selectedCity || 'Dakar';

    const countryObj = getCountryByCode(activeCountry);
    const countryName = countryObj ? countryObj.name.toLowerCase() : '';
    const cleanCity = activeCity.split(' (')[0].split('/')[0].toLowerCase().trim();

    const matched = drivers.filter((d) => {
      // 1. Country match
      if (activeCountry) {
        if (d.countryCode && d.countryCode.toUpperCase() === activeCountry) {
          // direct code match
        } else if (countryName && d.country && (d.country.toLowerCase().includes(countryName) || countryName.includes(d.country.toLowerCase()))) {
          // name match
        } else if (
          (activeCountry === 'SN' && (d.country?.toLowerCase().includes('sénégal') || d.country?.toLowerCase().includes('senegal'))) ||
          (activeCountry === 'CI' && (d.country?.toLowerCase().includes('ivoire') || d.country?.toLowerCase().includes("côte d'ivoire"))) ||
          (activeCountry === 'FR' && d.country?.toLowerCase().includes('france')) ||
          (activeCountry === 'MA' && d.country?.toLowerCase().includes('maroc')) ||
          (activeCountry === 'JP' && d.country?.toLowerCase().includes('japon'))
        ) {
          // alias match
        } else {
          return false;
        }
      }

      // 2. City & Region match
      if (cleanCity && !cleanCity.includes('toutes')) {
        const drvCity = (d.city || '').toLowerCase();
        const drvDist = (d.district || '').toLowerCase();
        return drvCity.includes(cleanCity) || cleanCity.includes(drvCity) || drvDist.includes(cleanCity);
      }

      return true;
    });

    if (matched.length > 0) {
      return matched;
    }

    // Dynamic generation if no driver in this specific city yet
    const generated = generateDriversForLocation(
      activeCity,
      activeCountry,
      countryObj?.name || 'Local',
      countryObj?.currencySymbol || 'FCFA',
      countryObj?.phoneCode || '+221'
    );

    return generated;
  };

  // Geo-filtering for Enterprises strictly matching selected country & city across all 22 African & 21 European countries
  const getFilteredEnterprises = (targetCity?: string, targetCountryCode?: string): Enterprise[] => {
    const activeCountryCode = (targetCountryCode || selectedCountryCode || 'SN').toUpperCase();
    const activeCity = targetCity || selectedCity || 'Dakar';

    const countryObj = getCountryByCode(activeCountryCode);
    const countryName = countryObj ? countryObj.name.toLowerCase() : '';
    const cleanCityTarget = activeCity.split(' (')[0].split('/')[0].toLowerCase().trim();

    const matched = enterprises.filter((ent) => {
      const entCountry = (ent.country || '').toLowerCase();
      const entCity = (ent.city || '').toLowerCase();
      const entDist = (ent.district || '').toLowerCase();
      const entAddr = (ent.address || '').toLowerCase();

      // 1. Strict Country match
      if (countryName) {
        const matchesCountry =
          entCountry.includes(countryName) ||
          countryName.includes(entCountry) ||
          (activeCountryCode === 'SN' && (entCountry.includes('sénégal') || entCountry.includes('senegal'))) ||
          (activeCountryCode === 'CI' && (entCountry.includes('ivoire') || entCountry.includes("côte d'ivoire"))) ||
          (activeCountryCode === 'FR' && entCountry.includes('france')) ||
          (activeCountryCode === 'DE' && (entCountry.includes('allemagne') || entCountry.includes('germany'))) ||
          (activeCountryCode === 'GB' && (entCountry.includes('royaume-uni') || entCountry.includes('uk') || entCountry.includes('angleterre'))) ||
          (activeCountryCode === 'BE' && (entCountry.includes('belgique') || entCountry.includes('belgium'))) ||
          (activeCountryCode === 'ES' && (entCountry.includes('espagne') || entCountry.includes('spain'))) ||
          (activeCountryCode === 'IT' && (entCountry.includes('italie') || entCountry.includes('italy'))) ||
          (activeCountryCode === 'MA' && (entCountry.includes('maroc') || entCountry.includes('morocco'))) ||
          (activeCountryCode === 'NG' && entCountry.includes('nigeria')) ||
          (activeCountryCode === 'CM' && (entCountry.includes('cameroun') || entCountry.includes('cameroon'))) ||
          (activeCountryCode === 'DZ' && (entCountry.includes('algérie') || entCountry.includes('algeria'))) ||
          (activeCountryCode === 'TN' && (entCountry.includes('tunisie') || entCountry.includes('tunisia'))) ||
          (activeCountryCode === 'JP' && (entCountry.includes('japon') || entCountry.includes('japan'))) ||
          (activeCountryCode === 'CN' && (entCountry.includes('chine') || entCountry.includes('china')));

        if (!matchesCountry) return false;
      }

      // 2. City & Region match
      if (cleanCityTarget && !cleanCityTarget.includes('toutes')) {
        const matchesCity =
          entCity.includes(cleanCityTarget) ||
          cleanCityTarget.includes(entCity) ||
          entDist.includes(cleanCityTarget) ||
          entAddr.includes(cleanCityTarget);

        return matchesCity;
      }

      return true;
    });

    if (matched.length >= 3) {
      return matched;
    }

    // Dynamic generation for this location so every African & European city has a full catalog of verified businesses
    const { enterprises: generatedEnts } = generateEnterprisesAndProductsForLocation(
      activeCity,
      activeCountryCode,
      countryObj?.name || 'Local',
      countryObj?.currencySymbol || 'FCFA',
      countryObj?.phoneCode || '+221'
    );

    return [...matched, ...generatedEnts];
  };

  // AI Document Contract Generator
  const generateAiDriverContractText = (
    driver: DriverProfile,
    employerData: {
      employerName: string;
      employerPhone: string;
      employerEmail: string;
      employerType: string;
      missionType: string;
      coverageZone: string;
      secretWorkCode?: string;
      specialNotes?: string;
    }
  ): string => {
    const priceObj = getDriverHiringPrice(driver.countryCode || selectedCountryCode);
    const secretCode = employerData.secretWorkCode || 'BFLV@3437';
    const dateStr = new Date().toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const missionLabels: Record<string, string> = {
      livraison_exclusive: 'Attribution & Mise à Disposition Exclusive de Livreur',
      flotte_partagee: 'Intégration en Flotte Partagée & Tournées Prioritaires',
      convoyage_express: 'Convoyage & Courses Express Sécurisées',
      quincaillerie_tech: 'Livraison Spécialisée Matériaux, Métaux & High-Tech',
    };

    const missionTitle = missionLabels[employerData.missionType] || 'Recrutement Professionnel Livreur BFLV';

    return `CONTRAT OFFICIEL D'ATTRIBUTION & DE RECRUTEMENT DE LIVREUR BFLV LIVRAISON
Code d'Ouvrage Sécurisé: ${secretCode} | Horodatage IA: ${dateStr}

ENTRE LES SOUSSIGNÉS:
1. L'EMPLOYEUR / ÉTABLISSEMENT ADHÉRENT:
   Raison Sociale / Nom: ${employerData.employerName}
   Qualité: ${employerData.employerType.toUpperCase()}
   Contact: ${employerData.employerPhone} | Email: ${employerData.employerEmail}
   Zone d'Exercice: ${employerData.coverageZone}

2. LE LIVREUR PROFESSIONNEL ACCRÉDITÉ BFLV:
   Nom & Prénom: ${driver.name}
   Matricule Officiel: ${driver.badgeNumber || 'BFLV-DRV-CERT-01'}
   Téléphone: ${driver.phone} | Ville / Région: ${driver.city} (${driver.country || 'International'})
   Véhicule Homologué: ${driver.vehicleType.toUpperCase()} - ${driver.vehicleNumber || 'Enregistré'}
   Note de Conformité BFLV: ${driver.rating}/5.0 (${driver.totalDeliveries} courses certifiées)

OBJET DU CONTRAT (${missionTitle.toUpperCase()}):
La présente convention formalise l'intégration et la mise en relation opérationnelle du Livreur désigné au profit de l'Employeur, sous l'encadrement technologique et sécuritaire de l'écosystème BFLV Livraison.

CLAUSES CONTRACTUELLES GÉNÉRÉES PAR L'INTELLIGENCE ARTIFICIELLE BFLV:
1. TARIFICATION FORFAITAIRE OFFICIELLE BFLV:
   Le montant forfaitaire de contractualisation et de délivrance des garanties anti-fraude s'élève à ${priceObj.formatted} net.
   La validation s'effectue sous le sceau cryptographique ${secretCode}.

2. GÉOLOCALISATION ET TRAÇABILITÉ TEMPS RÉEL:
   Le Livreur s'engage à activer le suivi satellite 256-bit BFLV lors de chaque prise en charge de colis, assurant la visibilité directe pour l'Employeur et le client final.

3. CONFORMITÉ DES DOCUMENTS ET ASSURANCES:
   Le Livreur atteste sur l'honneur détenir un permis de conduire valide, une assurance professionnelle en règle et une pièce d'identité authentifiée par le module IA Anti-Fraude BFLV.

4. DÉLAIS ET STANDARDS DE QUALITÉ:
   Dans la zone ${employerData.coverageZone}, le Livreur s'engage à un délai moyen de collecte inférieur à 15 minutes et un acheminement soigné des marchandises, colis et repas.

${employerData.specialNotes ? `5. DISPOSITIONS PARTICULIÈRES & DIRECTIVES:\n   ${employerData.specialNotes}\n` : ''}
Fait sous certification numérique par l'Intelligence Artificielle BFLV Livraison.
Direction Générale & Fondateur: Modi Fall
Code Ouvrage Référent: ${secretCode}`;
  };

  // Refine AI Contract with custom prompt instructions
  const refineAiDriverContractWithPrompt = async (
    contractId: string,
    userInstruction: string
  ): Promise<string> => {
    const contract = driverHiringContracts.find((c) => c.id === contractId);
    if (!contract) return 'Contrat introuvable';

    // Simulate instant AI generation enhancement
    const addition = `\n\n--- AMENDMENT VALIDÉ PAR L'INTELLIGENCE ARTIFICIELLE BFLV (${new Date().toLocaleTimeString()}) ---
Instruction spécifique intégrée: "${userInstruction}"
Clauses adaptées: Respect strict des exigences opérationnelles convenues entre les parties sous le code d'ouvrage BFLV@3437. Sceau cryptographique renforcé.`;

    const updatedText = contract.aiContractText + addition;

    setDriverHiringContracts((prev) =>
      prev.map((c) => (c.id === contractId ? { ...c, aiContractText: updatedText } : c))
    );

    showToast('Document contractuel enrichi par l’IA BFLV !');
    return updatedText;
  };

  // Hire Driver action
  const hireDriver = (data: {
    driverId: string;
    employerName: string;
    employerPhone: string;
    employerEmail: string;
    employerType: 'entreprise' | 'particulier' | 'commerce' | 'concessionnaire';
    missionType: 'livraison_exclusive' | 'flotte_partagee' | 'convoyage_express' | 'quincaillerie_tech';
    secretWorkCode?: string;
    coverageZone?: string;
    specialNotes?: string;
  }) => {
    const driver = drivers.find((d) => d.id === data.driverId);
    if (!driver) {
      return { success: false, message: 'Livreur introuvable' };
    }

    const priceObj = getDriverHiringPrice(driver.countryCode || selectedCountryCode);
    const contractNumber = `CTR-BFLV-2026-DRV-3437-${Math.floor(100 + Math.random() * 900)}`;
    const qrVerificationCode = `BFLV-VERIF-${contractNumber}`;
    const antiFraudHash = `0x3437${Math.random().toString(36).substring(2, 12)}${Date.now().toString(16)}`;

    const generatedText = generateAiDriverContractText(driver, {
      employerName: data.employerName,
      employerPhone: data.employerPhone,
      employerEmail: data.employerEmail,
      employerType: data.employerType,
      missionType: data.missionType,
      coverageZone: data.coverageZone || `${driver.city} (${driver.district || 'Centre'})`,
      secretWorkCode: data.secretWorkCode || 'BFLV@3437',
      specialNotes: data.specialNotes,
    });

    const newContract: DriverHiringContract = {
      id: `ctr_${Date.now()}`,
      contractNumber,
      driverId: driver.id,
      driverName: driver.name,
      driverPhone: driver.phone,
      driverCity: driver.city,
      driverCountry: driver.country || selectedCountry.name,
      driverVehicle: `${driver.vehicleType.toUpperCase()} - ${driver.vehicleNumber || 'Immatriculé BFLV'}`,
      driverVehicleNumber: driver.vehicleNumber || 'BFLV-EXP-01',
      employerId: currentUser?.id || `emp_${Date.now()}`,
      employerName: data.employerName,
      employerType: data.employerType,
      employerPhone: data.employerPhone,
      employerEmail: data.employerEmail,
      pricePaid: priceObj.amount,
      currency: priceObj.currencySymbol,
      secretWorkCodeUsed: data.secretWorkCode || 'BFLV@3437',
      aiContractText: generatedText,
      qrVerificationCode,
      antiFraudHash,
      createdAt: new Date().toISOString(),
      status: 'ACTIF_VALIDE',
      missionType: data.missionType,
      coverageZone: data.coverageZone || `${driver.city} (${driver.district || 'Centre'})`,
    };

    setDriverHiringContracts((prev) => [newContract, ...prev]);

    // Update driver status
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driver.id
          ? {
              ...d,
              hiringStatus: 'recrute',
              enterpriseName: `${data.employerName} (Affectation Validée BFLV)`,
            }
          : d
      )
    );

    // Add notification
    addNotification({
      userId: currentUser?.id || 'usr_client_1',
      title: `Livreur Recruté : ${driver.name} (${priceObj.formatted})`,
      message: `Le contrat officiel ${contractNumber} a été scellé avec le code BFLV@3437 et les documents IA sont prêts.`,
      type: 'system',
    });

    showToast(`Livreur ${driver.name} recruté avec succès (${priceObj.formatted}) !`);
    return { success: true, contract: newContract, message: 'Recrutement et contrat IA validés !' };
  };

  // Enterprise Driver Fleet Management Handlers
  const toggleDriverAvailability = (driverId: string) => {
    setDrivers((prev) =>
      prev.map((d) => {
        if (d.id === driverId) {
          const nextState = !d.isAvailable;
          const nowStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
          return {
            ...d,
            isAvailable: nextState,
            lastActiveDate: nextState ? `En service (${nowStr})` : `Hors service (${nowStr})`,
          };
        }
        return d;
      })
    );
  };

  const setDriverAvailability = (driverId: string, isAvailable: boolean) => {
    setDrivers((prev) =>
      prev.map((d) => {
        if (d.id === driverId) {
          const nowStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
          return {
            ...d,
            isAvailable,
            lastActiveDate: isAvailable ? `En service (${nowStr})` : `Hors service (${nowStr})`,
          };
        }
        return d;
      })
    );
  };

  const assignDriverToEnterprise = (driverId: string, enterpriseId: string, enterpriseName?: string) => {
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driverId
          ? {
              ...d,
              enterpriseId,
              enterpriseName: enterpriseName || d.enterpriseName,
              hiringStatus: 'recrute',
            }
          : d
      )
    );
    showToast('Livreur assigné à votre équipe d’entreprise avec succès !');
  };

  const addDriverToEnterprise = (data: {
    name: string;
    phone: string;
    vehicleType: 'moto' | 'voiture' | 'velo' | 'utilitaire' | 'scooter';
    vehicleNumber?: string;
    enterpriseId: string;
    enterpriseName: string;
    avatar?: string;
    district?: string;
    city?: string;
  }): DriverProfile => {
    const newId = `drv_ent_${Date.now()}`;
    const nowStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const newDriver: DriverProfile = {
      id: newId,
      userId: `usr_drv_${Date.now()}`,
      name: data.name,
      phone: data.phone,
      city: data.city || selectedCity || 'Dakar',
      district: data.district || 'Centre Commercial',
      country: selectedCountry.name,
      countryCode: selectedCountry.code,
      vehicleType: data.vehicleType,
      vehicleNumber: data.vehicleNumber || `DK-${Math.floor(1000 + Math.random() * 8999)}-BF`,
      isVerified: true,
      isAvailable: true,
      rating: 5.0,
      totalDeliveries: 0,
      earningsToday: 0,
      avatar: data.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      enterpriseId: data.enterpriseId,
      enterpriseName: data.enterpriseName,
      hiringPrice: 5300,
      hiringStatus: 'recrute',
      idCardVerified: true,
      drivingLicenseVerified: true,
      criminalRecordChecked: true,
      experienceYears: 2,
      languages: ['Français', 'Wolof'],
      specialties: ['Livraison Dédiée Entreprise'],
      badgeNumber: `BFLV-DRV-${selectedCountry.code}-${Math.floor(100 + Math.random() * 900)}`,
      punctualityRate: 100,
      successDeliveryRate: 100,
      lastActiveDate: `En service (${nowStr})`,
    };

    setDrivers((prev) => [newDriver, ...prev]);
    showToast(`Nouveau livreur ${newDriver.name} ajouté à votre équipe !`);
    return newDriver;
  };

  const removeDriverFromEnterprise = (driverId: string) => {
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driverId
          ? {
              ...d,
              enterpriseId: undefined,
              enterpriseName: undefined,
              hiringStatus: 'disponible',
            }
          : d
      )
    );
    showToast('Livreur retiré de la flotte dédiée de votre établissement.');
  };

  // Driver operations & Profile matching
  const currentDriver =
    (currentUser?.role === 'livreur'
      ? drivers.find((d) => d.userId === currentUser.id || d.id === currentUser.driverId || (currentUser.name && d.name.toLowerCase() === currentUser.name.toLowerCase())) || drivers[0]
      : drivers[0]) || null;

  const acceptDeliveryMission = (orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              driverId: currentDriver?.id || 'drv_1',
              driverName: currentDriver?.name || 'Moussa Sow',
              driverPhone: currentDriver?.phone || '+221 78 456 12 34',
              status: 'recuperee',
              updatedAt: new Date().toISOString(),
            }
          : ord
      )
    );
    setSelectedOrderId(orderId);
    navigateTo('driver_space');
    showToast('Mission de livraison acceptée avec succès !');
  };

  // Driver Reviews & Evaluation Handlers
  const addDriverReview = (reviewData: Omit<DriverReview, 'id' | 'createdAt'>) => {
    const newId = `rev_${Date.now()}`;
    const newReview: DriverReview = {
      ...reviewData,
      id: newId,
      createdAt: new Date().toISOString(),
      isVerifiedDelivery: true,
      moderationStatus: 'VALIDE',
    };

    // 1. Add to driverReviews
    setDriverReviews((prev) => [newReview, ...prev]);

    // 2. Mark order as rated
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === reviewData.orderId
          ? {
              ...ord,
              driverRating: reviewData.rating,
              driverComment: reviewData.comment,
              driverRatingTags: reviewData.positiveTags,
              isRatedByClient: true,
              ratedAt: new Date().toISOString(),
            }
          : ord
      )
    );

    // 3. Recalculate Driver Average Rating & Stats
    const allMatchingReviews = [newReview, ...driverReviews.filter((r) => r.driverId === reviewData.driverId && r.moderationStatus === 'VALIDE')];
    const totalScore = allMatchingReviews.reduce((sum, r) => sum + r.rating, 0);
    const calculatedAvg = Number((totalScore / allMatchingReviews.length).toFixed(2));
    const countFiveStars = allMatchingReviews.filter((r) => r.rating >= 4.5).length;

    setDrivers((prev) =>
      prev.map((d) => {
        if (d.id === reviewData.driverId) {
          const newDeliveriesCount = (d.totalDeliveries || 0) + 1;
          const newRating = calculatedAvg;

          // Dynamically check and update badges
          const updatedBadges = (d.badges || INITIAL_DRIVER_BADGES).map((b) => {
            if (b.id === 'excellent_livreur' && newDeliveriesCount >= 10 && newRating >= 4.7) {
              return { ...b, isUnlocked: true, unlockedAt: b.unlockedAt || new Date().toISOString() };
            }
            if (b.id === 'tres_apprecie' && countFiveStars >= 5) {
              return { ...b, isUnlocked: true, unlockedAt: b.unlockedAt || new Date().toISOString() };
            }
            if (b.id === 'livraison_rapide') {
              return { ...b, isUnlocked: true, unlockedAt: b.unlockedAt || new Date().toISOString() };
            }
            if (b.id === 'cinq_etoiles' && newRating >= 4.9 && newDeliveriesCount >= 15) {
              return { ...b, isUnlocked: true, unlockedAt: b.unlockedAt || new Date().toISOString() };
            }
            return b;
          });

          return {
            ...d,
            rating: newRating,
            totalDeliveries: newDeliveriesCount,
            badges: updatedBadges,
          };
        }
        return d;
      })
    );

    // 4. Notify Driver privately in their dashboard
    const matchingDriver = drivers.find((d) => d.id === reviewData.driverId);
    if (matchingDriver) {
      addNotification({
        userId: matchingDriver.userId || 'usr_driver_1',
        title: `⭐ Nouvelle évaluation reçue : ${reviewData.rating.toFixed(1)}/5 !`,
        message: reviewData.comment
          ? `« ${reviewData.comment} » — Client : ${reviewData.clientName} (Course #${reviewData.orderNumber})`
          : `Note de ${reviewData.rating.toFixed(1)}/5 étoiles attribuée par ${reviewData.clientName}. Bravo pour votre professionnalisme !`,
        type: 'delivery',
        orderId: reviewData.orderId,
      });
    }
  };

  const moderateDriverReview = (reviewId: string, status: 'VALIDE' | 'EN_MODERATION' | 'REJETE') => {
    setDriverReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, moderationStatus: status } : r))
    );
    showToast(`Statut de modération mis à jour : ${status}`);
  };

  const deleteDriverReview = (reviewId: string) => {
    setDriverReviews((prev) => prev.filter((r) => r.id !== reviewId));
    showToast('Avis supprimé par l’administration');
  };

  const getDriverReviews = (driverId: string) => {
    return driverReviews.filter((r) => r.driverId === driverId || (!driverId && r.driverId === 'drv_1'));
  };

  const getDriverBadges = (driverId: string) => {
    const drv = drivers.find((d) => d.id === driverId) || drivers[0];
    return drv?.badges || INITIAL_DRIVER_BADGES;
  };

  // Enterprise Reviews Methods
  const addEnterpriseReview = (reviewData: Omit<EnterpriseReview, 'id' | 'createdAt'>) => {
    const newId = `ent_rev_${Date.now()}`;
    const newReview: EnterpriseReview = {
      ...reviewData,
      id: newId,
      createdAt: new Date().toISOString(),
      isVerifiedPurchase: true,
    };

    setEnterpriseReviews((prev) => [newReview, ...prev]);

    // Recalculate enterprise rating
    const matchingReviews = [newReview, ...enterpriseReviews.filter((r) => r.enterpriseId === reviewData.enterpriseId)];
    const totalRating = matchingReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = Number((totalRating / matchingReviews.length).toFixed(1));

    setEnterprises((prev) =>
      prev.map((ent) =>
        ent.id === reviewData.enterpriseId
          ? {
              ...ent,
              rating: avgRating,
              reviewCount: matchingReviews.length,
            }
          : ent
      )
    );

    // Notify vendor
    const ent = enterprises.find((e) => e.id === reviewData.enterpriseId);
    if (ent) {
      addNotification({
        userId: ent.ownerId || 'usr_vendor_1',
        title: `⭐ Nouvel avis reçu pour ${ent.name} (${reviewData.rating}/5)`,
        message: reviewData.comment
          ? `« ${reviewData.comment} » — Client : ${reviewData.clientName}`
          : `Note de ${reviewData.rating}/5 attribuée par ${reviewData.clientName}.`,
        type: 'order',
        orderId: reviewData.orderId,
      });
    }

    showToast(`⭐ Votre avis sur ${reviewData.enterpriseName} a été publié avec succès !`);
  };

  const respondToEnterpriseReview = (reviewId: string, responseComment: string) => {
    setEnterpriseReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              responseFromVendor: {
                comment: responseComment,
                respondedAt: new Date().toISOString(),
              },
            }
          : r
      )
    );
    showToast('Réponse officielle de l’entreprise publiée !');
  };

  const getEnterpriseReviews = (enterpriseId: string) => {
    return enterpriseReviews.filter((r) => r.enterpriseId === enterpriseId);
  };

  const requestDriverPayoutWave = (
    driverId: string,
    amount: number,
    phone: string
  ): { success: boolean; message: string; reference?: string } => {
    const ref = `WAVE-DRV-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    
    // Add transaction notification
    addNotification({
      userId: currentUser?.id || 'usr_driver_1',
      title: `💸 Virement Wave demandé (${amount.toLocaleString()} FCFA)`,
      message: `Votre demande de transfert immédiat vers ${phone} est en cours de traitement. Réf : ${ref}`,
      type: 'system',
    });

    showToast(`Virement Wave de ${amount.toLocaleString()} FCFA initié vers ${phone} !`);
    return { success: true, message: 'Transfert Wave validé avec succès', reference: ref };
  };

  // Notifications
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'> & { read?: boolean }) => {
    const newN: NotificationItem = {
      ...notif,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: 'À l’instant',
      read: notif.read ?? false,
    };
    setNotifications((prev) => [newN, ...prev]);
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  // Push Notifications & Real-Time Alerts Methods
  const updatePushPreferences = (prefs: Partial<PushNotificationPreferences>) => {
    setPushPreferences((prev) => ({ ...prev, ...prefs }));
    showToast('Préférences de notifications mises à jour');
  };

  const requestPushPermission = async (): Promise<boolean> => {
    const perm = await requestBrowserNotificationPermission();
    const granted = perm === 'granted';
    setPushPreferences((prev) => ({
      ...prev,
      browserPushEnabled: granted,
    }));
    if (granted) {
      showToast('🔔 Notifications push activées avec succès !');
    } else if (perm === 'denied') {
      showToast('⚠️ Notifications bloquées par les règles du navigateur.');
    }
    return granted;
  };

  const dismissPushToast = () => {
    setActivePushToast(null);
  };

  const triggerPushNotification = (params: {
    title: string;
    message: string;
    type?: 'order' | 'delivery' | 'promo' | 'system' | 'bflv_team';
    orderId?: string;
    senderName?: string;
    actionLabel?: string;
    actionScreen?: string;
    autoDismissMs?: number;
  }) => {
    const type = params.type || 'delivery';

    // Respect user preferences
    if (type === 'delivery' && !pushPreferences.deliveryStatusAlerts) return;
    if (type === 'bflv_team' && !pushPreferences.bflvTeamMessages) return;

    // 1. Play Synthesized Web Audio Chime (instant, zero network lag)
    if (pushPreferences.soundEnabled) {
      playPushNotificationSound(type);
    }

    // 2. Mobile Device Vibration
    if (pushPreferences.vibrationEnabled) {
      triggerDeviceVibration(type === 'delivery' ? [140, 70, 140] : [100, 50, 100]);
    }

    // 3. Native Browser Push Notification
    if (pushPreferences.browserPushEnabled) {
      sendBrowserPushNotification({
        title: params.title,
        body: params.message,
        tag: `bflv-${Date.now()}`,
        onClick: () => {
          if (type === 'bflv_team') {
            setIsBflvTeamChatOpen(true);
          } else if (params.orderId) {
            setSelectedOrderId(params.orderId);
            navigateTo('order_tracking');
          }
        },
      });
    }

    // 4. In-App Floating Push Toast
    setActivePushToast({
      id: `push_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: params.title,
      message: params.message,
      type,
      orderId: params.orderId,
      senderName: params.senderName,
      actionLabel: params.actionLabel,
      actionScreen: params.actionScreen,
      timestamp: 'À l’instant',
      autoDismissMs: params.autoDismissMs || 6500,
    });

    // 5. Save in notifications repository
    addNotification({
      userId: currentUser?.id || 'guest',
      title: params.title,
      message: params.message,
      type,
      orderId: params.orderId,
      senderName: params.senderName,
      actionLabel: params.actionLabel,
      actionScreen: params.actionScreen,
    });
  };

  const simulateBflvTeamIncomingMessage = (customText?: string) => {
    const template =
      BFLV_TEAM_MESSAGE_TEMPLATES[
        Math.floor(Math.random() * BFLV_TEAM_MESSAGE_TEMPLATES.length)
      ];
    const senderName = template.senderName;
    const avatar = template.avatar;
    const text = customText || template.text;

    const newMsg: BflvTeamMessage = {
      id: `bflv_team_msg_${Date.now()}`,
      sender: 'bflv_team',
      senderName,
      avatar,
      text,
      timestamp: new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setBflvTeamMessages((prev) => [...prev, newMsg]);

    triggerPushNotification({
      title: `🎧 ${senderName}`,
      message: text,
      type: 'bflv_team',
      senderName,
      actionLabel: 'Répondre',
    });
  };

  const sendBflvTeamMessage = (text: string, orderId?: string) => {
    const userMsg: BflvTeamMessage = {
      id: `user_msg_${Date.now()}`,
      sender: 'user',
      senderName: currentUser?.name || 'Client BFLV',
      text,
      timestamp: new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      orderId,
    };

    setBflvTeamMessages((prev) => [...prev, userMsg]);

    // Simulate intelligent prompt response from BFLV operations team after 1.8s
    setTimeout(() => {
      simulateBflvTeamIncomingMessage(
        'Message bien reçu par le centre d’opérations BFLV ! Nous prenons immédiatement en compte votre consigne pour votre livraison.'
      );
    }, 1800);
  };

  // Admin & Security
  const toggleEnterpriseStatus = (enterpriseId: string) => {
    setEnterprises((prev) =>
      prev.map((e) =>
        e.id === enterpriseId
          ? { ...e, isOpen: !e.isOpen }
          : e
      )
    );
    showToast('Statut de l’entreprise modifié');
  };

  const updateEnterpriseStatus = (enterpriseId: string, isOpen: boolean) => {
    setEnterprises((prev) =>
      prev.map((e) =>
        e.id === enterpriseId
          ? { ...e, isOpen }
          : e
      )
    );
    showToast(isOpen ? 'Entreprise ouverte aux commandes' : 'Entreprise fermée');
  };

  const toggleUserStatus = (userId: string) => {
    setAllUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, isVerified: !u.isVerified } : u
      )
    );
    showToast('Statut utilisateur mis à jour');
  };

  const resolveSecurityAlert = (alertId: string, action: string) => {
    setSecurityAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, status: 'RÉSOLU', actionTaken: action } : a
      )
    );
    showToast('Alerte de sécurité résolue');
  };

  // 1. LIVRAISON GROUPÉE (Smart Batch Routing)
  const createOrOptimizeGroupedRoute = (orderIds: string[]): GroupedDeliveryRoute => {
    const targetOrders = orders.filter((o) => orderIds.includes(o.id));
    const routeId = `route_${Date.now()}`;
    const stops: GroupedStop[] = [];

    targetOrders.forEach((ord, idx) => {
      // Pickup stop
      stops.push({
        id: `stop_pick_${ord.id}`,
        orderId: ord.id,
        stopType: 'pickup',
        locationName: ord.enterpriseName,
        address: ord.enterpriseAddress,
        clientName: ord.clientName,
        clientPhone: ord.clientPhone,
        status: 'en_attente',
        estimatedArrival: `1${idx + 1}:15`,
        coordinates: ord.coordinates.enterprise,
      });
      // Dropoff stop
      stops.push({
        id: `stop_del_${ord.id}`,
        orderId: ord.id,
        stopType: 'dropoff',
        locationName: ord.clientName,
        address: `${ord.deliveryAddress.district}, ${ord.deliveryAddress.street}`,
        clientName: ord.clientName,
        clientPhone: ord.clientPhone,
        status: 'en_attente',
        estimatedArrival: `1${idx + 1}:35`,
        coordinates: ord.coordinates.client,
      });
    });

    const isEur = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(selectedCountry.name);
    const totalReward = targetOrders.reduce((sum, o) => sum + (o.deliveryFee || (isEur ? 3.5 : 1500)), 0) + (isEur ? 2.5 : 1000);

    const newRoute: GroupedDeliveryRoute = {
      id: routeId,
      routeName: `Itinéraire Groupé Optimisé #${Math.floor(100 + Math.random() * 900)}`,
      status: 'en_cours',
      ordersCount: targetOrders.length,
      orderIds,
      estimatedTotalDistanceKm: Number((4.5 + targetOrders.length * 2.1).toFixed(1)),
      estimatedTotalDurationMin: 20 + targetOrders.length * 12,
      carbonSavingsGrams: 420 * targetOrders.length,
      batchEarningsReward: totalReward,
      stops,
      driverId: currentDriver?.id || 'drv_1',
      driverName: currentDriver?.name || 'Moussa Sow',
      createdAt: new Date().toISOString(),
    };

    setGroupedRoutes((prev) => [newRoute, ...prev]);
    showToast(`🚀 Itinéraire groupé de ${targetOrders.length} commandes généré et optimisé !`);
    return newRoute;
  };

  const acceptGroupedRoute = (routeId: string, driverId: string) => {
    const driver = drivers.find((d) => d.id === driverId) || currentDriver;
    setGroupedRoutes((prev) =>
      prev.map((r) =>
        r.id === routeId ? { ...r, driverId, driverName: driver?.name, status: 'en_cours' } : r
      )
    );
    showToast('Mission d’itinéraire groupé acceptée avec succès !');
  };

  const completeGroupedStop = (routeId: string, stopId: string) => {
    setGroupedRoutes((prev) =>
      prev.map((r) => {
        if (r.id === routeId) {
          const updatedStops = r.stops.map((s) =>
            s.id === stopId ? { ...s, status: 'complete' as const } : s
          );
          const matchingStop = r.stops.find((s) => s.id === stopId);
          if (matchingStop && matchingStop.stopType === 'dropoff') {
            advanceOrderStatus(matchingStop.orderId, 'livree');
          } else if (matchingStop && matchingStop.stopType === 'pickup') {
            advanceOrderStatus(matchingStop.orderId, 'recuperee');
          }
          const allDone = updatedStops.every((s) => s.status === 'complete');
          return {
            ...r,
            stops: updatedStops,
            status: allDone ? 'complete' : r.status,
          };
        }
        return r;
      })
    );
    showToast('Étape de l’itinéraire validée !');
  };

  // ==========================================
  // 2. GESTION DE FLOTTE BFLV & ATTRIBUTION INTELLIGENTE (Smart Dispatch & Fleet Engine)
  // ==========================================

  const addVehicle = (vehicleData: Omit<BflvVehicle, 'id'>) => {
    const newVehicle: BflvVehicle = {
      ...vehicleData,
      id: `veh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };
    setBflvVehicles((prev) => [newVehicle, ...prev]);
    showToast(`Véhicule ${newVehicle.vehicleCode} ajouté à la flotte BFLV.`);
  };

  const updateVehicle = (vehicle: BflvVehicle) => {
    setBflvVehicles((prev) => prev.map((v) => (v.id === vehicle.id ? vehicle : v)));
    showToast(`Véhicule ${vehicle.vehicleCode} mis à jour.`);
  };

  const deleteVehicle = (vehicleId: string) => {
    setBflvVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    showToast('Véhicule retiré de la flotte BFLV.');
  };

  const assignDriverToVehicle = (vehicleId: string, driverId: string | null) => {
    const driver = driverId ? drivers.find((d) => d.id === driverId) : null;
    const vehicle = bflvVehicles.find((v) => v.id === vehicleId);
    
    setBflvVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              assignedDriverId: driverId || undefined,
              assignedDriverName: driver?.name || undefined,
              assignedDriverPhone: driver?.phone || undefined,
            }
          : v
      )
    );

    if (driverId && driver) {
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === driverId
            ? {
                ...d,
                assignedBflvVehicleId: vehicleId,
                assignedBflvVehicleCode: vehicle?.vehicleCode,
                assignedBflvVehicleType: vehicle?.type,
              }
            : d
        )
      );
    }
    showToast(driver ? `Livreur ${driver.name} assigné au véhicule !` : 'Véhicule libéré.');
  };

  const updateVehicleStatus = (vehicleId: string, status: BflvVehicleStatus) => {
    setBflvVehicles((prev) => prev.map((v) => (v.id === vehicleId ? { ...v, status } : v)));
    showToast(`Statut du véhicule mis à jour : ${status.toUpperCase()}`);
  };

  const logVehicleMaintenance = (vehicleId: string, notes: string, nextDate: string) => {
    setBflvVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              maintenanceNotes: notes,
              nextMaintenanceDate: nextDate,
              lastMaintenanceDate: new Date().toISOString().split('T')[0],
              status: 'disponible',
            }
          : v
      )
    );
    showToast('Entretien du véhicule enregistré avec succès !');
  };

  // Moteur d'attribution intelligente (10 critères pondérés)
  const calculateSmartDriverScore = (
    driver: DriverProfile,
    order: Order,
    vehicle?: BflvVehicle
  ) => {
    // 1. Distance GPS jusqu'à l'entreprise
    const isSameDistrict =
      driver.district &&
      order.deliveryAddress.district &&
      driver.district.toLowerCase() === order.deliveryAddress.district.toLowerCase();
    const isSameCity = driver.city.toLowerCase() === order.deliveryAddress.city.toLowerCase();
    const distanceScore = isSameDistrict ? 98 : isSameCity ? 86 : 65;

    // 2. Temps estimé pour rejoindre l'entreprise (ETA Pickup)
    const pickupEtaScore = isSameDistrict ? 96 : isSameCity ? 84 : 60;

    // 3. Destination de la commande / itinéraire optimal
    const dropoffEtaScore = 95;

    // 4. Charge de travail active / missions déjà attribuées
    const activeDriverOrders = orders.filter(
      (o) =>
        o.driverId === driver.id &&
        o.status !== 'livree' &&
        o.status !== 'annulee'
    ).length;
    const workloadScore = activeDriverOrders === 0 ? 100 : activeDriverOrders === 1 ? 75 : 40;

    // 5. Véhicule adapté et disponible dans la flotte BFLV
    const assignedVeh =
      vehicle ||
      bflvVehicles.find((v) => v.assignedDriverId === driver.id) ||
      bflvVehicles.find((v) => v.status === 'disponible' && v.type === (driver.vehicleType as any)) ||
      bflvVehicles[0];

    const orderWeight = order.packageWeightKg || Math.max(1.2, order.items.length * 0.8);
    const vehicleMaxCap = assignedVeh?.maxWeightKg || 25;
    const vehicleSuitabilityScore = vehicleMaxCap >= orderWeight ? 98 : 45;

    // 6. Capacité de chargement nécessaire
    const capacityScore = Math.min(100, Math.round((vehicleMaxCap / Math.max(1, orderWeight)) * 25));

    // 7. Heure prévue de livraison / Urgence & priorité
    const urgencyScore = 96;

    // 8. Circulation et fluidité de trajet en temps réel
    const trafficScore = 92;

    // 9. Rayon / Zone d'action habituelle
    const zoneScore = isSameDistrict ? 99 : isSameCity ? 88 : 60;

    // 10. Fiabilité professionnelle, Note ⭐ et taux de ponctualité
    const punctuality = driver.punctualityRate || 98;
    const ratingScore = Math.round((driver.rating / 5) * 100);
    const historicalPunctualityScore = Math.round((punctuality + ratingScore) / 2);

    // Score global calculé selon la pondération BFLV
    const weightedScore = Math.min(
      100,
      Math.max(
        30,
        Math.round(
          distanceScore * 0.18 +
            pickupEtaScore * 0.12 +
            dropoffEtaScore * 0.08 +
            workloadScore * 0.12 +
            vehicleSuitabilityScore * 0.15 +
            capacityScore * 0.08 +
            urgencyScore * 0.05 +
            trafficScore * 0.07 +
            zoneScore * 0.05 +
            historicalPunctualityScore * 0.10
        )
      )
    );

    const criteria: SmartDispatchCriteria = {
      distanceScore,
      pickupEtaScore,
      dropoffEtaScore,
      workloadScore,
      vehicleSuitabilityScore,
      capacityScore,
      urgencyScore,
      trafficScore,
      zoneScore,
      historicalPunctualityScore,
    };

    return { score: weightedScore, criteria, suitableVehicle: assignedVeh };
  };

  const triggerAutoDispatchForOrder = (orderId: string): DriverDispatchOffer | null => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;

    // Filter available drivers
    const availablePool = drivers.filter((d) => d.isAvailable !== false);
    const pool = availablePool.length > 0 ? availablePool : drivers;

    // Score all candidate drivers
    const scoredDrivers = pool.map((drv) => {
      const { score, criteria, suitableVehicle } = calculateSmartDriverScore(drv, order);
      return { driver: drv, score, criteria, suitableVehicle };
    });

    scoredDrivers.sort((a, b) => b.score - a.score);
    const bestMatch = scoredDrivers[0];
    if (!bestMatch) return null;

    const offerId = `disp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const payout = Math.round((order.deliveryFee || 1500) * 0.85);
    const weight = order.packageWeightKg || Math.max(1.2, order.items.length * 0.8);

    const offer: DriverDispatchOffer = {
      id: offerId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      driverId: bestMatch.driver.id,
      driverName: bestMatch.driver.name,
      driverPhone: bestMatch.driver.phone,
      enterpriseName: order.enterpriseName,
      enterpriseAddress: order.enterpriseAddress,
      deliveryDistrict: order.deliveryAddress.district,
      clientName: order.clientName,
      clientPhone: order.clientPhone,
      packageWeightKg: weight,
      packageVolumeM3: 0.04 * Math.max(1, order.items.length),
      packageCount: order.items.reduce((sum, it) => sum + it.quantity, 0),
      assignedVehicleId: bestMatch.suitableVehicle?.id,
      assignedVehicleCode: bestMatch.suitableVehicle?.vehicleCode,
      assignedVehicleType: bestMatch.suitableVehicle?.type,
      assignedVehicleModel: bestMatch.suitableVehicle?.model,
      distanceKm: 3.4,
      estimatedDurationMin: 18,
      driverPayout: payout,
      currency: order.currency || selectedCountry.currencySymbol,
      matchScore: bestMatch.score,
      matchCriteria: bestMatch.criteria,
      status: 'en_attente',
      expiresAt: new Date(Date.now() + 60000).toISOString(),
      createdAt: new Date().toISOString(),
    };

    setDispatchOffers((prev) => [offer, ...prev]);
    setActiveDispatchProposal(offer);

    // Update order with attribution metadata
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              driverId: bestMatch.driver.id,
              driverName: bestMatch.driver.name,
              driverPhone: bestMatch.driver.phone,
              driverVehicle: bestMatch.suitableVehicle?.model || bestMatch.driver.vehicleType,
              assignedVehicleId: bestMatch.suitableVehicle?.id,
              assignedVehicleCode: bestMatch.suitableVehicle?.vehicleCode,
              assignedVehicleType: bestMatch.suitableVehicle?.type,
              assignedVehicleModel: bestMatch.suitableVehicle?.model,
              packageWeightKg: weight,
              dispatchStatus: 'en_attente_attribution',
              status: o.status === 'recue' ? 'prete' : o.status,
              statusHistory: [
                ...(o.statusHistory || []),
                {
                  status: 'prete',
                  timestamp: new Date().toISOString(),
                  label: 'Attribution intelligente BFLV déclenchée',
                  actor: 'bflv_ia_dispatch',
                  note: `Livreur optimal sélectionné : ${bestMatch.driver.name} (Score IA : ${bestMatch.score}% | Véhicule : ${bestMatch.suitableVehicle?.vehicleCode || 'Flotte BFLV'})`,
                },
              ],
            }
          : o
      )
    );

    addNotification({
      userId: bestMatch.driver.userId || bestMatch.driver.id,
      title: `⚡ Course BFLV attribuée #${order.orderNumber}`,
      message: `Rémunération ${payout} ${order.currency || 'FCFA'} chez ${order.enterpriseName} vers ${order.deliveryAddress.district}.`,
      type: 'delivery',
      orderId: order.id,
    });

    return offer;
  };

  const manualDispatchOrder = (orderId: string, driverId: string, vehicleId?: string) => {
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return;
    const vehicle =
      (vehicleId ? bflvVehicles.find((v) => v.id === vehicleId) : null) ||
      bflvVehicles.find((v) => v.assignedDriverId === driverId) ||
      bflvVehicles[0];

    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              driverId: driver.id,
              driverName: driver.name,
              driverPhone: driver.phone,
              driverVehicle: vehicle?.model || driver.vehicleType,
              assignedVehicleId: vehicle?.id,
              assignedVehicleCode: vehicle?.vehicleCode,
              assignedVehicleType: vehicle?.type,
              assignedVehicleModel: vehicle?.model,
              status: 'attribuee',
              dispatchStatus: 'attribue',
              updatedAt: new Date().toISOString(),
              statusHistory: [
                ...(ord.statusHistory || []),
                {
                  status: 'attribuee',
                  timestamp: new Date().toISOString(),
                  label: 'Attribution manuelle par Administrateur BFLV',
                  actor: 'admin',
                  note: `Assigné manuellement à ${driver.name} (${vehicle?.vehicleCode || 'Flotte BFLV'})`,
                },
              ],
            }
          : ord
      )
    );

    addNotification({
      userId: driver.userId || driver.id,
      title: `📦 Course assignée manuellement #${orderId}`,
      message: `L'administrateur BFLV vous a assigné une livraison.`,
      type: 'delivery',
      orderId,
    });

    showToast(`Commande assignée manuellement à ${driver.name} avec succès.`);
  };

  const generateSmartDriverProposal = (orderId: string): DriverDispatchOffer | null => {
    return triggerAutoDispatchForOrder(orderId);
  };

  const respondToDispatchOffer = (offerId: string, accept: boolean, declineReason?: string) => {
    const offer = dispatchOffers.find((o) => o.id === offerId);
    if (!offer) return;

    setDispatchOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? {
              ...o,
              status: accept ? 'acceptee' : 'refusee',
              declineReason: !accept ? declineReason : undefined,
            }
          : o
      )
    );
    setActiveDispatchProposal(null);

    if (accept) {
      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === offer.orderId
            ? {
                ...ord,
                driverId: offer.driverId,
                driverName: offer.driverName,
                driverPhone: offer.driverPhone,
                driverVehicle: offer.assignedVehicleModel || ord.driverVehicle,
                assignedVehicleId: offer.assignedVehicleId,
                assignedVehicleCode: offer.assignedVehicleCode,
                assignedVehicleType: offer.assignedVehicleType,
                assignedVehicleModel: offer.assignedVehicleModel,
                status: 'attribuee',
                dispatchStatus: 'attribue',
                updatedAt: new Date().toISOString(),
                statusHistory: [
                  ...(ord.statusHistory || []),
                  {
                    status: 'attribuee',
                    timestamp: new Date().toISOString(),
                    label: 'Mission acceptée par le livreur BFLV',
                    actor: 'livreur',
                    note: `${offer.driverName} a validé la prise en charge avec le véhicule ${offer.assignedVehicleCode || 'BFLV'}.`,
                  },
                ],
              }
            : ord
        )
      );
      showToast(`Mission #${offer.orderNumber} acceptée avec succès !`);
    } else {
      // Re-dispatch if declined
      showToast(
        `Mission refusée (${declineReason || 'Indisponible'}). Transmission automatique au prochain livreur...`
      );
      setTimeout(() => {
        triggerAutoDispatchForOrder(offer.orderId);
      }, 500);
    }
  };

  // 3. LIVRAISON MULTI-ENTREPRISES VENDOR STATUS
  const updateVendorStatus = (
    orderId: string,
    enterpriseId: string,
    status: 'recue' | 'preparee' | 'recuperee' | 'livree'
  ) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const breakdown = ord.multiEnterpriseBreakdown || [];
          const updatedBreakdown = breakdown.map((b) =>
            b.enterpriseId === enterpriseId ? { ...b, status } : b
          );
          const allVendorsReady =
            updatedBreakdown.length > 0 &&
            updatedBreakdown.every(
              (b) => b.status === 'preparee' || b.status === 'recuperee' || b.status === 'livree'
            );
          return {
            ...ord,
            multiEnterpriseBreakdown: updatedBreakdown,
            status: allVendorsReady && ord.status === 'recue' ? 'preparee' : ord.status,
            updatedAt: new Date().toISOString(),
          };
        }
        return ord;
      })
    );
    showToast(`Statut de préparation mis à jour pour votre boutique`);
  };

  // 4. PORTEFEUILLE BFLV (Digital Wallet)
  const topUpWallet = (amount: number, method: string): boolean => {
    if (amount <= 0) {
      showToast('Montant de rechargement invalide');
      return false;
    }
    const tx: WalletTransaction = {
      id: `wtx_${Date.now()}`,
      type: 'rechargement',
      amount,
      date: new Date().toISOString(),
      status: 'complete',
      reference: `TOPUP-${Date.now().toString(36).toUpperCase()}`,
      description: `Rechargement portefeuille via ${method}`,
      paymentMethodUsed: method,
    };
    setWallet((prev) => ({
      ...prev,
      balance: prev.balance + amount,
      transactions: [tx, ...prev.transactions],
    }));
    showToast(`Portefeuille rechargé avec succès : +${amount.toLocaleString()} ${wallet.currency}`);
    return true;
  };

  const payWithWallet = (amount: number, orderId?: string, description?: string): boolean => {
    const availableFunds = wallet.balance + (wallet.promotionalCredits || 0);
    if (amount > availableFunds) {
      showToast('Solde du portefeuille BFLV insuffisant');
      return false;
    }

    let promoUsed = 0;
    let balanceUsed = amount;
    if (wallet.promotionalCredits > 0) {
      promoUsed = Math.min(wallet.promotionalCredits, amount);
      balanceUsed = amount - promoUsed;
    }

    const cashbackRate = bflvPlusSubscription.isActive ? 0.1 : 0.05;
    const earnedCashback = Math.round(amount * cashbackRate);

    const tx: WalletTransaction = {
      id: `wtx_${Date.now()}`,
      type: 'paiement_commande',
      amount: -amount,
      date: new Date().toISOString(),
      status: 'complete',
      reference: `PAY-${Date.now().toString(36).toUpperCase()}`,
      description: description || `Paiement commande BFLV`,
      orderId,
    };

    const cashbackTx: WalletTransaction = {
      id: `wtx_cb_${Date.now()}`,
      type: 'cashback',
      amount: earnedCashback,
      date: new Date().toISOString(),
      status: 'complete',
      reference: `CB-${Date.now().toString(36).toUpperCase()}`,
      description: `Cashback BFLV (${Math.round(cashbackRate * 100)}%) sur commande`,
      orderId,
    };

    setWallet((prev) => ({
      ...prev,
      balance: prev.balance - balanceUsed + earnedCashback,
      promotionalCredits: prev.promotionalCredits - promoUsed,
      totalCashbackEarned: prev.totalCashbackEarned + earnedCashback,
      transactions: [tx, cashbackTx, ...prev.transactions],
    }));

    showToast(`Paiement de ${amount.toLocaleString()} ${wallet.currency} validé (+${earnedCashback} ${wallet.currency} cashback reçu !)`);
    return true;
  };

  const refundToWallet = (amount: number, orderId: string, reason: string) => {
    const tx: WalletTransaction = {
      id: `wtx_ref_${Date.now()}`,
      type: 'remboursement',
      amount,
      date: new Date().toISOString(),
      status: 'complete',
      reference: `REF-${Date.now().toString(36).toUpperCase()}`,
      description: `Remboursement commande #${orderId} : ${reason}`,
      orderId,
    };

    setWallet((prev) => ({
      ...prev,
      balance: prev.balance + amount,
      transactions: [tx, ...prev.transactions],
    }));

    addNotification({
      userId: currentUser?.id || 'all',
      title: 'Remboursement crédité 💰',
      message: `${amount.toLocaleString()} ${wallet.currency} ont été recrédités sur votre Portefeuille BFLV.`,
      type: 'order',
      orderId,
    });
    showToast(`Remboursement de ${amount.toLocaleString()} ${wallet.currency} crédité sur votre Portefeuille BFLV`);
  };

  // 5. PROGRAMME DE FIDÉLITÉ
  const earnLoyaltyPoints = (points: number, reason: string) => {
    if (points <= 0) return;
    const multiplier = bflvPlusSubscription.isActive ? 2 : 1;
    const finalPoints = points * multiplier;

    setLoyaltyProfile((prev) => {
      const newPoints = prev.points + finalPoints;
      const newLifetime = prev.lifetimePoints + finalPoints;
      let newTier = prev.tier;
      if (newLifetime >= 1000) newTier = 'Platine';
      else if (newLifetime >= 500) newTier = 'Or';
      else if (newLifetime >= 250) newTier = 'Argent';

      const tx: LoyaltyTransaction = {
        id: `ltx_${Date.now()}`,
        type: 'gain',
        points: finalPoints,
        reason: multiplier > 1 ? `${reason} (x2 BFLV Plus VIP)` : reason,
        date: new Date().toISOString(),
      };

      return {
        ...prev,
        points: newPoints,
        lifetimePoints: newLifetime,
        tier: newTier,
        history: [tx, ...prev.history],
      };
    });
  };

  const redeemLoyaltyReward = (rewardId: string): boolean => {
    const reward = loyaltyRewards.find((r) => r.id === rewardId);
    if (!reward) {
      showToast('Récompense introuvable');
      return false;
    }
    if (loyaltyProfile.points < reward.costInPoints) {
      showToast(`Points insuffisants. Il vous manque ${reward.costInPoints - loyaltyProfile.points} points.`);
      return false;
    }

    setLoyaltyProfile((prev) => {
      const newPoints = prev.points - reward.costInPoints;
      const tx: LoyaltyTransaction = {
        id: `ltx_red_${Date.now()}`,
        type: 'utilisation',
        points: -reward.costInPoints,
        reason: `Échange contre "${reward.title}"`,
        date: new Date().toISOString(),
      };
      return {
        ...prev,
        points: newPoints,
        history: [tx, ...prev.history],
      };
    });

    if (reward.rewardType === 'credit_portefeuille') {
      setWallet((prev) => ({
        ...prev,
        promotionalCredits: (prev.promotionalCredits || 0) + reward.value,
        transactions: [
          {
            id: `wtx_rew_${Date.now()}`,
            type: 'bonus',
            amount: reward.value,
            date: new Date().toISOString(),
            status: 'complete',
            reference: `REW-${Date.now().toString(36).toUpperCase()}`,
            description: `Crédit fidélité échangé (${reward.title})`,
          },
          ...prev.transactions,
        ],
      }));
    }

    showToast(`🎉 Félicitations ! Récompense "${reward.title}" débloquée.`);
    return true;
  };

  const updateLoyaltyRewardRule = (reward: LoyaltyReward) => {
    setLoyaltyRewards((prev) => prev.map((r) => (r.id === reward.id ? reward : r)));
    showToast('Règle de fidélité mise à jour par l’administrateur');
  };

  // 6 & 7. TABLEAU DE BORD ENTREPRISE & STATUTS
  const updateProductStock = (productId: string, newStock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, newStock) } : p))
    );
    showToast(`Stock mis à jour (${newStock} unités)`);
  };

  const toggleEnterpriseLiveStatus = (
    enterpriseId: string,
    status: 'ouvert' | 'delai_eleve' | 'ferme'
  ) => {
    setEnterpriseLiveStatuses((prev) => ({
      ...prev,
      [enterpriseId]: status,
    }));
    setEnterprises((prev) =>
      prev.map((e) =>
        e.id === enterpriseId
          ? {
              ...e,
              liveStatus: status,
              isOpen: status !== 'ferme',
            }
          : e
      )
    );
    const labels = {
      ouvert: '🟢 En service normal',
      delai_eleve: '🟠 Affluence / Délai élevé',
      ferme: '🔴 Temporairement fermé',
    };
    showToast(`Statut en direct : ${labels[status]}`);
  };

  const getEnterpriseLiveStatus = (enterpriseId: string): 'ouvert' | 'delai_eleve' | 'ferme' => {
    return enterpriseLiveStatuses[enterpriseId] || 'ouvert';
  };

  // 8. BFLV ANALYTICS
  const refreshAnalyticsPeriod = (period: 'jour' | 'semaine' | 'mois') => {
    const currentTotalRev = orders.reduce((sum, o) => sum + o.total, 0);
    const currentTotalOrders = orders.length;

    setAnalyticsData((prev) => ({
      ...prev,
      period,
      totalPlatformRevenue:
        currentTotalRev > 0
          ? currentTotalRev * (period === 'mois' ? 12 : period === 'semaine' ? 4 : 1)
          : prev.totalPlatformRevenue,
      totalOrdersCount:
        currentTotalOrders > 0
          ? currentTotalOrders * (period === 'mois' ? 15 : period === 'semaine' ? 4 : 1)
          : prev.totalOrdersCount,
    }));
    showToast(`Données analytiques actualisées pour la période : ${period.toUpperCase()}`);
  };

  // 9. BFLV PLUS
  const setBflvPlusFeatureEnabled = (enabled: boolean) => {
    setBflvPlusSubscription((prev) => {
      const updated = {
        ...prev,
        isFeatureEnabled: enabled,
        isActive: enabled ? prev.isActive : false,
      };
      if (enabled) {
        showToast('✅ Espace BFLV Plus VIP activé sur toute la plateforme !');
      } else {
        showToast('⏸️ Espace BFLV Plus VIP déconnecté et masqué temporairement.');
      }
      return updated;
    });
  };

  const toggleBflvPlusSubscription = (plan: 'mensuel' | 'annuel' = 'mensuel') => {
    setBflvPlusSubscription((prev) => {
      const nextActive = !prev.isActive;
      const isEur = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(
        selectedCountry.name
      );
      const sub: BflvPlusSubscription = {
        ...prev,
        isActive: nextActive,
        plan,
        startDate: new Date().toISOString(),
        renewalDate: new Date(
          Date.now() + (plan === 'annuel' ? 365 : 30) * 24 * 60 * 60 * 1000
        ).toISOString(),
        freeDeliveriesUsed: 0,
        totalMoneySaved: nextActive ? (prev.totalMoneySaved || 0) + (isEur ? 7.0 : 3000) : prev.totalMoneySaved,
        monthlyPrice: isEur ? 4.99 : 2990,
        annualPrice: isEur ? 49.9 : 29900,
        cashbackMultiplier: 2,
      };
      if (nextActive) {
        showToast(`🌟 Bienvenue dans BFLV Plus VIP ! Livraisons gratuites et cashback doublé activés.`);
      } else {
        showToast('Abonnement BFLV Plus désactivé');
      }
      return sub;
    });
  };

  // 10. BFLV LOGISTICS NETWORK (B2B)
  const createB2BShipment = (
    shipmentData: Omit<B2BLogisticsShipment, 'id' | 'trackingNumber' | 'createdAt'>
  ): B2BLogisticsShipment => {
    const newShipment: B2BLogisticsShipment = {
      ...shipmentData,
      id: `b2b_${Date.now()}`,
      trackingNumber: `BFLV-B2B-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
    };

    setB2BShipments((prev) => [newShipment, ...prev]);
    showToast(`📦 Expédition B2B #${newShipment.trackingNumber} enregistrée dans le réseau logistique !`);
    return newShipment;
  };

  const advanceB2BShipmentStatus = (shipmentId: string) => {
    const sequence: B2BLogisticsShipment['status'][] = [
      'enregistree',
      'en_transit_hub',
      'arrivee_hub_dest',
      'distribution_locale',
      'livree',
    ];

    setB2BShipments((prev) =>
      prev.map((s) => {
        if (s.id === shipmentId) {
          const currIdx = sequence.indexOf(s.status);
          const nextStatus = currIdx < sequence.length - 1 ? sequence[currIdx + 1] : s.status;
          return {
            ...s,
            status: nextStatus,
          };
        }
        return s;
      })
    );
    showToast('Statut de l’expédition B2B mis à jour');
  };

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  // BFLV Événementiel Handlers
  const addEventProduct = (prodData: Omit<EventProduct, 'id'>) => {
    const newProd: EventProduct = {
      ...prodData,
      id: `evt_prod_${Date.now()}`,
    };
    setEventProducts((prev) => [newProd, ...prev]);
    showToast(`Prestation "${newProd.name}" enregistrée sur BFLV Événementiel`);
  };

  const updateEventProduct = (prodData: EventProduct) => {
    setEventProducts((prev) => prev.map((p) => (p.id === prodData.id ? prodData : p)));
    showToast(`Prestation "${prodData.name}" mise à jour.`);
  };

  const deleteEventProduct = (prodId: string) => {
    setEventProducts((prev) => prev.filter((p) => p.id !== prodId));
    setEventCartItems((prev) => prev.filter((i) => i.productId !== prodId));
    showToast('Prestation retirée de BFLV Événementiel.');
  };

  const addEventCartItem = (product: EventProduct, quantity: number = 1) => {
    setEventCartItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          subcategory: product.subcategory,
          pricingType: product.pricingType,
          price: product.price,
          rentalDeposit: product.rentalDeposit,
          quantity,
          enterpriseId: product.enterpriseId,
          enterpriseName: product.enterpriseName,
          image: product.image,
        },
      ];
    });
  };

  const removeEventCartItem = (productId: string) => {
    setEventCartItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateEventCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeEventCartItem(productId);
      return;
    }
    setEventCartItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  };

  const clearEventCart = () => {
    setEventCartItems([]);
  };

  const submitEventQuotation = (
    data: Omit<EventQuotation, 'id' | 'quoteNumber' | 'createdAt' | 'updatedAt' | 'status'>
  ): EventQuotation => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newQuote: EventQuotation = {
      ...data,
      id: `evt_quot_${Date.now()}`,
      quoteNumber: `BFLV-EVT-2026-${randomSuffix}`,
      status: 'en_verification_bflv',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      verifiedByBflvTeam: {
        agentName: 'Équipe Logistique & Coordination BFLV Événementiel',
        verifiedAt: new Date().toISOString(),
        logisticsFleetAssigned: data.items.some((i) => i.category === 'fournitures')
          ? 'camion_bflv'
          : 'camionnette_bflv',
        notes: 'Disponibilité des partenaires en cours de confirmation prioritaire.',
      },
    };

    setEventQuotations((prev) => [newQuote, ...prev]);
    setActiveEventQuotationId(newQuote.id);

    addNotification({
      userId: currentUser?.id || 'all',
      title: `Devis Événementiel #${newQuote.quoteNumber} Enregistré`,
      message: `Votre demande pour "${newQuote.eventTitle}" (${newQuote.guestCount} convives) a été transmise à nos équipes.`,
      type: 'order',
    });

    return newQuote;
  };

  const updateEventQuotationStatus = (
    quoteId: string,
    status: EventQuotationStatus,
    verificationNotes?: string,
    fleetAssigned?: 'moto_express' | 'camionnette_bflv' | 'camion_bflv' | 'flotte_multi_vehicules'
  ) => {
    setEventQuotations((prev) =>
      prev.map((q) => {
        if (q.id === quoteId) {
          return {
            ...q,
            status,
            updatedAt: new Date().toISOString(),
            verifiedByBflvTeam: q.verifiedByBflvTeam
              ? {
                  ...q.verifiedByBflvTeam,
                  notes: verificationNotes || q.verifiedByBflvTeam.notes,
                  logisticsFleetAssigned: fleetAssigned || q.verifiedByBflvTeam.logisticsFleetAssigned,
                }
              : undefined,
          };
        }
        return q;
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        navigateTo,
        selectedEnterpriseId,
        setSelectedEnterpriseId,
        selectedOrderId,
        setSelectedOrderId,
        activeLicenseToView,
        setActiveLicenseToView,
        currentUser,
        setCurrentUser,
        loginAsRole,
        registerUser,
        logout,
        allUsers,
        selectedCountryCode,
        setSelectedCountryCode,
        selectedCountry,
        selectedCity,
        setSelectedCity,
        africanCountries: AFRICAN_COUNTRIES,
        europeanCountries: EUROPEAN_COUNTRIES,
        allCountries: ALL_COUNTRIES,
        enterprises,
        products,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        addProduct,
        addEmptyCages,
        updateProduct,
        deleteProduct,
        addEnterprise,
        updateEnterprise,
        deleteEnterprise,
        integrateEnterpriseWithAiLicense,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartByEnterprise,
        isMultiEnterpriseCart,
        cartSubtotal,
        cartDeliveryFee,
        originalCartDeliveryFee,
        isCartFreeDelivery,
        freeDeliveryRemainingAmount,
        freeDeliveryProgressPercent,
        cartDiscount,
        cartTotal,
        appliedPromoCode,
        promoDiscountPercent,
        applyPromoCode,
        removePromoCode,
        deliverySettings,
        updateDeliverySettings,
        setEnterpriseFreeDeliveryThreshold,
        setEnterpriseFreeDeliveryPolicy,
        getEffectiveFreeDeliveryThreshold,
        isEnterpriseFreeDeliveryEnabled,
        isFreeDeliveryEligible,
        calculateAverageOrderValue,
        secretWorkCodes,
        sponsorAffiliates,
        generateSecretWorkCode,
        claimInfluencerProfileWithSecretCode,
        withdrawAffiliateEarnings,
        recordPromoCodeScan,
        unlockedSponsorSession,
        unlockSponsorQrCode,
        lockSponsorQrCode,
        selectedAddress,
        setSelectedAddress,
        addSavedAddress,
        checkoutOptions,
        setCheckoutOptions,
        updateCheckoutOptions,
        resetCheckoutOptions,
        orders,
        createOrder,
        addOrder,
        advanceOrderStatus,
        cancelOrder,
        activeOrder,
        drivers,
        currentDriver,
        acceptDeliveryMission,
        driverHiringContracts,
        getFilteredDrivers,
        getFilteredEnterprises,
        getDriverHiringPrice,
        hireDriver,
        generateAiDriverContractText,
        refineAiDriverContractWithPrompt,
        toggleDriverAvailability,
        setDriverAvailability,
        assignDriverToEnterprise,
        addDriverToEnterprise,
        removeDriverFromEnterprise,
        notifications,
        unreadNotifsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        pushPreferences,
        updatePushPreferences,
        requestPushPermission,
        activePushToast,
        dismissPushToast,
        triggerPushNotification,
        bflvTeamMessages,
        sendBflvTeamMessage,
        simulateBflvTeamIncomingMessage,
        isBflvTeamChatOpen,
        setIsBflvTeamChatOpen,
        driverReviews,
        driverBadges,
        addDriverReview,
        moderateDriverReview,
        deleteDriverReview,
        getDriverReviews,
        getDriverBadges,
        requestDriverPayoutWave,
        // Enterprise Reviews & Evaluations
        enterpriseReviews,
        addEnterpriseReview,
        respondToEnterpriseReview,
        getEnterpriseReviews,
        securityAlerts,
        driverServicePrice,
        setDriverServicePrice,
        toggleEnterpriseStatus,
        updateEnterpriseStatus,
        toggleUserStatus,
        resolveSecurityAlert,
        // 1. Grouped Delivery
        groupedRoutes,
        createOrOptimizeGroupedRoute,
        acceptGroupedRoute,
        completeGroupedStop,
        // 2. Smart Dispatch & BFLV Fleet
        bflvVehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        assignDriverToVehicle,
        updateVehicleStatus,
        logVehicleMaintenance,
        dispatchOffers,
        activeDispatchProposal,
        setActiveDispatchProposal,
        generateSmartDriverProposal,
        triggerAutoDispatchForOrder,
        manualDispatchOrder,
        respondToDispatchOffer,
        calculateSmartDriverScore,
        // 3. Multi-Enterprise
        updateVendorStatus,
        // 4. Wallet
        wallet,
        topUpWallet,
        payWithWallet,
        refundToWallet,
        // 5. Loyalty
        loyaltyProfile,
        loyaltyRewards,
        earnLoyaltyPoints,
        redeemLoyaltyReward,
        updateLoyaltyRewardRule,
        // 6 & 7. Enterprise Live Status & Stock
        enterpriseLiveStatuses,
        updateProductStock,
        toggleEnterpriseLiveStatus,
        getEnterpriseLiveStatus,
        // 8. Analytics
        analyticsData,
        refreshAnalyticsPeriod,
        // 9. BFLV Plus
        bflvPlusSubscription,
        toggleBflvPlusSubscription,
        setBflvPlusFeatureEnabled,
        // 10. Logistics Network
        logisticsHubs,
        b2bShipments,
        createB2BShipment,
        advanceB2BShipmentStatus,
        // BFLV Événementiel
        eventProducts,
        eventQuotations,
        eventCartItems,
        activeEventQuotation,
        selectedEventCategory,
        setSelectedEventCategory,
        addEventProduct,
        updateEventProduct,
        deleteEventProduct,
        addEventCartItem,
        removeEventCartItem,
        updateEventCartQuantity,
        clearEventCart,
        submitEventQuotation,
        updateEventQuotationStatus,
        setActiveEventQuotationId,
        conversations,
        messages,
        startConversation,
        sendMessage,
        sendPriceOffer,
        respondToPriceOffer,
        markConversationAsRead,
        archiveConversation,
        resetConversations,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
