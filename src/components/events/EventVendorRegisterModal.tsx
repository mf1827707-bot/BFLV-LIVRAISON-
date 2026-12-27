import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventVendorSpecialty, EventProductCategory } from '../../types/eventTypes';
import { Enterprise } from '../../types';
import {
  X,
  Crown,
  Store,
  Sparkles,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Building2,
  FileText,
  Clock,
  ShieldCheck,
  AlertCircle,
  Camera,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface EventVendorRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessCreated?: (enterpriseId: string) => void;
}

const PRESET_LOGOS = [
  { label: 'Traiteur Gourmand', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80' },
  { label: 'Pâtisserie Prestige', url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=200&auto=format&fit=crop&q=80' },
  { label: 'Déco Florale', url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&auto=format&fit=crop&q=80' },
  { label: 'Location Mobilier', url: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=200&auto=format&fit=crop&q=80' },
  { label: 'Scénographie & Événements', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=200&auto=format&fit=crop&q=80' },
];

const PRESET_COVERS = [
  { label: 'Buffet Réception', url: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Cérémonie & Fête', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Chaises & Tables Salle', url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Scène de Conférence', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&auto=format&fit=crop&q=80' },
];

export const EventVendorRegisterModal: React.FC<EventVendorRegisterModalProps> = ({
  isOpen,
  onClose,
  onSuccessCreated,
}) => {
  const {
    addEnterprise,
    selectedCountry,
    currentUser,
    setCurrentUser,
    showToast,
    addNotification,
  } = useApp();

  const [enterpriseName, setEnterpriseName] = useState('');
  const [managerName, setManagerName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '+221 77 000 00 00');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [specialty, setSpecialty] = useState<EventVendorSpecialty>('traiteur_reception');
  const [category, setCategory] = useState<EventProductCategory>('nourriture');
  const [city, setCity] = useState(currentUser?.city || selectedCountry?.capital || 'Dakar');
  const [district, setDistrict] = useState('Almadies / Plateau');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [minLeadDays, setMinLeadDays] = useState(2);
  const [cautionPolicyNotes, setCautionPolicyNotes] = useState(
    'Caution de garantie obligatoire pour tout matériel loué (tables, chaises, vaisselle), restituée intégralement après inventaire au retour.'
  );
  const [deliveryFee, setDeliveryFee] = useState(10000);
  const [logoUrl, setLogoUrl] = useState(PRESET_LOGOS[0].url);
  const [coverImageUrl, setCoverImageUrl] = useState(PRESET_COVERS[0].url);
  const [customLogo, setCustomLogo] = useState('');
  const [customCover, setCustomCover] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!enterpriseName.trim()) {
      showToast('Veuillez renseigner le nom officiel de votre entreprise.');
      return;
    }

    if (!phone.trim()) {
      showToast('Veuillez indiquer un numéro de téléphone de contact.');
      return;
    }

    if (!description.trim()) {
      showToast('Veuillez ajouter une description de vos prestations.');
      return;
    }

    setIsSubmitting(true);

    const newEntId = `ent_evt_${Date.now()}`;
    const finalLogo = customLogo.trim() || logoUrl;
    const finalCover = customCover.trim() || coverImageUrl;

    const specialtyLabels: Record<EventVendorSpecialty, string> = {
      traiteur_reception: 'Traiteur & Buffets de Réception',
      patisserie_evenementielle: 'Pâtisserie Événementielle & Pièces Montées',
      decoration_fleuriste: 'Décoration Scénique & Art Floral',
      location_mobilier_vaisselle: 'Location Mobilier, Chaises & Vaisselle',
      sonorisation_eclairage_scene: 'Sonorisation, Éclairage & Régie Scénique',
      organisation_complete: 'Organisation & Coordination Événementielle',
    };

    const newEnterprise: Enterprise = {
      id: newEntId,
      ownerId: currentUser?.id || `usr_${Date.now()}`,
      name: enterpriseName.trim(),
      logo: finalLogo,
      coverImage: finalCover,
      category: category === 'nourriture' ? 'restaurant' : 'autre',
      categoryLabel: specialtyLabels[specialty],
      description: description.trim(),
      country: selectedCountry?.name || 'Sénégal',
      city,
      district,
      address: address.trim() || `${district}, ${city}`,
      phone: phone.trim(),
      email: email.trim() || undefined,
      currency: selectedCountry?.currencySymbol || 'FCFA',
      rating: 5.0,
      reviewCount: 1,
      deliveryTimeMin: `Sur commande (${minLeadDays} j min)`,
      deliveryFee: deliveryFee || 10000,
      isOpen: true,
      isVerified: true,
      isOfficial: true,
      productCount: 0,
      isEventVendor: true,
      eventSpecialty: specialty,
      minLeadDays,
      cautionPolicyNotes: cautionPolicyNotes.trim(),
      coordinates: { lat: 14.71, lng: -17.46 },
    };

    addEnterprise(newEnterprise);

    // Update current user to link their enterprise
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        role: 'entreprise' as const,
        enterpriseId: newEntId,
      };
      setCurrentUser(updatedUser);
    }

    addNotification({
      userId: currentUser?.id || 'all',
      title: `🎉 Entreprise Événementielle Certifiée : ${newEnterprise.name}`,
      message: `Votre entreprise a été enregistrée avec succès dans l'Univers 2 (BFLV Événementiel). Vous pouvez désormais publier vos produits et tarifs.`,
      type: 'system',
    });

    showToast(`🎉 Bienvenue ${newEnterprise.name} dans BFLV Événementiel !`);
    setIsSubmitting(false);
    onClose();

    if (onSuccessCreated) {
      onSuccessCreated(newEntId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white p-5 sm:p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/20 text-yellow-300 text-[10px] font-black uppercase tracking-wider border border-white/20">
              <Crown className="w-3 h-3 text-yellow-300" />
              Espace Vendeurs & Prestataires
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Inscrire mon Entreprise dans BFLV Événementiel
          </h2>
          <p className="text-xs text-orange-100 mt-1 max-w-xl font-medium">
            Traiteurs, décorateurs, fleuristes et loueurs de matériel : créez votre vrai profil professionnel, fixez vos propres prix et recevez des commandes vérifiées.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Identity Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-orange-600" />
              <span>1. Identité Officielle de votre Entreprise</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nom officiel de l'entreprise <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={enterpriseName}
                onChange={(e) => setEnterpriseName(e.target.value)}
                placeholder="Ex : Traiteur Aminata Réceptions, Dakar Déco Événements, Prestige Location Mobilier"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom du Dirigeant / Gérant <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  placeholder="Ex : Aminata Sow"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  N° Registre de Commerce / NINEA
                </label>
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="Ex : SN-DKR-2026-B-12948"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Téléphone direct (WhatsApp / Appels) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221 77 123 45 67"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email professionnel
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@monentreprise.sn"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Specialty Section */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span>2. Spécialité dans l'Événementiel</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                onClick={() => {
                  setSpecialty('traiteur_reception');
                  setCategory('nourriture');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  specialty === 'traiteur_reception'
                    ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">🍲 Traiteur & Buffets de Réception</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Plats traditionnels, méchouis, buffets chauds/froids</div>
              </div>

              <div
                onClick={() => {
                  setSpecialty('patisserie_evenementielle');
                  setCategory('nourriture');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  specialty === 'patisserie_evenementielle'
                    ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">🎂 Pâtisserie & Pièces Montées</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Gâteaux de mariage sur mesure, cupcakes, mignardises</div>
              </div>

              <div
                onClick={() => {
                  setSpecialty('decoration_fleuriste');
                  setCategory('decoration');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  specialty === 'decoration_fleuriste'
                    ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">💐 Décoration & Fleuriste</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Arches florales, ballons, décors de scène, tables féeriques</div>
              </div>

              <div
                onClick={() => {
                  setSpecialty('location_mobilier_vaisselle');
                  setCategory('fournitures');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  specialty === 'location_mobilier_vaisselle'
                    ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">🪑 Location Mobilier & Vaisselle</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Chaises Chiavari, tables rondes, chafing dishes, nappes</div>
              </div>

              <div
                onClick={() => {
                  setSpecialty('sonorisation_eclairage_scene');
                  setCategory('fournitures');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  specialty === 'sonorisation_eclairage_scene'
                    ? 'bg-orange-600/10 border-orange-500 ring-2 ring-orange-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">🔊 Sonorisation & Éclairage</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Micros, sono conférence islamique/pro, projecteurs scène</div>
              </div>

              <div
                onClick={() => {
                  setSpecialty('organisation_complete');
                  setCategory('fournitures');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  specialty === 'organisation_complete'
                    ? 'bg-orange-600/10 border-orange-500 ring-2 ring-orange-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900">🎪 Coordination & Régie Complète</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Wedding planning, tentes, estrades et gestion technique</div>
              </div>
            </div>
          </div>

          {/* Location & Coverage */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span>3. Localisation de l'Atelier / Boutique</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ville</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quartier / Secteur</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Ex : Almadies, Sacré-Cœur, Plateau, Point E"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Adresse exacte du dépôt / atelier</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex : 24 Rue Aimé Césaire, Face Mosquée"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
          </div>

          {/* Description & Terms */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-orange-600" />
              <span>4. Présentation, Délais & Conditions de Caution</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Description de votre entreprise & savoir-faire <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Présentez votre entreprise : expérience, capacité d'accueil (ex: jusqu'à 1000 personnes), produits phares, recettes maison, respect des normes d'hygiène et de qualité..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Délai minimum de réservation (en jours)
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={minLeadDays}
                    onChange={(e) => setMinLeadDays(Number(e.target.value) || 1)}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                  />
                </div>
                <span className="text-[10px] text-slate-400">Ex: 2 jours pour un buffet, 4 jours pour une pièce montée</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Frais de livraison logistique de base ({selectedCountry?.currencySymbol || 'FCFA'})
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Conditions de caution & garantie pour le matériel en location
              </label>
              <textarea
                rows={2}
                value={cautionPolicyNotes}
                onChange={(e) => setCautionPolicyNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
          </div>

          {/* Photos Selection */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-orange-600" />
              <span>5. Photos Officielles (Logo & Vitrine)</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Logo de l'entreprise</label>
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {PRESET_LOGOS.map((p) => (
                  <div
                    key={p.url}
                    onClick={() => {
                      setLogoUrl(p.url);
                      setCustomLogo('');
                    }}
                    className={`flex-shrink-0 cursor-pointer p-1 rounded-2xl border-2 transition-all ${
                      logoUrl === p.url && !customLogo ? 'border-orange-600 ring-2 ring-orange-400/30' : 'border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={p.url} alt={p.label} className="w-14 h-14 rounded-xl object-cover" />
                    <span className="text-[9px] block text-center font-bold text-slate-600 mt-1 truncate max-w-14">
                      {p.label}
                    </span>
                  </div>
                ))}
              </div>

              <input
                type="url"
                value={customLogo}
                onChange={(e) => setCustomLogo(e.target.value)}
                placeholder="Ou collez l'URL directe de votre logo d'entreprise"
                className="w-full px-3.5 py-1.5 mt-1 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>

          {/* Validation Notice */}
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Agrément BFLV Événementiel :</strong> Chaque vendeur partenaire est entièrement responsable de ses produits, de ses descriptions, de ses conditions et de ses prix réels. BFLV assure la mise en avant, la centralisation des devis et la livraison sécurisée.
            </div>
          </div>

          {/* Footer Submit Button */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-700 hover:to-amber-700 text-white text-xs sm:text-sm font-black shadow-lg shadow-orange-500/30 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <Crown className="w-4 h-4 text-yellow-300" />
              <span>{isSubmitting ? 'Enregistrement en cours...' : 'Certifier & Inscrire mon Entreprise'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
