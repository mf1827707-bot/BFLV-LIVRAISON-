import { Enterprise, Product, EnterpriseCategory, DriverProfile, DriverBadge } from '../types';
import { resolveCityCoordinates } from './smartSearchAndEta';

const INITIAL_DRIVER_BADGES: DriverBadge[] = [
  {
    id: 'excellent_livreur',
    title: 'Livreur d’Élite BFLV',
    description: 'Score de fiabilité et rapidité supérieur à 98%',
    icon: '🏆',
    criteria: 'Plus de 10 livraisons avec une moyenne ≥ 4.7/5',
    isUnlocked: true,
    unlockedAt: '2026-01-15T10:00:00.000Z',
    levelColor: 'from-amber-500 to-yellow-400',
  },
  {
    id: 'tres_apprecie',
    title: 'Coup de Cœur Clients',
    description: 'Recommandé avec ferveur par les acheteurs et commerçants',
    icon: '❤️',
    criteria: 'Minimum 5 avis avec 5 étoiles',
    isUnlocked: true,
    unlockedAt: '2026-02-01T14:30:00.000Z',
    levelColor: 'from-rose-500 to-pink-400',
  },
  {
    id: 'livraison_rapide',
    title: 'Flash Express',
    description: 'Livraison express en moins de 25 minutes chrono',
    icon: '⚡',
    criteria: 'Temps moyen de trajet ≤ 20 min',
    isUnlocked: true,
    unlockedAt: '2026-02-10T09:15:00.000Z',
    levelColor: 'from-blue-500 to-cyan-400',
  },
  {
    id: 'cinq_etoiles',
    title: 'Excellence 5 Étoiles',
    description: 'Maintien continu d’une note parfaite de 5.0/5',
    icon: '⭐',
    criteria: '15 livraisons notées 5 étoiles consécutives',
    isUnlocked: true,
    unlockedAt: '2026-02-18T16:00:00.000Z',
    levelColor: 'from-emerald-500 to-green-400',
  },
];

interface CategoryTemplate {
  category: EnterpriseCategory;
  categoryLabel: string;
  nameTemplate: (city: string, country: string) => string;
  descriptionTemplate: (city: string) => string;
  logo: string;
  coverImage: string;
  phoneSuffix: string;
  deliveryTimeMin: string;
  deliveryFeeDefault: number;
  productsTemplate: (city: string, currency: string, basePriceMultiplier: number) => Array<{
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    stock: number;
    safetyInstructions: string;
    sellerNotes: string;
  }>;
}

