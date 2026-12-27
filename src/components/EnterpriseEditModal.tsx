import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Enterprise, EnterpriseCategory } from '../types';
import {
  ALL_COUNTRIES,
  AFRICAN_COUNTRIES,
  EUROPEAN_COUNTRIES,
  getCountryByCode,
} from '../data/geoData';
import {
  X,
  Store,
  Building2,
  Camera,
  Upload,
  Sparkles,
  MapPin,
  Phone,
  Layers,
  FileText,
  DollarSign,
  CheckCircle2,
  Trash2,
  Globe,
} from 'lucide-react';

interface EnterpriseEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  enterpriseToEdit?: Enterprise | null; // If null, mode is "Créer une nouvelle entreprise"
  initialCountry?: string;
  initialCity?: string;
}

export const EnterpriseEditModal: React.FC<EnterpriseEditModalProps> = ({
  isOpen,
  onClose,
  enterpriseToEdit,
  initialCountry,
  initialCity,
}) => {
  const {
    addEnterprise,
    updateEnterprise,
    deleteEnterprise,
    setEnterpriseFreeDeliveryPolicy,
    deliverySettings,
    showToast,
    selectedCountry,
  } = useApp();

  const isEditing = !!enterpriseToEdit;

  const defaultCountryName =
    enterpriseToEdit?.country || initialCountry || selectedCountry?.name || 'Sénégal';
  const defaultCityName =
    enterpriseToEdit?.city || initialCity || 'Thiès';

  const [name, setName] = useState(enterpriseToEdit?.name || '');
  const [category, setCategory] = useState<EnterpriseCategory>(
    enterpriseToEdit?.category || 'metaux_quincaillerie'
  );
  const [categoryLabel, setCategoryLabel] = useState(
    enterpriseToEdit?.categoryLabel || 'Quincaillerie, Métaux & Outillage BTP'
  );
  const [description, setDescription] = useState(
    enterpriseToEdit?.description ||
      'Entreprise commerciale et industrielle de premier plan certifiée sur BFLV.'
  );

  const [selectedCountryName, setSelectedCountryName] = useState<string>(defaultCountryName);
  const [city, setCity] = useState<string>(defaultCityName);
  const [district, setDistrict] = useState(
    enterpriseToEdit?.district || 'Centre-Ville / Zone Commerciale'
  );
  const [address, setAddress] = useState(
    enterpriseToEdit?.address || 'Boulevard Principal'
  );
  const [phone, setPhone] = useState(enterpriseToEdit?.phone || '+221 77 000 00 00');
  const [deliveryFee, setDeliveryFee] = useState(enterpriseToEdit?.deliveryFee || 1000);
  const [deliveryTimeMin, setDeliveryTimeMin] = useState(
    enterpriseToEdit?.deliveryTimeMin || '20-35 min'
  );
  const [freeDeliveryEnabled, setFreeDeliveryEnabled] = useState<boolean>(
    enterpriseToEdit?.freeDeliveryEnabled ?? true
  );
  const [useCustomThreshold, setUseCustomThreshold] = useState<boolean>(
    !!(enterpriseToEdit?.customFreeDeliveryThreshold && enterpriseToEdit.customFreeDeliveryThreshold > 0)
  );
  const [customThreshold, setCustomThreshold] = useState<number>(
    enterpriseToEdit?.customFreeDeliveryThreshold || 10000
  );
  const [logo, setLogo] = useState(
    enterpriseToEdit?.logo ||
      'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=200&auto=format&fit=crop&q=80'
  );
  const [coverImage, setCoverImage] = useState(
    enterpriseToEdit?.coverImage ||
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80'
  );

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Selected Country data
  const currentCountryObj =
    ALL_COUNTRIES.find(
      (c) =>
        c.name.toLowerCase() === selectedCountryName.toLowerCase() ||
        c.code.toLowerCase() === selectedCountryName.toLowerCase()
    ) || ALL_COUNTRIES[0];

  const handleCountryChange = (cName: string) => {
    setSelectedCountryName(cName);
    const found = ALL_COUNTRIES.find((c) => c.name.toLowerCase() === cName.toLowerCase());
    if (found) {
      if (found.regions.length > 0) {
        setCity(found.regions[0].name.split(' (')[0]);
      }
      if (found.phoneCode && !phone) {
        setPhone(`${found.phoneCode} `);
      }
    }
  };

  const handleCategoryChange = (cat: EnterpriseCategory) => {
    setCategory(cat);
    switch (cat) {
      case 'metaux_quincaillerie':
        setCategoryLabel('Quincaillerie, Métaux & Outillage BTP');
        break;
      case 'tech_materiel':
        setCategoryLabel('Tech, Informatique & Électronique');
        break;
      case 'boulangerie':
        setCategoryLabel('Meunerie, Farine & Boulangerie Industrielle');
        break;
      case 'automobile_pieces':
        setCategoryLabel('Automobile, Équipements & Pièces Détachées');
        break;
      case 'station_essence':
        setCategoryLabel('Énergie, Carburants & Gaz Butane');
        break;
      case 'marche':
        setCategoryLabel('Agro-Alimentaire & Distribution Générale');
        break;
      case 'epicerie':
        setCategoryLabel('Hypermarché, Superette & Négoce');
        break;
      case 'restaurant':
        setCategoryLabel('Restauration, Traiteur & Gastronomie');
        break;
      default:
        setCategoryLabel('Entreprise Commerciale & Services');
        break;
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'logo' | 'cover'
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'logo') {
          setLogo(reader.result as string);
          showToast('Logo mis à jour');
        } else {
          setCoverImage(reader.result as string);
          showToast('Photo de couverture mise à jour');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Veuillez indiquer le nom réel de votre entreprise.');
      return;
    }

    const customThresholdValue =
      freeDeliveryEnabled && useCustomThreshold && customThreshold > 0 ? Number(customThreshold) : undefined;

    if (isEditing && enterpriseToEdit) {
      updateEnterprise({
        ...enterpriseToEdit,
        name,
        category,
        categoryLabel,
        description,
        country: selectedCountryName,
        city,
        district,
        address,
        phone,
        deliveryFee: Number(deliveryFee),
        deliveryTimeMin,
        freeDeliveryEnabled,
        customFreeDeliveryThreshold: customThresholdValue,
        logo,
        coverImage,
      });

      // Synchronize delivery settings policy
      setEnterpriseFreeDeliveryPolicy(
        enterpriseToEdit.id,
        freeDeliveryEnabled,
        customThresholdValue || null
      );

      showToast(`Entreprise "${name}" mise à jour avec succès !`);
    } else {
      const newEnterpriseId = `ent_auto_${Date.now()}`;
      addEnterprise({
        id: newEnterpriseId,
        ownerId: `usr_vendor_${Date.now()}`,
        name,
        category,
        categoryLabel,
        description,
        country: selectedCountryName,
        city,
        district,
        address,
        phone,
        rating: 5.0,
        reviewCount: 1,
        deliveryTimeMin,
        deliveryFee: Number(deliveryFee),
        freeDeliveryEnabled,
        customFreeDeliveryThreshold: customThresholdValue,
        isOpen: true,
        isVerified: true,
        productCount: 0,
        logo,
        coverImage,
        coordinates: { lat: 14.79, lng: -16.92 },
      });

      if (!freeDeliveryEnabled || customThresholdValue) {
        setEnterpriseFreeDeliveryPolicy(
          newEnterpriseId,
          freeDeliveryEnabled,
          customThresholdValue || null
        );
      }

      showToast(`Votre entreprise "${name}" a été inscrite et publiée sur BFLV (${selectedCountryName} — ${city}) !`);
    }

    onClose();
  };

  const handleDelete = () => {
    if (enterpriseToEdit && window.confirm(`Êtes-vous sûr de vouloir supprimer "${enterpriseToEdit.name}" ?`)) {
      deleteEnterprise(enterpriseToEdit.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 my-8 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-5 sm:p-6 relative flex-shrink-0">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-400/40 flex items-center justify-center text-orange-400 flex-shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                  PLATEFORME LIBRE & OUVERTE AUX COMMERÇANTS
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white mt-1">
                {isEditing ? 'Modifier les Informations de Votre Entreprise' : 'Inscrire Votre Entreprise sur BFLV'}
              </h2>
              <p className="text-xs text-slate-300">
                Vous êtes le seul propriétaire de votre entreprise. Renseignez votre propre nom commercial, vos photos et vos tarifs.
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Banner Explanatory Note */}
          <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5">
            <Globe className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>BFLV est accessible dans 22 pays d'Afrique et 21 pays d'Europe.</strong> N'importe quelle entreprise (BTP, Quincaillerie, High-Tech, Agro-Alimentaire, Pièces Auto, Mode, Restauration...) s'auto-inscrit librement et dispose de son espace de vente et de gestion.
            </p>
          </div>

          {/* Photos: Logo & Cover */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
              Identité Visuelle & Photos Réelles (Logo & Bannière)
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              {/* Logo */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden flex-shrink-0 relative group">
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700">Logo de l'Entreprise</p>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="mt-1 inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 shadow-2xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-orange-600" />
                    <span>Choisir Logo</span>
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'logo')}
                  />
                </div>
              </div>

              {/* Cover */}
              <div className="flex-1 w-full border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-bold text-slate-700">Photo / Bannière de la Devanture</p>
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 shadow-2xs cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-orange-600" />
                    <span>Modifier photo</span>
                  </button>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'cover')}
                  />
                </div>
                <div className="h-16 rounded-xl bg-slate-200 overflow-hidden border border-slate-200">
                  <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>

          {/* Nom de l'entreprise */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Nom Officiel / Raison Sociale de Votre Entreprise *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Quincaillerie BTP & Outillage, Tech Solutions SARL, Distribution Centrale..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          {/* Catégorie & Domaine */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Secteur d’Activité *
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as EnterpriseCategory)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              >
                <option value="metaux_quincaillerie">🏗️ Quincaillerie, Métaux & Outillage BTP</option>
                <option value="tech_materiel">💻 Tech, Informatique & Électronique</option>
                <option value="boulangerie">🌾 Meunerie, Farine & Boulangerie</option>
                <option value="automobile_pieces">🚗 Automobile, Moteurs & Pièces Détachées</option>
                <option value="station_essence">⛽ Énergie, Carburants & Gaz Butane</option>
                <option value="marche">🥦 Agro-Alimentaire & Marché Frais</option>
                <option value="epicerie">🏬 Hypermarché, Superette & Négoce</option>
                <option value="restaurant">🍽️ Restauration, Traiteur & Gastronomie</option>
                <option value="all">🌐 Autre Entreprise / Services Multiples</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Sous-titre / Spécialité affichée
              </label>
              <input
                type="text"
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                placeholder="Ex: Matériaux de Construction, Vente Gros & Détail"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Description de Vos Produits, Services & Engagements
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Présentez vos produits phares, marques distribuées, garanties et disponibilités..."
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          {/* Localisation : Pays (22 Afrique + 21 Europe), Ville, Quartier */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span>Localisation Géographique (Afrique 22 Pays & Europe 21 Pays)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Country select with all African & European countries */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pays d'Implantation *</label>
                <select
                  value={selectedCountryName}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-orange-500"
                >
                  <optgroup label="🌍 Afrique (22 Pays Partenaires)">
                    {AFRICAN_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🇪🇺 Europe (21 Pays Partenaires)">
                    {EUROPEAN_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🌏 Asie & Hubs Internationaux">
                    <option value="Japon">🇯🇵 Japon</option>
                    <option value="Chine">🇨🇳 Chine</option>
                  </optgroup>
                </select>
              </div>

              {/* City / Region selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ville / Région *</label>
                {currentCountryObj.regions && currentCountryObj.regions.length > 0 ? (
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-orange-500"
                  >
                    {currentCountryObj.regions.map((r) => {
                      const cityNameOnly = r.name.split(' (')[0];
                      return (
                        <option key={r.id} value={cityNameOnly}>
                          {cityNameOnly}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Paris, Thiès, Dakar, Abidjan..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                )}
              </div>

              {/* District */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quartier / Zone Commerciale</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Ex: Plateau, Zone Industrielle, Centre..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Adresse & Téléphone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Adresse Précise du Magasin / Dépôt
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: Rue 14 x Boulevard Principal"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Téléphone Professionnel (Commandes & WhatsApp) *
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+221 77 000 00 00"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900"
              />
            </div>
          </div>

          {/* Frais et délais de livraison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Frais de livraison de base ({currentCountryObj.currencySymbol || 'Devise'})
              </label>
              <input
                type="number"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Délai moyen de préparation & expédition
              </label>
              <input
                type="text"
                value={deliveryTimeMin}
                onChange={(e) => setDeliveryTimeMin(e.target.value)}
                placeholder="Ex: 20-35 min"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
              />
            </div>
          </div>

          {/* POLITIQUE LIVRAISON GRATUITE DU COMMERÇANT */}
          <div className="bg-gradient-to-br from-emerald-50/80 to-teal-50/50 p-4 rounded-2xl border border-emerald-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">🎁</span>
                <div>
                  <h4 className="text-xs font-black text-slate-900">
                    Option Livraison Gratuite pour votre boutique
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Offrir la livraison à vos clients lorsqu'ils atteignent un certain montant de commande
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFreeDeliveryEnabled(!freeDeliveryEnabled)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  freeDeliveryEnabled
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-300 text-slate-700'
                }`}
              >
                {freeDeliveryEnabled ? 'ACTIVÉE ✓' : 'DÉSACTIVÉE'}
              </button>
            </div>

            {freeDeliveryEnabled && (
              <div className="pt-2 border-t border-emerald-200/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">Type de seuil :</span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setUseCustomThreshold(false)}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        !useCustomThreshold
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      Seuil standard ({deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} {currentCountryObj.currencySymbol || 'FCFA'})
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseCustomThreshold(true)}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        useCustomThreshold
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      Personnalisé
                    </button>
                  </div>
                </div>

                {useCustomThreshold && (
                  <div className="bg-white p-3 rounded-xl border border-emerald-200 flex items-center justify-between gap-3">
                    <label className="text-xs font-bold text-slate-800">
                      Montant minimum de panier pour gratuité :
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1000"
                        step="500"
                        value={customThreshold}
                        onChange={(e) => setCustomThreshold(Number(e.target.value))}
                        className="w-28 px-2.5 py-1.5 bg-slate-50 border border-emerald-300 rounded-lg text-xs font-black text-slate-900 text-right"
                      />
                      <span className="text-xs font-bold text-slate-500">
                        {currentCountryObj.currencySymbol || 'FCFA'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            {isEditing ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEditing ? 'Enregistrer les Modifications' : 'Créer & Publier Mon Entreprise'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
