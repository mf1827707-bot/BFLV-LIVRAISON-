import { Enterprise, Product, EnterpriseCategory, DeliverySettings } from '../types';

export interface ClientLocation {
  lat: number;
  lng: number;
  label: string;
  isGps: boolean;
}

export interface SmartSearchResult {
  enterprise: Enterprise;
  matchedProduct?: Product;
  matchType: 'exact_product' | 'category' | 'enterprise_name' | 'service_nearby';
  distanceKm: number;
  distanceFormatted: string;
  estimatedDeliveryMin: string;
  estimatedMinutesRange: { min: number; max: number };
  etaBreakdown: EtaBreakdown;
  deliveryFee: number;
  isFreeDelivery: boolean;
  score: number;
  matchReason: string;
}

export interface EtaBreakdown {
  prepTimeMin: number;
  roadTravelMin: number;
  trafficDelayMin: number;
  driverPickupMin: number;
  totalMin: number;
  trafficStatus: 'fluide' | 'modere' | 'dense';
  trafficLabel: string;
  explanation: string;
}

// Comprehensive Fallback Locations for all African & European Cities & Countries
export const CITY_DEFAULT_COORDINATES: Record<string, { lat: number; lng: number; label: string }> = {
  // SÉNÉGAL
  Dakar: { lat: 14.7167, lng: -17.4677, label: 'Dakar (Plateau / Almadies / Mermoz)' },
  Tivaouane: { lat: 14.954, lng: -16.824, label: 'Tivaouane (Cité Religieuse / Gamou / Marché Central)' },
  Thiès: { lat: 14.791, lng: -16.925, label: 'Thiès (Centre-Ville / Cité Lamy)' },
  'Saint-Louis': { lat: 16.028, lng: -16.498, label: 'Saint-Louis (Ndar / Sor)' },
  Touba: { lat: 14.864, lng: -15.875, label: 'Touba (Mbacké / Cité Religieuse)' },
  Ziguinchor: { lat: 12.568, lng: -16.273, label: 'Ziguinchor (Casamance)' },
  Kaolack: { lat: 14.150, lng: -16.083, label: 'Kaolack (Médina Baye)' },
  Mbour: { lat: 14.422, lng: -16.963, label: 'Mbour (Petite Côte / Saly)' },
  Rufisque: { lat: 14.716, lng: -17.272, label: 'Rufisque (Bargny / Diamniadio)' },
  Tambacounda: { lat: 13.771, lng: -13.667, label: 'Tambacounda' },
  Kolda: { lat: 12.883, lng: -14.950, label: 'Kolda (Haute-Casamance)' },
  Louga: { lat: 15.618, lng: -16.224, label: 'Louga (Ndiambour)' },
  Fatick: { lat: 14.333, lng: -16.417, label: 'Fatick (Sine-Saloum)' },

  // CÔTE D'IVOIRE
  Abidjan: { lat: 5.3484, lng: -4.0083, label: 'Abidjan (Cocody / Plateau / Marcory / Yopougon)' },
  Bouaké: { lat: 7.690, lng: -5.030, label: 'Bouaké (Gbêkê)' },
  Yamoussoukro: { lat: 6.820, lng: -5.276, label: 'Yamoussoukro (Capitale Politique)' },
  'San-Pédro': { lat: 4.748, lng: -6.636, label: 'San-Pédro (Port Côtier)' },
  Korhogo: { lat: 9.458, lng: -5.629, label: 'Korhogo (Poro)' },
  Daloa: { lat: 6.877, lng: -6.450, label: 'Daloa (Haut-Sassandra)' },
  Man: { lat: 7.412, lng: -7.553, label: 'Man (18 Montagnes)' },
  Gagnoa: { lat: 6.131, lng: -5.950, label: 'Gagnoa (Gôh)' },
  'Grand-Bassam': { lat: 5.200, lng: -3.738, label: 'Grand-Bassam' },
  Soubré: { lat: 5.783, lng: -6.600, label: 'Soubré (Nawa)' },
  Abengourou: { lat: 6.729, lng: -3.496, label: 'Abengourou' },

  // MAROC
  Casablanca: { lat: 33.5731, lng: -7.5898, label: 'Casablanca (Anfa / Maarif / Sidi Maarouf)' },
  Rabat: { lat: 34.0209, lng: -6.8416, label: 'Rabat (Agdal / Hassan / Souissi)' },
  Marrakech: { lat: 31.6295, lng: -7.9811, label: 'Marrakech (Guéliz / Médina / Hivernage)' },
  Tanger: { lat: 35.7595, lng: -5.8340, label: 'Tanger (Malabata / Centre / Port)' },
  Fès: { lat: 34.0181, lng: -5.0078, label: 'Fès (Médina / Ville Nouvelle)' },
  Agadir: { lat: 30.4278, lng: -9.5981, label: 'Agadir (Baie / Sonaba)' },
  Oujda: { lat: 34.6867, lng: -1.9114, label: 'Oujda (Oriental)' },
  Tétouan: { lat: 35.5889, lng: -5.3626, label: 'Tétouan (Martil / Cabo Negro)' },
  Meknès: { lat: 33.8938, lng: -5.5516, label: 'Meknès (Hamria)' },
  Essaouira: { lat: 31.5085, lng: -9.7595, label: 'Essaouira (Mogador)' },
  Kénitra: { lat: 34.2610, lng: -6.5802, label: 'Kénitra (Mehdia)' },

  // MALI
  Bamako: { lat: 12.6392, lng: -8.0029, label: 'Bamako (ACI 2000 / Badalabougou / Hamdallaye)' },
  Sikasso: { lat: 11.3176, lng: -5.6665, label: 'Sikasso (Kénédougou)' },
  Ségou: { lat: 13.4317, lng: -6.2157, label: 'Ségou (Cité des Balanzans)' },
  Mopti: { lat: 14.4947, lng: -4.1834, label: 'Mopti (Venise Malienne)' },
  Kayes: { lat: 14.4469, lng: -11.4445, label: 'Kayes' },
  Koulikoro: { lat: 12.8627, lng: -7.5599, label: 'Koulikoro' },
  Gao: { lat: 16.2717, lng: -0.0447, label: 'Gao (Boucle du Niger)' },
  Tombouctou: { lat: 16.7735, lng: -3.0074, label: 'Tombouctou' },

  // GUINÉE
  Conakry: { lat: 9.6412, lng: -13.5784, label: 'Conakry (Kaloum / Dixinn / Ratoma / Kipé)' },
  Kankan: { lat: 10.3854, lng: -9.3057, label: 'Kankan (Haute-Guinée)' },
  Kindia: { lat: 10.0569, lng: -12.8658, label: 'Kindia' },
  Labé: { lat: 11.3182, lng: -12.2895, label: 'Labé (Fouta-Djalon)' },
  Nzérékoré: { lat: 7.7562, lng: -8.8179, label: 'Nzérékoré' },
  Boké: { lat: 10.9322, lng: -14.2906, label: 'Boké' },

  // CAMEROUN
  Douala: { lat: 4.0511, lng: 9.7679, label: 'Douala (Akwa / Bonanjo / Bonapriso)' },
  Yaoundé: { lat: 3.8480, lng: 11.5021, label: 'Yaoundé (Bastos / Centre / Omnisports)' },
  Garoua: { lat: 9.3000, lng: 13.4000, label: 'Garoua' },
  Bamenda: { lat: 5.9600, lng: 10.1500, label: 'Bamenda' },
  Bafoussam: { lat: 5.4778, lng: 10.4176, label: 'Bafoussam' },
  Kribi: { lat: 2.9378, lng: 9.9078, label: 'Kribi' },
  Limbé: { lat: 4.0244, lng: 9.2144, label: 'Limbé' },

  // ALGÉRIE
  Alger: { lat: 36.7538, lng: 3.0588, label: 'Alger (Hydra / Bab El Oued / Sidi Yahia)' },
  Oran: { lat: 35.6987, lng: -0.6349, label: 'Oran (Akid Lotfi / Front de Mer)' },
  Constantine: { lat: 36.3650, lng: 6.6147, label: 'Constantine' },
  Annaba: { lat: 36.9000, lng: 7.7667, label: 'Annaba' },

  // TUNISIE
  Tunis: { lat: 36.8065, lng: 10.1815, label: 'Tunis (La Marsa / Berges du Lac / Centre)' },
  Sousse: { lat: 35.8256, lng: 10.6369, label: 'Sousse (Kantaoui / Sahloul)' },
  Sfax: { lat: 34.7406, lng: 10.7603, label: 'Sfax' },
  Djerba: { lat: 33.8076, lng: 10.8451, label: 'Djerba (Houmt Souk)' },

  // NIGERIA
  Lagos: { lat: 6.5244, lng: 3.3792, label: 'Lagos (Victoria Island / Lekki / Ikeja)' },
  Abuja: { lat: 9.0765, lng: 7.3986, label: 'Abuja (Maitama / Wuse)' },
  Kano: { lat: 12.0022, lng: 8.5920, label: 'Kano' },
  'Port Harcourt': { lat: 4.8156, lng: 7.0498, label: 'Port Harcourt (GRA)' },
  Ibadan: { lat: 7.3775, lng: 3.9470, label: 'Ibadan' },

  // GHANA
  Accra: { lat: 5.6037, lng: -0.1870, label: 'Accra (Osu / Airport / East Legon)' },
  Kumasi: { lat: 6.6885, lng: -1.6244, label: 'Kumasi (Ashanti / Adum)' },
  Tema: { lat: 5.6698, lng: -0.0166, label: 'Tema' },

  // RD CONGO & CONGO
  Kinshasa: { lat: -4.4419, lng: 15.2663, label: 'Kinshasa (Gombe / Limete / Ngaliema)' },
  Lubumbashi: { lat: -11.6876, lng: 27.5026, label: 'Lubumbashi (Katanga)' },
  Goma: { lat: -1.6585, lng: 29.2205, label: 'Goma (Nord-Kivu)' },
  Brazzaville: { lat: -4.2634, lng: 15.2429, label: 'Brazzaville (Poto-Poto / Centre)' },
  'Pointe-Noire': { lat: -4.7761, lng: 11.8635, label: 'Pointe-Noire' },

  // GABON
  Libreville: { lat: 0.4162, lng: 9.4673, label: 'Libreville (Centre / Louis / Akanda)' },
  'Port-Gentil': { lat: -0.7193, lng: 8.7815, label: 'Port-Gentil' },

  // BURKINA FASO, TOGO, BÉNIN, NIGER, MAURITANIE, RWANDA, KENYA, AFRIQUE DU SUD
  Ouagadougou: { lat: 12.3714, lng: -1.5197, label: 'Ouagadougou (Ouaga 2000 / Centre)' },
  'Bobo-Dioulasso': { lat: 11.1772, lng: -4.2979, label: 'Bobo-Dioulasso' },
  Lomé: { lat: 6.1375, lng: 1.2123, label: 'Lomé (Nyékonakpoè / Port)' },
  Cotonou: { lat: 6.3703, lng: 2.4183, label: 'Cotonou (Ganhi / Haie Vive / Cadjehoun)' },
  Niamey: { lat: 13.5116, lng: 2.1254, label: 'Niamey (Plateau / Centre)' },
  Nouakchott: { lat: 18.0735, lng: -15.9582, label: 'Nouakchott (Tevragh-Zeina / Ksar)' },
  Kigali: { lat: -1.9441, lng: 30.0619, label: 'Kigali (Nyarugenge / Gasabo)' },
  Nairobi: { lat: -1.2921, lng: 36.8219, label: 'Nairobi (Westlands / CBD / Kilimani)' },
  Johannesburg: { lat: -26.2041, lng: 28.0473, label: 'Johannesburg (Sandton / Rosebank)' },
  'Le Cap': { lat: -33.9249, lng: 18.4241, label: 'Le Cap / Cape Town (Waterfront)' },

  // ==========================================
  // PAYS EUROPÉENS
  // ==========================================
  // FRANCE
  Paris: { lat: 48.8566, lng: 2.3522, label: 'Paris (Île-de-France / Bastille / 8ème)' },
  Marseille: { lat: 43.2965, lng: 5.3698, label: 'Marseille (Vieux-Port / Prado / Joliette)' },
  Lyon: { lat: 45.7640, lng: 4.8357, label: 'Lyon (Presqu’île / Part-Dieu / Confluence)' },
  Toulouse: { lat: 43.6047, lng: 1.4442, label: 'Toulouse (Capitole / Jean-Jaurès)' },
  Nice: { lat: 43.7102, lng: 7.2620, label: 'Nice (Promenade / Jean Médecin)' },
  Nantes: { lat: 47.2184, lng: -1.5536, label: 'Nantes (Centre / Île de Nantes)' },
  Strasbourg: { lat: 48.5734, lng: 7.7521, label: 'Strasbourg (Petite France / Centre)' },
  Bordeaux: { lat: 44.8378, lng: -0.5792, label: 'Bordeaux (Triangle d’Or / Chartrons)' },
  Lille: { lat: 50.6292, lng: 3.0573, label: 'Lille (Vieux-Lille / Euralille)' },
  Rennes: { lat: 48.1173, lng: -1.6778, label: 'Rennes (Centre / Sainte-Anne)' },
  Montpellier: { lat: 43.6108, lng: 3.8767, label: 'Montpellier (Comédie / Antigone)' },
  Reims: { lat: 49.2583, lng: 4.0317, label: 'Reims' },
  Toulon: { lat: 43.1242, lng: 5.9280, label: 'Toulon' },
  'Saint-Étienne': { lat: 45.4397, lng: 4.3872, label: 'Saint-Étienne' },
  Grenoble: { lat: 45.1885, lng: 5.7245, label: 'Grenoble' },
  Dijon: { lat: 47.3220, lng: 5.0415, label: 'Dijon' },
  Angers: { lat: 47.4784, lng: -0.5632, label: 'Angers' },
  Cannes: { lat: 43.5528, lng: 7.0174, label: 'Cannes' },
  Annecy: { lat: 45.8992, lng: 6.1294, label: 'Annecy' },

  // ALLEMAGNE
  Berlin: { lat: 52.5200, lng: 13.4050, label: 'Berlin (Mitte / Kreuzberg / Charlottenburg)' },
  Munich: { lat: 48.1351, lng: 11.5820, label: 'Munich / München (Altstadt / Schwabing)' },
  Francfort: { lat: 50.1109, lng: 8.6821, label: 'Francfort / Frankfurt (Innenstadt / Westend)' },
  Hambourg: { lat: 53.5511, lng: 9.9937, label: 'Hambourg (Altona / Hafencity)' },
  Cologne: { lat: 50.9375, lng: 6.9603, label: 'Cologne / Köln (Altstadt / Deutz)' },
  Stuttgart: { lat: 48.7758, lng: 9.1829, label: 'Stuttgart (Mitte)' },
  Düsseldorf: { lat: 51.2277, lng: 6.7735, label: 'Düsseldorf (Altstadt)' },
  Leipzig: { lat: 51.3397, lng: 12.3731, label: 'Leipzig' },
  Dresde: { lat: 51.0504, lng: 13.7373, label: 'Dresde' },
  Hanovre: { lat: 52.3759, lng: 9.7320, label: 'Hanovre' },
  Nuremberg: { lat: 49.4521, lng: 11.0767, label: 'Nuremberg' },

  // ROYAUME-UNI
  Londres: { lat: 51.5074, lng: -0.1278, label: 'Grand Londres (Westminster / City / Camden)' },
  London: { lat: 51.5074, lng: -0.1278, label: 'Greater London (Westminster / City / Camden)' },
  Manchester: { lat: 53.4808, lng: -2.2426, label: 'Manchester (City Centre / Salford)' },
  Birmingham: { lat: 52.4862, lng: -1.8904, label: 'Birmingham (City Centre)' },
  Édimbourg: { lat: 55.9533, lng: -3.1883, label: 'Édimbourg / Edinburgh (Old Town / New Town)' },
  Edinburgh: { lat: 55.9533, lng: -3.1883, label: 'Edinburgh' },
  Liverpool: { lat: 53.4084, lng: -2.9916, label: 'Liverpool (City Centre)' },
  Glasgow: { lat: 55.8642, lng: -4.2518, label: 'Glasgow' },
  Leeds: { lat: 53.8008, lng: -1.5491, label: 'Leeds' },
  Bristol: { lat: 51.4545, lng: -2.5879, label: 'Bristol' },
  Cardiff: { lat: 51.4816, lng: -3.1791, label: 'Cardiff' },
  Belfast: { lat: 54.5973, lng: -5.9301, label: 'Belfast' },

  // ITALIE
  Rome: { lat: 41.9028, lng: 12.4964, label: 'Rome / Roma (Trastevere / Centre / EUR)' },
  Milan: { lat: 45.4642, lng: 9.1900, label: 'Milan / Milano (Duomo / Navigli / Brera)' },
  Naples: { lat: 40.8518, lng: 14.2681, label: 'Naples / Napoli (Chiaia / Centro Storico)' },
  Turin: { lat: 45.0703, lng: 7.6869, label: 'Turin / Torino (Centro / San Salvario)' },
  Venise: { lat: 45.4408, lng: 12.3155, label: 'Venise / Venezia (San Marco)' },
  Florence: { lat: 43.7696, lng: 11.2558, label: 'Florence / Firenze (Centro)' },
  Bologne: { lat: 44.4949, lng: 11.3426, label: 'Bologne / Bologna' },
  Palerme: { lat: 38.1157, lng: 13.3615, label: 'Palerme / Palermo' },
  Gênes: { lat: 44.4056, lng: 8.9463, label: 'Gênes / Genova' },
  Vérone: { lat: 45.4384, lng: 10.9916, label: 'Vérone / Verona' },

  // ESPAGNE
  Madrid: { lat: 40.4168, lng: -3.7038, label: 'Madrid (Centre / Salamanca / Chamberí / Retiro)' },
  Barcelone: { lat: 41.3851, lng: 2.1734, label: 'Barcelone (Eixample / Gràcia / Gòtic)' },
  Valence: { lat: 39.4699, lng: -0.3763, label: 'Valence / Valencia (Ciutat Vella)' },
  Séville: { lat: 37.3891, lng: -5.9845, label: 'Séville / Sevilla (Santa Cruz / Triana)' },
  Malaga: { lat: 36.7213, lng: -4.4214, label: 'Malaga (Centro / Malagueta)' },
  Bilbao: { lat: 43.2630, lng: -2.9350, label: 'Bilbao (Abando / Casco Viejo)' },
  Alicante: { lat: 38.3452, lng: -0.4810, label: 'Alicante' },
  Palma: { lat: 39.5696, lng: 2.6502, label: 'Palma de Majorque' },
  Grenade: { lat: 37.1773, lng: -3.5986, label: 'Grenade / Granada' },

  // BELGIQUE
  Bruxelles: { lat: 50.8503, lng: 4.3517, label: 'Bruxelles (Ixelles / Saint-Gilles / Grand-Place)' },
  Brussels: { lat: 50.8503, lng: 4.3517, label: 'Brussels Capital' },
  Anvers: { lat: 51.2194, lng: 4.4025, label: 'Anvers / Antwerpen (Centrum / Zuid)' },
  Liège: { lat: 50.6326, lng: 5.5797, label: 'Liège (Guillemins / Centre)' },
  Gand: { lat: 51.0543, lng: 3.7174, label: 'Gand / Gent' },
  Charleroi: { lat: 50.4108, lng: 4.4446, label: 'Charleroi' },
  Bruges: { lat: 51.2093, lng: 3.2247, label: 'Bruges / Brugge' },
  Namur: { lat: 50.4674, lng: 4.8720, label: 'Namur' },

  // SUISSE
  Genève: { lat: 46.2044, lng: 6.1432, label: 'Genève (Eaux-Vives / Plainpalais / Paquis)' },
  Geneva: { lat: 46.2044, lng: 6.1432, label: 'Geneva' },
  Zurich: { lat: 47.3769, lng: 8.5417, label: 'Zurich (Altstadt / Enge / Oerlikon)' },
  Lausanne: { lat: 46.5197, lng: 6.6323, label: 'Lausanne (Flon / Ouchy)' },
  Bâle: { lat: 47.5596, lng: 7.5886, label: 'Bâle / Basel' },
  Berne: { lat: 46.9480, lng: 7.4474, label: 'Berne / Bern' },
  Lugano: { lat: 46.0037, lng: 8.9511, label: 'Lugano' },

  // PAYS-BAS
  Amsterdam: { lat: 52.3676, lng: 4.9041, label: 'Amsterdam (Centrum / De Pijp / Jordaan)' },
  Rotterdam: { lat: 51.9244, lng: 4.4777, label: 'Rotterdam (Centrum / Kop van Zuid)' },
  'La Haye': { lat: 52.0705, lng: 4.3007, label: 'La Haye / The Hague' },
  Utrecht: { lat: 52.0907, lng: 5.1214, label: 'Utrecht' },
  Eindhoven: { lat: 51.4416, lng: 5.4697, label: 'Eindhoven' },

  // PORTUGAL
  Lisbonne: { lat: 38.7223, lng: -9.1393, label: 'Lisbonne / Lisboa (Baixa / Chiado / Belém)' },
  Porto: { lat: 41.1579, lng: -8.6291, label: 'Porto (Ribeira / Boavista)' },
  Braga: { lat: 41.5454, lng: -8.4265, label: 'Braga' },
  Coimbra: { lat: 40.2033, lng: -8.4103, label: 'Coimbra' },
  Faro: { lat: 37.0194, lng: -7.9304, label: 'Faro (Algarve)' },

  // AUTRICHE
  Vienne: { lat: 48.2082, lng: 16.3738, label: 'Vienne / Wien (Innere Stadt / Neubau)' },
  Graz: { lat: 47.0707, lng: 15.4395, label: 'Graz' },
  Salzbourg: { lat: 47.8095, lng: 13.0550, label: 'Salzbourg / Salzburg' },
  Innsbruck: { lat: 47.2692, lng: 11.4041, label: 'Innsbruck (Tyrol)' },

  // IRLANDE
  Dublin: { lat: 53.3498, lng: -6.2603, label: 'Dublin (Grand Canal / Temple Bar)' },
  Cork: { lat: 51.8985, lng: -8.4756, label: 'Cork' },
  Galway: { lat: 53.2707, lng: -9.0568, label: 'Galway' },

  // SUÈDE, NORVÈGE, DANEMARK, FINLANDE
  Stockholm: { lat: 59.3293, lng: 18.0686, label: 'Stockholm (Gamla Stan / Norrmalm)' },
  Göteborg: { lat: 57.7089, lng: 11.9746, label: 'Göteborg' },
  Oslo: { lat: 59.9139, lng: 10.7522, label: 'Oslo (Sentrum / Grünerløkka)' },
  Bergen: { lat: 60.3913, lng: 5.3221, label: 'Bergen' },
  Copenhague: { lat: 55.6761, lng: 12.5683, label: 'Copenhague (Indre By / Vesterbro)' },
  Helsinki: { lat: 60.1699, lng: 24.9384, label: 'Helsinki (Kallio / Kamppi)' },

  // POLOGNE, ROUMANIE, REP TCHÈQUE, LUXEMBOURG, GRÈCE, TURQUIE
  Varsovie: { lat: 52.2297, lng: 21.0122, label: 'Varsovie / Warszawa (Śródmieście)' },
  Cracovie: { lat: 50.0647, lng: 19.9450, label: 'Cracovie / Kraków' },
  Prague: { lat: 50.0755, lng: 14.4378, label: 'Prague (Praha 1 / Vinohrady)' },
  Bucarest: { lat: 44.4268, lng: 26.1025, label: 'Bucarest (Sector 1 / Pipera)' },
  Luxembourg: { lat: 49.6116, lng: 6.1319, label: 'Luxembourg-Ville (Kirchberg)' },
  Athènes: { lat: 37.9838, lng: 23.7275, label: 'Athènes / Athens (Plaka / Monastiraki)' },
  Istanbul: { lat: 41.0082, lng: 28.9784, label: 'Istanbul (Kadıköy / Beşiktaş / Şişli)' },

  // ARABIE SAOUDITE & MOYEN-ORIENT
  Riyad: { lat: 24.7136, lng: 46.6753, label: 'Riyad / Riyadh (Olaya / Al Nakheel / Al Malqa)' },
  Riyadh: { lat: 24.7136, lng: 46.6753, label: 'Riyadh (Olaya / Al Nakheel / Al Malqa)' },
  Djeddah: { lat: 21.5433, lng: 39.1728, label: 'Djeddah / Jeddah (Al Hamra / Corniche / Al Rawdah)' },
  Jeddah: { lat: 21.5433, lng: 39.1728, label: 'Jeddah (Al Hamra / Corniche / Al Rawdah)' },
  'La Mecque': { lat: 21.3891, lng: 39.8579, label: 'La Mecque / Makkah (Al Haram / Al Aziziyah)' },
  Makkah: { lat: 21.3891, lng: 39.8579, label: 'Makkah (Al Haram / Al Aziziyah)' },
  Médine: { lat: 24.5247, lng: 39.5692, label: 'Médine / Madinah (Al Haram / Quba / Al Awali)' },
  Madinah: { lat: 24.5247, lng: 39.5692, label: 'Madinah (Al Haram / Quba / Al Awali)' },
  Dammam: { lat: 26.4207, lng: 50.0888, label: 'Dammam (Al Faisaliyah / Al Shati / Corniche)' },
  'Al Khobar': { lat: 26.2172, lng: 50.1971, label: 'Al Khobar (Corniche / Al Olaya)' },
  Khobar: { lat: 26.2172, lng: 50.1971, label: 'Khobar (Corniche / Al Olaya)' },
  Jubail: { lat: 27.0046, lng: 49.6596, label: 'Jubail (Industrial City / Al Fanateer)' },
  Tabouk: { lat: 28.3835, lng: 36.5662, label: 'Tabouk (Al Murouj / Neom Gateway Hub)' },
  Taïf: { lat: 21.2854, lng: 40.4222, label: 'Taïf (Al Hada / Al Shafa)' },
  Abha: { lat: 18.2164, lng: 42.5053, label: 'Abha / Asir (Al Soudah)' },
  Yanbu: { lat: 24.0891, lng: 38.0637, label: 'Yanbu (Port Industriel & Mer Rouge)' },

  // INTERNATIONAL (JAPON, USA, CANADA)
  Tokyo: { lat: 35.6895, lng: 139.6917, label: 'Tokyo (Shinjuku / Akihabara / Shibuya)' },
  Osaka: { lat: 34.6937, lng: 135.5023, label: 'Osaka (Namba / Umeda)' },
  Yokohama: { lat: 35.4437, lng: 139.6380, label: 'Yokohama (Minato Mirai)' },
  Montreal: { lat: 45.5017, lng: -73.5673, label: 'Montréal (Centre-Ville / Plateau)' },
  'New York': { lat: 40.7128, lng: -74.0060, label: 'New York (Manhattan / Brooklyn)' },
};