const CATEGORY_TEMPLATES: CategoryTemplate[] = [
  // 1. Quincaillerie & Matériaux BTP
  {
    category: 'metaux_quincaillerie',
    categoryLabel: 'Quincaillerie, Métaux & Outillage BTP',
    nameTemplate: (city) => `Quincaillerie & Matériaux BTP de ${city}`,
    descriptionTemplate: (city) =>
      `Tubes métalliques, fer à béton haute adhérence, sacs de ciment CPJ 42.5, outillage électroportatif et visserie de précision livrés sur chantier à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '70 123 45 67',
    deliveryTimeMin: '25-45 min',
    deliveryFeeDefault: 1000,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `Sac de Ciment CPJ 42.5 Haute Résistance (50kg) - Dépôt ${city}`,
        description: 'Ciment Portland certifié BTP pour fondations, dalles armées et mortiers haute durabilité.',
        price: Math.round(4500 * multiplier),
        category: 'Ciment & Maçonnerie',
        image: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=500&auto=format&fit=crop&q=80',
        stock: 150,
        safetyInstructions: 'Poids lourd (50kg). Manutention avec gants de protection.',
        sellerNotes: 'Déchargement direct sur chantier par livreur accrédité.',
      },
      {
        name: 'Perceuse-Visseuse Professionnelle 20V Brushless + Coffret',
        description: 'Mandrin métal 13mm, couple puissant 65Nm, 2 batteries Li-ion et chargeur rapide.',
        price: Math.round(65000 * multiplier),
        category: 'Outillage Électroportatif',
        image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500&auto=format&fit=crop&q=80',
        stock: 20,
        safetyInstructions: 'Matériel électronique garanti. Transport en coffret rigide antichoc.',
        sellerNotes: 'Garantie 2 ans constructeur incluse.',
      },
      {
        name: 'Faisceau de Fer à Béton Nervuré FE500 (Barres 12m - Ø12mm)',
        description: 'Acier de haute adhérence soudable pour armatures de piliers et chaînages.',
        price: Math.round(5900 * multiplier),
        category: 'Fer & Armatures',
        image: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=500&auto=format&fit=crop&q=80',
        stock: 90,
        safetyInstructions: 'Transport encombrant sur véhicule utilitaire BFLV.',
        sellerNotes: 'Coupe sur mesure disponible sur demande.',
      },
      {
        name: 'Tube Métallique Carré Acier Galvanisé 40x40mm (Barre 6m)',
        description: 'Profilé métallique traité anticorrosion pour clôtures, portails et charpentes.',
        price: Math.round(12500 * multiplier),
        category: 'Métaux & Profilés Acier',
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=80',
        stock: 40,
        safetyInstructions: 'Arrimage sécurisé obligatoire.',
        sellerNotes: 'Traitement galvanisé longue durée.',
      },
    ],
  },

  // 2. Tech & Informatique
  {
    category: 'tech_materiel',
    categoryLabel: 'Tech, Informatique & Digital Hub',
    nameTemplate: (city) => `${city} Silicon Tech & Informatique Pro`,
    descriptionTemplate: (city) =>
      `PC portables dernière génération, disques SSD NVMe, smartphones 5G, équipements réseau et accessoires informatiques avec livraison ultra-sécurisée à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '77 345 67 89',
    deliveryTimeMin: '20-35 min',
    deliveryFeeDefault: 1200,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `PC Portable Pro Ultra-Fin Core i7 (16GB RAM / 512GB SSD) - Édition ${city}`,
        description: 'Écran 15.6" IPS Full HD, processeur Intel Core i7, 16 Go RAM DDR4, SSD NVMe 512 Go ultra-rapide.',
        price: Math.round(320000 * multiplier),
        category: 'Ordinateurs & Portables',
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80',
        stock: 12,
        safetyInstructions: 'Matériel sous scellé BFLV Security. Code PIN de remise exigé.',
        sellerNotes: 'Garantie 1 an + sacoche de protection offerte.',
      },
      {
        name: 'Disque SSD Externe Antichoc 1TB USB-C (1050 Mo/s)',
        description: 'Boîtier aluminium résistant à l’eau et à la poussière. Idéal sauvegardes et montage vidéo.',
        price: Math.round(59000 * multiplier),
        category: 'Stockage & Mémoire',
        image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&auto=format&fit=crop&q=80',
        stock: 30,
        safetyInstructions: 'Livraison en pochette sécurisée.',
        sellerNotes: 'Câbles USB-C et USB-A inclus.',
      },
      {
        name: 'Smartphone 5G AMOLED 120Hz 128GB / 8GB RAM',
        description: 'Triple capteur photo 64MP avec stabilisation OIS, batterie 5000mAh et charge rapide 67W.',
        price: Math.round(175000 * multiplier),
        category: 'Téléphonie & Mobiles',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=80',
        stock: 18,
        safetyInstructions: 'Appareil scellé. Vérification du numéro IMEI à la livraison.',
        sellerNotes: 'Produit neuf certifié avec garantie constructeur.',
      },
    ],
  },

  // 3. Farine & Moulins / Boulangerie
  {
    category: 'boulangerie',
    categoryLabel: 'Farine, Grands Moulins & Boulangerie Artisanale',
    nameTemplate: (city) => `Grands Moulins & Boulangerie Artisanale de ${city}`,
    descriptionTemplate: (city) =>
      `Farine boulangère supérieure en sacs de 25kg et 50kg, levures professionnelles, pains chauds au levain et viennoiseries pur beurre à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '76 543 21 00',
    deliveryTimeMin: '15-30 min',
    deliveryFeeDefault: 1000,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `Sac de Farine Boulangère Supérieure Type 55 (50kg) - Minoterie ${city}`,
        description: 'Farine de blé enrichie haute panification pour baguettes, pains de mie et viennoiseries.',
        price: Math.round(21000 * multiplier),
        category: 'Farine en Gros & Sacs',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80',
        stock: 80,
        safetyInstructions: 'Sacs étanches stockés au sec. Manutention soignée.',
        sellerNotes: 'Conforme aux normes d’hygiène et traçabilité certifiée.',
      },
      {
        name: 'Carton de Levure Sèche Instantanée Professionnelle (20x500g)',
        description: 'Levure boulangère haute fermentation rapide pour pâtes levées et pâtes sucrées.',
        price: Math.round(32000 * multiplier),
        category: 'Levures & Ingrédients B2B',
        image: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=500&auto=format&fit=crop&q=80',
        stock: 45,
        safetyInstructions: 'À conserver à l’abri de la chaleur et de l’humidité.',
        sellerNotes: 'Lot frais longue conservation.',
      },
      {
        name: 'Lot de 10 Baguettes Tradition Croustillantes au Levain Frais',
        description: 'Cuisson artisanale continue, mie alvéolée parfumée et croûte dorée croustillante.',
        price: Math.round(1900 * multiplier),
        category: 'Pains & Baguettes Frais',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80',
        stock: 60,
        safetyInstructions: 'Livré dans un sac thermique pour préserver la chaleur et le croustillant.',
        sellerNotes: 'Sorti du four il y a moins de 30 minutes.',
      },
    ],
  },

  // 4. Station-Service & Énergie
  {
    category: 'station_essence',
    categoryLabel: 'Station d’Essence, Énergie & Carburants Pro',
    nameTemplate: (city) => `Station & Énergie Express de ${city}`,
    descriptionTemplate: (city) =>
      `Livraison sécurisée de bidons de carburant homologués UN, bouteilles de gaz butane, lubrifiants moteur et fluides de refroidissement à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1527018607912-0545c33861da?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1545459720-aac8509eb02c?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '78 901 23 45',
    deliveryTimeMin: '20-40 min',
    deliveryFeeDefault: 1500,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `Bouteille de Gaz Butane B6 / B12 avec Détendeur Sécurisé - Dépôt ${city}`,
        description: 'Bouteille de gaz scellée pour cuisson domestique et professionnelle avec contrôle d’étanchéité.',
        price: Math.round(4800 * multiplier),
        category: 'Gaz & Énergie',
        image: 'https://images.unsplash.com/photo-1545459720-aac8509eb02c?w=500&auto=format&fit=crop&q=80',
        stock: 50,
        safetyInstructions: 'Vérification du joint et de la valve avant remise au client.',
        sellerNotes: 'Échange standard ou consigne neuve.',
      },
      {
        name: 'Bidon d’Huile Moteur 100% Synthèse 5W-40 (Bidon 5L)',
        description: 'Protection maximale contre l’usure, lubrification à froid optimale et économie de carburant.',
        price: Math.round(18500 * multiplier),
        category: 'Lubrifiants & Fluides',
        image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=500&auto=format&fit=crop&q=80',
        stock: 35,
        safetyInstructions: 'Bidon scellé d’origine constructeur.',
        sellerNotes: 'Compatible moteurs Essence et Diesel modernes.',
      },
    ],
  },

  // 5. Automobile & Pièces Auto
  {
    category: 'automobile_pieces',
    categoryLabel: 'Automobile, Pièces Détachées & Convoyage Express',
    nameTemplate: (city) => `${city} Auto Pièces & Convoyage Véhicules`,
    descriptionTemplate: (city) =>
      `Batteries automobiles scellées, filtres, plaquettes de frein céramique et service de convoyage de véhicules à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '77 888 12 34',
    deliveryTimeMin: '25-45 min',
    deliveryFeeDefault: 1200,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `Batterie Automobile 12V 70Ah Haute Puissance - Garantie 2 Ans - ${city}`,
        description: 'Démarrage instantané tous temps, technologie calcium sans entretien pour berlines et SUV.',
        price: Math.round(48000 * multiplier),
        category: 'Batteries & Électricité Auto',
        image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=500&auto=format&fit=crop&q=80',
        stock: 25,
        safetyInstructions: 'Manipulation délicate à plat.',
        sellerNotes: 'Test de charge effectué avant expédition.',
      },
      {
        name: 'Jeu de Plaquettes de Frein Avant Haute Performance',
        description: 'Composé céramique silencieux et sans poussière pour freinage court et endurant.',
        price: Math.round(19500 * multiplier),
        category: 'Freinage & Sécurité',
        image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&auto=format&fit=crop&q=80',
        stock: 30,
        safetyInstructions: 'Vérifier la référence véhicule avec le support.',
        sellerNotes: 'Homologation européenne ECE R90.',
      },
    ],
  },

  // 6. Restaurant & Gastronomie
  {
    category: 'restaurant',
    categoryLabel: 'Restaurant, Gastronomie & Saveurs Culinaires',
    nameTemplate: (city) => `Le Grand Palais & Saveurs de ${city}`,
    descriptionTemplate: (city) =>
      `Plats mijotés authentiques, grillades savoureuses, spécialités du terroir et boissons fraîches livrés chauds à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '70 999 88 77',
    deliveryTimeMin: '20-35 min',
    deliveryFeeDefault: 1000,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `Plateau Royal Grillades & Accompagnements Chauds - Chef ${city}`,
        description: 'Brochettes marinées savoureuses, poulet braisé tendre, frites maison, alloco et sauce épicée secrète.',
        price: Math.round(6500 * multiplier),
        category: 'Plats Cuisinés & Grillades',
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=80',
        stock: 50,
        safetyInstructions: 'Emballage thermique scellé conservant la chaleur.',
        sellerNotes: 'Préparé à la commande en moins de 15 minutes.',
      },
      {
        name: 'Pack Découverte Jus Naturels Pressés Frais (4 x 500ml)',
        description: 'Jus d’ananas victoria, gingembre menthe, bissap aux épices douces et mangue fraîche.',
        price: Math.round(3500 * multiplier),
        category: 'Boissons & Cocktails Frais',
        image: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=500&auto=format&fit=crop&q=80',
        stock: 40,
        safetyInstructions: 'Livré très frais sous glacière.',
        sellerNotes: '100% fruits naturels sans conservateurs.',
      },
    ],
  },

  // 7. Marché Frais & Épicerie
  {
    category: 'marche',
    categoryLabel: 'Marché Frais, Primeurs & Épicerie Générale',
    nameTemplate: (city) => `Marché Central & Primeurs de ${city}`,
    descriptionTemplate: (city) =>
      `Sacs de riz parfumé 25kg, bidons d’huile raffinée 5L & 20L, fruits et légumes frais du jour livrés à domicile à ${city}.`,
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop&q=80',
    phoneSuffix: '77 111 22 33',
    deliveryTimeMin: '20-40 min',
    deliveryFeeDefault: 1000,
    productsTemplate: (city, currency, multiplier) => [
      {
        name: `Sac de Riz Parfumé Brisure Supérieure 100% (25kg) - ${city}`,
        description: 'Riz sélectionné grain long parfumé, cuisson légère et saveur parfumée garantie.',
        price: Math.round(15500 * multiplier),
        category: 'Céréales & Riz en Sac',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80',
        stock: 60,
        safetyInstructions: 'Sac étanche de haute qualité.',
        sellerNotes: 'Produit contrôlé qualité supérieure.',
      },
      {
        name: 'Bidon d’Huile Végétale Raffinée Pure (5 Litres)',
        description: 'Huile pure pour fritures croustillantes et assaisonnements, riche en vitamine E.',
        price: Math.round(6200 * multiplier),
        category: 'Huiles & Condiments',
        image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=500&auto=format&fit=crop&q=80',
        stock: 70,
        safetyInstructions: 'Bidon renforcé hermétique.',
        sellerNotes: 'Huile 100% végétale sans cholestérol.',
      },
    ],
  },
];

