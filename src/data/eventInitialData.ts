import { EventCategory, EventProduct, EventQuotation } from '../types/eventTypes';
import { Enterprise } from '../types';

export const INITIAL_EVENT_ENTERPRISES: Enterprise[] = [];
export const INITIAL_EVENT_PRODUCTS: EventProduct[] = [];
export const INITIAL_EVENT_QUOTATIONS: EventQuotation[] = [];

export const EVENT_CATEGORIES_INFO = [
  { id: 'mariage', name: 'Mariage & Cérémonie', icon: '💍', badge: 'Populaire', shortDesc: 'Traiteur, gâteaux, déco & logistique.', description: 'Traiteur, gâteaux, décoration et logistique de mariage.' },
  { id: 'bapteme', name: 'Baptême & Fête', icon: '👶', badge: 'Traditionnel', shortDesc: 'Buffets, pâtisseries & réception.', description: 'Buffets traditionnels, pâtisseries et réception.' },
  { id: 'conference', name: 'Conférence & VIP', icon: '🎙️', badge: 'Pro & Affaires', shortDesc: 'Plateaux repas, sonorisation.', description: 'Plateaux repas, sonorisation et accueil VIP.' },
  { id: 'buffet', name: 'Grand Buffet', icon: '🍽️', badge: 'Gastronomie', shortDesc: 'Gastronomie & services traiteur.', description: 'Gastronomie événementielle et services traiteur.' },
];