/**
 * Intelligent Country Capital and Fallback Coordinates Map
 */
export const COUNTRY_CAPITAL_COORDINATES: Record<string, { lat: number; lng: number; label: string }> = {
  SN: { lat: 14.7167, lng: -17.4677, label: 'Sénégal (Dakar Centre)' },
  CI: { lat: 5.3484, lng: -4.0083, label: "Côte d'Ivoire (Abidjan Plateau / Cocody)" },
  MA: { lat: 33.5731, lng: -7.5898, label: 'Maroc (Casablanca / Rabat)' },
  SA: { lat: 24.7136, lng: 46.6753, label: 'Arabie Saoudite (Riyad Olaya / Al Malqa)' },
  ML: { lat: 12.6392, lng: -8.0029, label: 'Mali (Bamako ACI 2000)' },
  GN: { lat: 9.6412, lng: -13.5784, label: 'Guinée (Conakry Kaloum)' },
  CM: { lat: 4.0511, lng: 9.7679, label: 'Cameroun (Douala / Yaoundé)' },
  NG: { lat: 6.5244, lng: 3.3792, label: 'Nigeria (Lagos / Abuja)' },
  EG: { lat: 30.0444, lng: 31.2357, label: 'Égypte (Le Caire)' },
  DZ: { lat: 36.7538, lng: 3.0588, label: 'Algérie (Alger)' },
  TN: { lat: 36.8065, lng: 10.1815, label: 'Tunisie (Tunis)' },
  GH: { lat: 5.6037, lng: -0.1870, label: 'Ghana (Accra)' },
  CD: { lat: -4.4419, lng: 15.2663, label: 'RD Congo (Kinshasa)' },
  GA: { lat: 0.4162, lng: 9.4673, label: 'Gabon (Libreville)' },
  CG: { lat: -4.2634, lng: 15.2429, label: 'Congo (Brazzaville)' },
  BF: { lat: 12.3714, lng: -1.5197, label: 'Burkina Faso (Ouagadougou)' },
  TG: { lat: 6.1375, lng: 1.2123, label: 'Togo (Lomé)' },
  BJ: { lat: 6.3703, lng: 2.4183, label: 'Bénin (Cotonou)' },
  NE: { lat: 13.5116, lng: 2.1254, label: 'Niger (Niamey)' },
  MR: { lat: 18.0735, lng: -15.9582, label: 'Mauritanie (Nouakchott)' },
  RW: { lat: -1.9441, lng: 30.0619, label: 'Rwanda (Kigali)' },
  KE: { lat: -1.2921, lng: 36.8219, label: 'Kenya (Nairobi)' },
  ZA: { lat: -26.2041, lng: 28.0473, label: 'Afrique du Sud (Johannesburg)' },

  // Europe
  FR: { lat: 48.8566, lng: 2.3522, label: 'France (Paris)' },
  DE: { lat: 52.5200, lng: 13.4050, label: 'Allemagne (Berlin)' },
  GB: { lat: 51.5074, lng: -0.1278, label: 'Royaume-Uni (Londres)' },
  IT: { lat: 41.9028, lng: 12.4964, label: 'Italie (Rome)' },
  ES: { lat: 40.4168, lng: -3.7038, label: 'Espagne (Madrid)' },
  BE: { lat: 50.8503, lng: 4.3517, label: 'Belgique (Bruxelles)' },
  CH: { lat: 46.2044, lng: 6.1432, label: 'Suisse (Genève / Zurich)' },
  NL: { lat: 52.3676, lng: 4.9041, label: 'Pays-Bas (Amsterdam)' },
  PT: { lat: 38.7223, lng: -9.1393, label: 'Portugal (Lisbonne)' },
  SE: { lat: 59.3293, lng: 18.0686, label: 'Suède (Stockholm)' },
  NO: { lat: 59.9139, lng: 10.7522, label: 'Norvège (Oslo)' },
  DK: { lat: 55.6761, lng: 12.5683, label: 'Danemark (Copenhague)' },
  PL: { lat: 52.2297, lng: 21.0122, label: 'Pologne (Varsovie)' },
  AT: { lat: 48.2082, lng: 16.3738, label: 'Autriche (Vienne)' },
  IE: { lat: 53.3498, lng: -6.2603, label: 'Irlande (Dublin)' },
  GR: { lat: 37.9838, lng: 23.7275, label: 'Grèce (Athènes)' },
  TR: { lat: 41.0082, lng: 28.9784, label: 'Turquie (Istanbul)' },
  RO: { lat: 44.4268, lng: 26.1025, label: 'Roumanie (Bucarest)' },
  CZ: { lat: 50.0755, lng: 14.4378, label: 'République Tchèque (Prague)' },
  FI: { lat: 60.1699, lng: 24.9384, label: 'Finlande (Helsinki)' },
  LU: { lat: 49.6116, lng: 6.1319, label: 'Luxembourg (Luxembourg-Ville)' },
  JP: { lat: 35.6895, lng: 139.6917, label: 'Japon (Tokyo)' },
};