/**
 * Generate authentic, localized enterprises and products for any city in Africa or Europe.
 */
export function generateEnterprisesAndProductsForLocation(
  cityNameOrRegion: string,
  countryCode: string,
  countryName: string,
  currencySymbol: string = 'FCFA',
  phoneCode: string = '+221'
): { enterprises: Enterprise[]; products: Product[] } {
  const cleanCity = cityNameOrRegion.split(' (')[0].split('/')[0].trim() || 'Centre';
  const coords = resolveCityCoordinates(cityNameOrRegion, countryCode);

  const isEuro = currencySymbol === '€' || currencySymbol === 'EUR';
  const isGBP = currencySymbol === '£' || currencySymbol === 'GBP';
  const isUSD = currencySymbol === '$' || currencySymbol === 'USD';
  const isMAD = currencySymbol === 'MAD';
  const isJPY = currencySymbol === '¥' || currencySymbol === 'JPY';
  const isSAR = currencySymbol === 'SAR' || currencySymbol === '﷼';

  let multiplier = 1;
  let deliveryFee = 1000;

  if (isEuro) {
    multiplier = 0.0015; // 1000 FCFA -> ~1.50 EUR
    deliveryFee = 3.5;
  } else if (isGBP) {
    multiplier = 0.0013;
    deliveryFee = 3.0;
  } else if (isUSD) {
    multiplier = 0.0016;
    deliveryFee = 4.0;
  } else if (isMAD) {
    multiplier = 0.016;
    deliveryFee = 15;
  } else if (isJPY) {
    multiplier = 0.25;
    deliveryFee = 500;
  } else if (isSAR) {
    multiplier = 0.006;
    deliveryFee = 15;
  }

  // Create slight coordinate jitter around city center to spread merchants on map
  const jitterOffsets = [
    { dLat: 0.006, dLng: 0.008, district: `${cleanCity} Centre / Plateau` },
    { dLat: -0.005, dLng: 0.007, district: `${cleanCity} Nord / Zone Affaires` },
    { dLat: 0.008, dLng: -0.006, district: `${cleanCity} Zone Industrielle` },
    { dLat: -0.007, dLng: -0.005, district: `${cleanCity} Sud / Cité Moderne` },
    { dLat: 0.004, dLng: 0.012, district: `${cleanCity} Est / Marché` },
    { dLat: -0.009, dLng: 0.003, district: `${cleanCity} Ouest / Port & Gares` },
    { dLat: 0.011, dLng: -0.003, district: `${cleanCity} Résidentiel` },
  ];

  const cityCodeSlug = cleanCity.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 10);
  const countryCodeSlug = countryCode.toLowerCase().slice(0, 4);

  const generatedEnterprises: Enterprise[] = [];
  const generatedProducts: Product[] = [];

  CATEGORY_TEMPLATES.forEach((tmpl, index) => {
    const jitter = jitterOffsets[index % jitterOffsets.length];
    const entId = `ent_${countryCodeSlug}_${cityCodeSlug}_${tmpl.category}_${index + 1}`;
    const ownerId = `usr_vendor_${countryCodeSlug}_${cityCodeSlug}_${index + 1}`;

    const entLat = Math.round((coords.lat + jitter.dLat) * 10000) / 10000;
    const entLng = Math.round((coords.lng + jitter.dLng) * 10000) / 10000;

    const entName = tmpl.nameTemplate(cleanCity, countryName);
    const entDesc = tmpl.descriptionTemplate(cleanCity);

    const enterprise: Enterprise = {
      id: entId,
      ownerId,
      name: entName,
      logo: tmpl.logo,
      coverImage: tmpl.coverImage,
      category: tmpl.category,
      categoryLabel: tmpl.categoryLabel,
      description: entDesc,
      country: countryName,
      city: cleanCity,
      district: jitter.district,
      address: `Boulevard Central x Secteur ${index + 1}, ${cleanCity}`,
      phone: `${phoneCode} ${tmpl.phoneSuffix}`,
      currency: currencySymbol,
      rating: Math.round((4.7 + (index % 3) * 0.1) * 10) / 10,
      reviewCount: 80 + index * 35,
      deliveryTimeMin: tmpl.deliveryTimeMin,
      deliveryFee,
      isOpen: true,
      isVerified: true,
      productCount: 3,
      coordinates: {
        lat: entLat,
        lng: entLng,
      },
    };

    generatedEnterprises.push(enterprise);

    // Generate products for this enterprise
    const prods = tmpl.productsTemplate(cleanCity, currencySymbol, multiplier);
    prods.forEach((p, pIndex) => {
      const prodId = `prod_${entId}_${pIndex + 1}`;
      generatedProducts.push({
        id: prodId,
        enterpriseId: entId,
        name: p.name,
        description: p.description,
        price: p.price,
        currency: currencySymbol,
        category: p.category,
        image: p.image,
        stock: p.stock,
        isAvailable: true,
        preparationTime: '15 min',
        safetyInstructions: p.safetyInstructions,
        sellerNotes: p.sellerNotes,
      });
    });
  });

  return {
    enterprises: generatedEnterprises,
    products: generatedProducts,
  };
}