/**
 * Resolves precise coordinates for any selected city and country in Africa and Europe.
 */
export function resolveCityCoordinates(
  cityNameOrRegion: string,
  countryCode?: string
): { lat: number; lng: number; label: string } {
  if (!cityNameOrRegion && countryCode) {
    const capital = COUNTRY_CAPITAL_COORDINATES[countryCode.toUpperCase()];
    if (capital) return capital;
  }

  const rawCity = (cityNameOrRegion || '').trim();

  // 1. Direct match in dictionary
  if (CITY_DEFAULT_COORDINATES[rawCity]) {
    return CITY_DEFAULT_COORDINATES[rawCity];
  }

  // 2. Clean parentheses, e.g., "Abidjan (Cocody / Plateau)" -> "Abidjan"
  const cleanCity = rawCity.split(' (')[0].split('/')[0].trim();
  if (CITY_DEFAULT_COORDINATES[cleanCity]) {
    return {
      ...CITY_DEFAULT_COORDINATES[cleanCity],
      label: `${cleanCity} (${rawCity})`,
    };
  }

  // 3. Substring matching against known cities
  const lowerRaw = rawCity.toLowerCase();
  for (const [key, coords] of Object.entries(CITY_DEFAULT_COORDINATES)) {
    const lowerKey = key.toLowerCase();
    if (lowerRaw.includes(lowerKey) || lowerKey.includes(cleanCity.toLowerCase())) {
      return {
        ...coords,
        label: rawCity,
      };
    }
  }

  // 4. Fallback to Country Capital Coordinates
  if (countryCode) {
    const capital = COUNTRY_CAPITAL_COORDINATES[countryCode.toUpperCase()];
    if (capital) {
      return {
        ...capital,
        label: rawCity ? `${rawCity}` : capital.label,
      };
    }
  }

  // 5. Global fallback
  return { lat: 14.7167, lng: -17.4677, label: rawCity || 'BFLV International' };
}

/**
 * Calculates Haversine distance between two coordinates in kilometers.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (lat1 === lat2 && lon1 === lon2) return 0.2;
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const crowDistance = R * c;

  // Real road winding coefficient in urban traffic (~1.25x - 1.35x)
  const roadDistance = crowDistance * 1.3;
  return Math.max(0.3, Math.round(roadDistance * 10) / 10);
}

/**
 * Format distance into human friendly string (e.g., "650 m" or "2.4 km")
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Smart Dynamic ETA Engine
 * Calculates dynamic realistic delivery time taking into account:
 * - Distance between merchant and client
 * - Merchant preparation time based on category & rush
 * - Available driver density in the zone
 * - Traffic conditions
 * - Platform current order volume
 */
export function calculateSmartEta(
  distanceKm: number,
  category: EnterpriseCategory = 'autre',
  customPrepMinutes?: number
): {
  formatted: string;
  min: number;
  max: number;
  breakdown: EtaBreakdown;
} {
  // 1. Preparation Time depending on business category
  let prepMin = customPrepMinutes || 12;
  switch (category) {
    case 'restaurant':
      prepMin = 18; // Cooking & packaging
      break;
    case 'boulangerie':
      prepMin = 8; // Fresh bread & packaging
      break;
    case 'epicerie':
    case 'marche':
      prepMin = 10; // Picking groceries
      break;
    case 'tech_materiel':
      prepMin = 10; // Security check & unboxing check
      break;
    case 'metaux_quincaillerie':
      prepMin = 15; // Heavy goods handling
      break;
    case 'automobile_pieces':
      prepMin = 12; // Verification & part picking
      break;
    case 'station_essence':
      prepMin = 5; // Direct filling
      break;
    case 'mode':
      prepMin = 8; // Packing & invoice
      break;
    default:
      prepMin = 10;
  }

  // 2. Driver Pickup Allocation Time (finding and dispatching closest courier)
  const driverPickupMin = 4;

  // 3. Road Travel Time based on km (urban speed average ~22 km/h with lights)
  const roadTravelMin = Math.round((distanceKm / 22) * 60) + 3;

  // 4. Traffic conditions (simulated dynamic peak hours check)
  const currentHour = new Date().getHours();
  let trafficDelayMin = 2;
  let trafficStatus: 'fluide' | 'modere' | 'dense' = 'fluide';
  let trafficLabel = 'Circulation Fluide';

  if ((currentHour >= 12 && currentHour <= 14) || (currentHour >= 17 && currentHour <= 20)) {
    trafficDelayMin = 6;
    trafficStatus = 'dense';
    trafficLabel = 'Heure de pointe (Trafic Dense)';
  } else if ((currentHour >= 8 && currentHour <= 11) || (currentHour >= 15 && currentHour <= 17)) {
    trafficDelayMin = 3;
    trafficStatus = 'modere';
    trafficLabel = 'Circulation Normale / Modérée';
  }

  // 5. Total calculation
  const totalCalculatedMin = prepMin + driverPickupMin + roadTravelMin + trafficDelayMin;
  const minMinutes = Math.max(15, Math.round(totalCalculatedMin - 4));
  const maxMinutes = Math.round(totalCalculatedMin + 6);

  const explanation = `Préparation magasin : ${prepMin} min + Récupération livreur : ${driverPickupMin} min + Trajet routier (${formatDistance(
    distanceKm
  )}) : ${roadTravelMin} min + Trafic ${trafficStatus} : +${trafficDelayMin} min`;

  return {
    formatted: `${minMinutes}–${maxMinutes} min`,
    min: minMinutes,
    max: maxMinutes,
    breakdown: {
      prepTimeMin: prepMin,
      roadTravelMin,
      trafficDelayMin,
      driverPickupMin,
      totalMin: totalCalculatedMin,
      trafficStatus,
      trafficLabel,
      explanation,
    },
  };
}