/**
 * Generate authentic, localized driver profiles for any city in Africa or Europe.
 */
export function generateDriversForLocation(
  cityNameOrRegion: string,
  countryCode: string,
  countryName: string,
  currencySymbol: string = 'FCFA',
  phoneCode: string = '+221'
): DriverProfile[] {
  const cleanCity = cityNameOrRegion.split(' (')[0].split('/')[0].trim() || 'Centre';
  const isEuro = currencySymbol === '€' || currencySymbol === 'EUR';
  const isGBP = currencySymbol === '£' || currencySymbol === 'GBP';
  const isMAD = currencySymbol === 'MAD';
  const isSAR = currencySymbol === 'SAR' || currencySymbol === '﷼';

  let hiringPrice = 5300; // FCFA
  if (isEuro) hiringPrice = 12;
  else if (isGBP) hiringPrice = 10;
  else if (isMAD) hiringPrice = 75;
  else if (isSAR) hiringPrice = 35;

  const cityCodeSlug = cleanCity.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 10);
  const countryCodeSlug = countryCode.toLowerCase().slice(0, 4);

  const driverTemplates = [
    {
      name: `Amadou Diallo (${cleanCity} Express)`,
      phone: `${phoneCode} 77 456 12 34`,
      vehicleType: 'moto' as const,
      vehicleNumber: `${countryCode}-MT-8842`,
      rating: 4.9,
      totalDeliveries: 342,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      district: `${cleanCity} Centre / Plateau`,
      specialties: ['Colis Urgents', 'Pièces Auto', 'GPS Précis'],
      languages: ['Français', 'Local'],
    },
    {
      name: `Mamadou Kouassi (${cleanCity} Rapide)`,
      phone: `${phoneCode} 78 555 98 76`,
      vehicleType: 'scooter' as const,
      vehicleNumber: `${countryCode}-SC-1923`,
      rating: 4.8,
      totalDeliveries: 215,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      district: `${cleanCity} Nord / Résidentiel`,
      specialties: ['Restauration', 'Matériel Électronique', 'Livraison Nuit'],
      languages: ['Français', 'Anglais'],
    },
    {
      name: `Bakary Camara (Utilitaire ${cleanCity})`,
      phone: `${phoneCode} 70 888 33 22`,
      vehicleType: 'utilitaire' as const,
      vehicleNumber: `${countryCode}-UT-5501`,
      rating: 5.0,
      totalDeliveries: 480,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      district: `${cleanCity} Zone Industrielle & BTP`,
      specialties: ['Sacs de Ciment', 'Métaux & BTP', 'Colis Lourds'],
      languages: ['Français', 'Local'],
    },
  ];

  return driverTemplates.map((dt, idx) => ({
    id: `drv_${countryCodeSlug}_${cityCodeSlug}_${idx + 1}`,
    userId: `usr_driver_${countryCodeSlug}_${cityCodeSlug}_${idx + 1}`,
    name: dt.name,
    phone: dt.phone,
    country: countryName,
    countryCode,
    city: cleanCity,
    district: dt.district,
    vehicleType: dt.vehicleType,
    vehicleNumber: dt.vehicleNumber,
    isVerified: true,
    isAvailable: true,
    rating: dt.rating,
    totalDeliveries: dt.totalDeliveries,
    earningsToday: isEuro ? 45 : isSAR ? 180 : 18500,
    earningsThisWeek: isEuro ? 260 : isSAR ? 950 : 98000,
    earningsTotal: isEuro ? 1850 : isSAR ? 6500 : 650000,
    withdrawableBalance: isEuro ? 45 : isSAR ? 180 : 18500,
    punctualityRate: 98.8,
    avgDeliveryMinutes: 18,
    badges: INITIAL_DRIVER_BADGES,
    avatar: dt.avatar,
    hiringPrice,
    hiringStatus: 'disponible',
    idCardVerified: true,
    drivingLicenseVerified: true,
    criminalRecordChecked: true,
    experienceYears: 4 + idx,
    languages: dt.languages,
    specialties: dt.specialties,
    badgeNumber: `BFLV-${countryCode}-2026-${1000 + idx}`,
  }));
}