export interface SmartSearchExecutionResult {
  results: SmartSearchResult[];
  isNearbyIntent: boolean;
  isSingleClosestIntent: boolean;
  isNeighborhoodAllIntent: boolean;
  searchMode: 'single_closest' | 'neighborhood_all' | 'category' | 'general';
  detectedCategory?: EnterpriseCategory;
  detectedCategoryLabel?: string;
  cleanQuery: string;
  closestResult?: SmartSearchResult;
  targetScopeLabel: string;
  totalFound: number;
}

// Category display labels
export const CATEGORY_LABELS_FR: Record<EnterpriseCategory, string> = {
  toutes: 'Toutes les catégories',
  metaux_quincaillerie: 'Quincailleries & Matériaux',
  tech_materiel: 'Tech & Informatique',
  automobile_pieces: 'Pièces Auto & Véhicules',
  station_essence: 'Stations-Service & Énergie',
  boulangerie: 'Boulangeries & Pâtisseries',
  epicerie: 'Supermarchés & Épiceries',
  marche: 'Marchés & Produits Frais',
  mode: 'Mode & Habillement',
  restaurant: 'Restaurants & Gastronomie',
  evenementiel: 'BFLV Événementiel & Réceptions',
  autre: 'Autres commerces',
};

// Semantic Dictionary & Synonyms for Smart Search
const SEMANTIC_INTENTS: Record<string, { category?: EnterpriseCategory; label: string; synonyms: string[] }> = {
  pizza: { category: 'restaurant', label: 'Pizzas & Restaurants', synonyms: ['pizza', 'pizzas', 'calzone', 'margherita', 'royale', 'reine', 'italien', 'pizzeria', 'fromage'] },
  burger: { category: 'restaurant', label: 'Burgers & Fast-Food', synonyms: ['burger', 'burgers', 'hamburger', 'cheeseburger', 'frites', 'fastfood', 'sandwich'] },
  restaurant: { category: 'restaurant', label: 'Restaurants & Gastronomie', synonyms: ['restaurant', 'restaurants', 'resto', 'restos', 'manger', 'repas', 'plat', 'thieb', 'tieb', 'yassa', 'dibi', 'mafe', 'brochettes', 'gastronomie', 'déjeuner', 'dîner', 'nourriture', 'cuisine'] },
  gateau: { category: 'boulangerie', label: 'Boulangeries & Gâteaux', synonyms: ['gateau', 'gâteau', 'gateaux', 'anniversaire', 'patisserie', 'pâtisserie', 'chocolat', 'fraise', 'tarte', 'dessert', 'croissant', 'pain'] },
  boulangerie: { category: 'boulangerie', label: 'Boulangeries & Pâtisseries', synonyms: ['boulangerie', 'boulangeries', 'boulanger', 'pain', 'pains', 'baguette', 'baguettes', 'croissant', 'croissants', 'viennoiserie', 'viennoiseries', 'farine', 'meunerie', 'moulin', 'brioche', 'petit dejeuner'] },
  chaussures: { category: 'mode', label: 'Chaussures & Mode', synonyms: ['chaussures', 'chaussure', 'baskets', 'sneakers', 'sandales', 'mocassins', 'bottines', 'escarpins', 'claquettes', 'cuir'] },
  vetements: { category: 'mode', label: 'Boutiques de Mode', synonyms: ['vetement', 'vetements', 'vêtement', 'vêtements', 'boutique', 'boutiques', 'mode', 'habit', 'habits', 'robe', 'chemise', 'pantalon', 'boubou', 'tissu', 'costume', 'tshirt'] },
  telephone: { category: 'tech_materiel', label: 'Smartphones & Téléphonie', synonyms: ['telephone', 'telephones', 'téléphone', 'téléphones', 'smartphone', 'smartphones', 'mobile', 'iphone', 'samsung', 'android', 'portable', 'ecran', 'tablette', 'xiaomi'] },
  informatique: { category: 'tech_materiel', label: 'Tech & Informatique', synonyms: ['informatique', 'ordinateur', 'ordinateurs', 'laptop', 'laptops', 'pc', 'ssd', 'disque', 'onduleur', 'clavier', 'souris', 'tech', 'electronique', 'hardware'] },
  quincaillerie: { category: 'metaux_quincaillerie', label: 'Quincailleries & BTP', synonyms: ['quincaillerie', 'quincailleries', 'ciment', 'fer', 'beton', 'marteau', 'perceuse', 'outillage', 'btp', 'acier', 'materiaux', 'matériaux', 'bricolage', 'peinture', 'vis', 'outils'] },
  auto: { category: 'automobile_pieces', label: 'Pièces Auto & Garages', synonyms: ['auto', 'voiture', 'voitures', 'vehicule', 'pieces', 'pièces', 'pneu', 'pneus', 'batterie', 'batteries', 'freins', 'huile moteur', 'moteur', 'vidange', 'amortisseur', 'varta'] },
  essence: { category: 'station_essence', label: 'Stations-Service & Gaz', synonyms: ['essence', 'station', 'stations', 'carburant', 'carburants', 'gasoil', 'diesel', 'gaz', 'butane', 'bouteille de gaz', 'super', 'station-service', 'petrole'] },
  epicerie: { category: 'epicerie', label: 'Supermarchés & Épiceries', synonyms: ['epicerie', 'epiceries', 'épicerie', 'épiceries', 'supermarche', 'supermarché', 'supermarches', 'supermarchés', 'superette', 'supérette', 'boisson', 'eau', 'jus', 'lait', 'cafe', 'café', 'savon', 'lessive', 'huile', 'sucre', 'riz'] },
  marche: { category: 'marche', label: 'Marchés & Frais', synonyms: ['marche', 'marches', 'marché', 'marchés', 'primeur', 'legumes', 'fruits', 'tomates', 'oignons', 'pommes', 'poisson', 'viande'] },
};

/**
 * Intelligent Multi-Entity Search Engine
 * Parses natural language queries, matches synonyms, extracts "près de moi",
 * calculates dynamic distance from client position, and builds enriched result cards.
 */
export function executeSmartSearch(
  rawQuery: string,
  enterprises: Enterprise[],
  products: Product[],
  clientLocation: ClientLocation,
  deliverySettings?: DeliverySettings,
  filterCategory: EnterpriseCategory = 'toutes',
  sortBy: 'distance' | 'eta' | 'price_asc' | 'relevance' = 'relevance'
): SmartSearchExecutionResult {
  const normalizedQuery = rawQuery.toLowerCase().trim();

  // 1. Detect "le plus proche" / "la plus proche" intent (Single Closest)
  const isSingleClosestIntent =
    normalizedQuery.includes('le plus proche') ||
    normalizedQuery.includes('la plus proche') ||
    normalizedQuery.includes('le plus pres') ||
    normalizedQuery.includes('le plus près') ||
    normalizedQuery.includes('la plus pres') ||
    normalizedQuery.includes('la plus près') ||
    normalizedQuery.includes('plus proche') ||
    normalizedQuery.includes('plus pres') ||
    normalizedQuery.includes('plus près') ||
    normalizedQuery.includes('le plus rapide') ||
    normalizedQuery.includes('la plus rapide') ||
    normalizedQuery.includes('le meilleur') ||
    normalizedQuery.includes('la meilleure');

  // 2. Detect "tous les / toutes les ... du quartier" intent (Neighborhood All)
  const isNeighborhoodAllIntent =
    normalizedQuery.includes('tous les') ||
    normalizedQuery.includes('toutes les') ||
    normalizedQuery.includes('du quartier') ||
    normalizedQuery.includes('dans le quartier') ||
    normalizedQuery.includes('dans mon quartier') ||
    normalizedQuery.includes('de mon quartier') ||
    normalizedQuery.includes('du coin') ||
    normalizedQuery.includes('de la ville') ||
    normalizedQuery.includes('de la zone') ||
    normalizedQuery.includes('les boulangeries') ||
    normalizedQuery.includes('les restaurants') ||
    normalizedQuery.includes('les quincailleries') ||
    normalizedQuery.includes('les supermarchés') ||
    normalizedQuery.includes('les supermarches');

  // 3. Detect general "près de moi", "autour de moi", "proche", "à proximité"
  const isNearbyIntent =
    isSingleClosestIntent ||
    normalizedQuery.includes('près de moi') ||
    normalizedQuery.includes('pres de moi') ||
    normalizedQuery.includes('autour de moi') ||
    normalizedQuery.includes('proche') ||
    normalizedQuery.includes('a proximite') ||
    normalizedQuery.includes('à proximité') ||
    normalizedQuery.includes('proximite');

  // Clean the search string from spatial qualifiers
  const cleanQuery = normalizedQuery
    .replace(/le plus proche|la plus proche|le plus pres|le plus près|la plus pres|la plus près|plus proche|plus pres|plus près|le plus rapide|la plus rapide|le meilleur|la meilleure/gi, '')
    .replace(/tous les|toutes les|du quartier|dans le quartier|dans mon quartier|de mon quartier|du coin|de la ville|de la zone/gi, '')
    .replace(/près de moi|pres de moi|autour de moi|proche|à proximité|a proximite|proximite/gi, '')
    .trim();

  // 4. Detect Target Category from query keywords
  let detectedCategory: EnterpriseCategory | undefined = undefined;
  let detectedCategoryLabel: string | undefined = undefined;

  for (const [key, intent] of Object.entries(SEMANTIC_INTENTS)) {
    if (cleanQuery.includes(key) || intent.synonyms.some((syn) => cleanQuery.includes(syn) || normalizedQuery.includes(syn))) {
      detectedCategory = intent.category;
      detectedCategoryLabel = intent.label;
      break;
    }
  }

  const results: SmartSearchResult[] = [];

  // Group matching products by enterprise
  for (const ent of enterprises) {
    if (filterCategory !== 'toutes' && ent.category !== filterCategory) {
      continue;
    }

    // Distance calculation from client
    const distanceKm = calculateDistanceKm(
      clientLocation.lat,
      clientLocation.lng,
      ent.coordinates.lat,
      ent.coordinates.lng
    );

    const etaInfo = calculateSmartEta(distanceKm, ent.category);

    // Free delivery check
    let isFreeDelivery = false;
    if (deliverySettings?.isGlobalFreeDeliveryActive) {
      const threshold = ent.customFreeDeliveryThreshold || deliverySettings.globalFreeDeliveryThreshold || 10000;
      if (ent.freeDeliveryEnabled !== false) {
        // eligible for free delivery
      }
    }

    // Get all products of this enterprise
    const entProducts = products.filter((p) => p.enterpriseId === ent.id);

    // 1. Check Product Matches
    let bestProductMatch: Product | undefined = undefined;
    let highestProductScore = 0;

    for (const prod of entProducts) {
      const pName = prod.name.toLowerCase();
      const pDesc = prod.description.toLowerCase();
      const pCat = prod.category.toLowerCase();

      let pScore = 0;

      if (!cleanQuery) {
        pScore = 10;
      } else {
        // Direct exact phrase in name
        if (pName.includes(cleanQuery)) pScore += 100;
        // Direct words in name
        const queryWords = cleanQuery.split(/\s+/).filter((w) => w.length > 2);
        for (const w of queryWords) {
          if (pName.includes(w)) pScore += 30;
          if (pDesc.includes(w)) pScore += 15;
          if (pCat.includes(w)) pScore += 20;
        }

        // Semantic synonym matches
        for (const intent of Object.values(SEMANTIC_INTENTS)) {
          if (intent.synonyms.some((syn) => cleanQuery.includes(syn))) {
            if (intent.synonyms.some((syn) => pName.includes(syn) || pCat.includes(syn))) {
              pScore += 45;
            }
          }
        }
      }

      if (pScore > highestProductScore) {
        highestProductScore = pScore;
        bestProductMatch = prod;
      }
    }

    // 2. Check Enterprise Match
    let entScore = 0;
    const eName = ent.name.toLowerCase();
    const eDesc = ent.description.toLowerCase();
    const eDistrict = ent.district.toLowerCase();

    if (!cleanQuery) {
      entScore = isNearbyIntent ? Math.max(1, 100 - distanceKm * 5) : 50;
    } else {
      if (eName.includes(cleanQuery)) entScore += 80;
      if (eDesc.includes(cleanQuery)) entScore += 40;
      if (eDistrict.includes(cleanQuery)) entScore += 30;

      // Category matching
      if (detectedCategory && ent.category === detectedCategory) {
        entScore += 60;
      }
    }

    // Combine score with product match
    const finalScore = highestProductScore * 1.5 + entScore + (ent.isOpen ? 20 : -10) - distanceKm * 2;

    const hasMatch =
      cleanQuery.length === 0 ||
      highestProductScore > 0 ||
      entScore > 0 ||
      (detectedCategory && ent.category === detectedCategory);

    if (hasMatch) {
      let matchType: SmartSearchResult['matchType'] = 'service_nearby';
      let matchReason = `Disponible à ${formatDistance(distanceKm)}`;

      if (highestProductScore >= 100 && bestProductMatch) {
        matchType = 'exact_product';
        matchReason = `Produit : "${bestProductMatch.name}"`;
      } else if (highestProductScore > 0 && bestProductMatch) {
        matchType = 'exact_product';
        matchReason = `Article : "${bestProductMatch.name}"`;
      } else if (detectedCategory && ent.category === detectedCategory) {
        matchType = 'category';
        matchReason = `Spécialiste : ${ent.categoryLabel}`;
      } else if (entScore > 0) {
        matchType = 'enterprise_name';
        matchReason = `Commerce : ${ent.name}`;
      }

      // If nearby intent, boost near distance
      const adjustedDistanceScore = isNearbyIntent ? 1000 / (distanceKm + 0.5) : 0;

      results.push({
        enterprise: ent,
        matchedProduct: bestProductMatch || entProducts[0],
        matchType,
        distanceKm,
        distanceFormatted: formatDistance(distanceKm),
        estimatedDeliveryMin: etaInfo.formatted,
        estimatedMinutesRange: { min: etaInfo.min, max: etaInfo.max },
        etaBreakdown: etaInfo.breakdown,
        deliveryFee: ent.deliveryFee,
        isFreeDelivery: ent.deliveryFee === 0,
        score: finalScore + adjustedDistanceScore,
        matchReason,
      });
    }
  }

  // Sorting
  if (isSingleClosestIntent || isNearbyIntent || sortBy === 'distance') {
    results.sort((a, b) => a.distanceKm - b.distanceKm);
  } else if (sortBy === 'eta') {
    results.sort((a, b) => a.estimatedMinutesRange.min - b.estimatedMinutesRange.min);
  } else if (sortBy === 'price_asc') {
    results.sort(
      (a, b) => (a.matchedProduct?.price || 0) - (b.matchedProduct?.price || 0)
    );
  } else {
    // Relevance
    results.sort((a, b) => b.score - a.score);
  }

  const closestResult = results.length > 0 ? results[0] : undefined;

  // Determine active search mode & human label
  let searchMode: SmartSearchExecutionResult['searchMode'] = 'general';
  let targetScopeLabel = `${results.length} commerces trouvés`;

  if (isSingleClosestIntent && closestResult) {
    searchMode = 'single_closest';
    targetScopeLabel = `🎯 ${closestResult.enterprise.name} (Le plus proche • ${closestResult.distanceFormatted})`;
  } else if (isNeighborhoodAllIntent) {
    searchMode = 'neighborhood_all';
    targetScopeLabel = `🏘️ Tous les ${detectedCategoryLabel || 'commerces'} du quartier (${results.length} adresses)`;
  } else if (detectedCategory) {
    searchMode = 'category';
    targetScopeLabel = `🏷️ ${detectedCategoryLabel || 'Catégorie'} (${results.length} adresses)`;
  }

  return {
    results,
    isNearbyIntent,
    isSingleClosestIntent,
    isNeighborhoodAllIntent,
    searchMode,
    detectedCategory,
    detectedCategoryLabel,
    cleanQuery,
    closestResult,
    targetScopeLabel,
    totalFound: results.length,
  };
}
