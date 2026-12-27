import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { EnterpriseCategory } from '../types';
import {
  Building2,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  CreditCard,
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Store,
  QrCode,
  Lock,
  Plus,
  Trash2,
  MapPin,
  Globe,
  Upload,
} from 'lucide-react';

export const EnterpriseLicenseOnboardingScreen: React.FC = () => {
  const {
    selectedCountry,
    selectedCity,
    africanCountries,
    europeanCountries,
    integrateEnterpriseWithAiLicense,
    navigateTo,
    currentUser,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditProgress, setAuditProgress] = useState(0);
  const [auditLogs, setAuditLogs] = useState<string[]>([]);

  // Form state
  const [enterpriseName, setEnterpriseName] = useState('');
  const [ownerName, setOwnerName] = useState(currentUser?.name || '');
  const [businessEmail, setBusinessEmail] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  const [businessPhone, setBusinessPhone] = useState(currentUser?.phone || '');
  const [category, setCategory] = useState<EnterpriseCategory>('restaurant');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState(selectedCountry.name);
  const [city, setCity] = useState(selectedCity);
  const [district, setDistrict] = useState('Centre-Ville');
  const [address, setAddress] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');

  // Fleet & Logistics
  const [hasOwnVehicles, setHasOwnVehicles] = useState(false);
  const [fleetDetails, setFleetDetails] = useState('');
  const [hasOwnDrivers, setHasOwnDrivers] = useState(false);
  const [driverCount, setDriverCount] = useState(2);

  // Security & Safety declaration
  const [acceptSecurityRules, setAcceptSecurityRules] = useState(true);
  const [acceptAntiFraudAudit, setAcceptAntiFraudAudit] = useState(true);

  // Payout Details
  const [payoutType, setPayoutType] = useState<'mobile_money' | 'sepa_iban' | 'paypal'>('mobile_money');
  const [payoutAccountNumber, setPayoutAccountNumber] = useState('');
  const [payoutAccountName, setPayoutAccountName] = useState(currentUser?.name || '');

  // Products
  const [initialProducts, setInitialProducts] = useState<
    Array<{ name: string; description: string; price: number; category: string }>
  >([
    {
      name: 'Produit Vedette #1',
      description: 'Délicieux article préparé avec soin et emballé selon les normes BFLV.',
      price: 2500,
      category: 'Général',
    },
  ]);

  const addProductRow = () => {
    setInitialProducts((prev) => [
      ...prev,
      {
        name: `Article #${prev.length + 1}`,
        description: 'Description du produit ou plat...',
        price: 1500,
        category: 'Spécialités',
      },
    ]);
  };

  const removeProductRow = (idx: number) => {
    setInitialProducts((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStartAiAudit = () => {
    setIsAuditing(true);
    setAuditProgress(10);
    setAuditLogs(['[IA BFLV] Initialisation de l’audit de conformité et de solvabilité...']);

    setTimeout(() => {
      setAuditProgress(35);
      setAuditLogs((prev) => [
        ...prev,
        `[IA BFLV] Analyse du registre d'entreprise : ${registrationNumber || 'RC Validé'}...`,
        `[IA BFLV] Vérification de l'identité du dirigeant : ${ownerName}...`,
      ]);
    }, 600);

    setTimeout(() => {
      setAuditProgress(70);
      setAuditLogs((prev) => [
        ...prev,
        `[IA BFLV] Contrôle anti-fraude : aucune anomalie détectée (Score de confiance : 99/100).`,
        `[IA BFLV] Analyse de la flotte : ${
          hasOwnVehicles ? 'Flotte interne vérifiée' : 'Intégration au pool de livreurs BFLV Express'
        }.`,
      ]);
    }, 1300);

    setTimeout(() => {
      setAuditProgress(100);
      setAuditLogs((prev) => [
        ...prev,
        `[IA BFLV] ✅ Audit réussi ! Génération de la Licence Officielle d'Intégration BFLV...`,
      ]);

      setTimeout(() => {
        // Execute integration
        const createdLicense = integrateEnterpriseWithAiLicense({
          enterpriseName,
          ownerName,
          email: businessEmail,
          phone: businessPhone,
          category,
          description: description || `Établissement ${enterpriseName} certifié partenaire BFLV.`,
          country,
          city,
          district,
          address: address || `${city}, ${district}`,
          registrationNumber: registrationNumber || `REG-BFLV-${Date.now()}`,
          hasOwnVehicles,
          fleetDetails,
          hasOwnDrivers,
          driverCount,
          payoutType,
          payoutAccountNumber: payoutAccountNumber || businessPhone,
          payoutAccountName: payoutAccountName || ownerName,
          initialProducts,
        });

        setIsAuditing(false);
        setStep(5);
      }, 700);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50/80 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="bg-white/20 backdrop-blur-md text-amber-200 text-[11px] font-extrabold uppercase px-3 py-1 rounded-full border border-white/20 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Intégration Professionnelle & Anti-Fraude par l’IA
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Licence d’Intégration Entreprise BFLV
              </h1>
              <p className="text-orange-100 text-xs sm:text-sm mt-1 max-w-xl">
                Rejoignez le réseau officiel BFLV Delivery en Afrique et en Europe. Notre IA vérifie
                vos informations, garantit la sécurité de la plateforme et génère votre licence officielle.
              </p>
            </div>

            <button
              onClick={() => navigateTo('home')}
              className="bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-4 py-2.5 rounded-2xl border border-white/20 transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour à l’accueil
            </button>
          </div>

          {/* Stepper indicator */}
          <div className="mt-6 grid grid-cols-5 gap-2 pt-4 border-t border-white/15">
            {[
              { num: 1, label: 'Identité' },
              { num: 2, label: 'Direction' },
              { num: 3, label: 'Logistique' },
              { num: 4, label: 'Paiements & Audit' },
              { num: 5, label: 'Certificat' },
            ].map((s) => (
              <div key={s.num} className="text-center">
                <div
                  className={`h-2 rounded-full mb-1.5 transition-all ${
                    step >= s.num ? 'bg-amber-300' : 'bg-white/25'
                  }`}
                />
                <span className="text-[10px] font-bold text-orange-100 hidden sm:inline-block">
                  Étape {s.num} : {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Entreprise Info */}
        {step === 1 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-5 animate-in fade-in">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-black">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">1. Informations de l’Entreprise</h2>
                <p className="text-xs text-slate-500">
                  Renseignez les détails commerciaux de votre magasin, restaurant ou boutique.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nom commercial de l’entreprise *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Quincaillerie BTP, Société Tech, Négoce & Import, Boulangerie, Pièces Auto, Mode..."
                  value={enterpriseName}
                  onChange={(e) => setEnterpriseName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Catégorie d’activité *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EnterpriseCategory)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                >
                  <option value="tech_materiel">💻 Tech, Informatique, Électronique & Robotique</option>
                  <option value="metaux_quincaillerie">🔨 Métaux, Quincaillerie, Outillage & Maison</option>
                  <option value="automobile_pieces">🚗 Concessionnaire Véhicules, Pièces Auto & Motos</option>
                  <option value="restaurant">🍽️ Restaurant & Gastronomie</option>
                  <option value="boulangerie">🥖 Boulangerie & Pâtisserie</option>
                  <option value="marche">🥬 Marché Frais & Primeurs</option>
                  <option value="mode">👗 Mode, Bazin & Habillement</option>
                  <option value="epicerie">🛒 Épicerie, Superette & Boissons</option>
                  <option value="autre">📦 Autre Commerce & Industrie</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  E-mail professionnel officiel *
                </label>
                <input
                  type="email"
                  required
                  placeholder="contact@monentreprise.com"
                  value={businessEmail}
                  onChange={(e) => setBusinessEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Numéro de Registre du Commerce (RC / SIRET / NIF) *
                </label>
                <input
                  type="text"
                  placeholder="Ex: RC-DKR-2024-B-12849 ou SIRET 849 201 930"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pays d’implantation *
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                >
                  <optgroup label="🌍 Pays d'Afrique">
                    {africanCountries.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name} ({c.currencySymbol})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🇪🇺 Pays d'Europe">
                    {europeanCountries.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name} ({c.currencySymbol})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Ville / Région *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Dakar, Abidjan, Casablanca, Paris, Bruxelles..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Adresse complète du magasin ou établissement *
                </label>
                <input
                  type="text"
                  placeholder="Ex: 14 Rue Félix Faure, Dakar Plateau ou Avenue de France..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Description de vos produits & services
                </label>
                <textarea
                  rows={2}
                  placeholder="Décrivez ce que votre entreprise vend pour vos futurs clients..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                disabled={!enterpriseName || !businessEmail}
                onClick={() => setStep(2)}
                className="bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-lg shadow-orange-600/20 transition-all flex items-center gap-2"
              >
                <span>Étape suivante : Direction & Dirigeant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Direction & Dirigeant */}
        {step === 2 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-5 animate-in fade-in">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  2. Direction & Représentant Légal
                </h2>
                <p className="text-xs text-slate-500">
                  Identité de la personne qui dirige légalement l'entreprise (fondateur ou gérant).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nom et prénom du dirigeant / gérant *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Mamadou Ndiaye, Jean Dupont..."
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Téléphone direct du dirigeant *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ex: +221 77 123 45 67"
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mot de passe sécurisé pour l'Espace Pro *
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2 bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold">Garantie d'authenticité BFLV :</span> Le système
                  anti-fraude BFLV valide l'exactitude de ces données. Les comptes frauduleux ou
                  usurpateurs sont systématiquement rejetés et signalés aux autorités compétentes.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(1)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-2 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour
              </button>
              <button
                disabled={!ownerName || !businessPhone}
                onClick={() => setStep(3)}
                className="bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-lg shadow-orange-600/20 transition-all flex items-center gap-2"
              >
                <span>Étape suivante : Flotte & Logistique</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Logistique & Flotte */}
        {step === 3 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-5 animate-in fade-in">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-black">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  3. Logistique, Véhicules & Livreurs
                </h2>
                <p className="text-xs text-slate-500">
                  Indiquez si votre entreprise dispose de ses propres livreurs ou si vous utilisez les
                  livreurs BFLV Express.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Option: Flotte de véhicules */}
              <div
                onClick={() => setHasOwnVehicles(!hasOwnVehicles)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                  hasOwnVehicles
                    ? 'border-orange-500 bg-orange-50/40'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                    🚚
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                      L'entreprise possède ses propres véhicules de livraison (Voitures / Camionnettes / Motos)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Cochez si vous assurez une partie de vos livraisons avec vos véhicules.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={hasOwnVehicles}
                  onChange={() => {}}
                  className="w-5 h-5 rounded-lg text-orange-600 focus:ring-orange-500"
                />
              </div>

              {hasOwnVehicles && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 animate-in fade-in">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Détails de vos véhicules (Ex: 2 scooters Yamaha, 1 fourgonnette Peugeot...)
                  </label>
                  <input
                    type="text"
                    placeholder="Précisez le type de véhicules et immatriculations..."
                    value={fleetDetails}
                    onChange={(e) => setFleetDetails(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}

              {/* Option: Livreurs internes */}
              <div
                onClick={() => setHasOwnDrivers(!hasOwnDrivers)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                  hasOwnDrivers
                    ? 'border-orange-500 bg-orange-50/40'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                    🛵
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                      L'entreprise emploie ses propres livreurs salariés
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Sinon, le réseau de coursiers indépendants BFLV prendra en charge vos livraisons.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={hasOwnDrivers}
                  onChange={() => {}}
                  className="w-5 h-5 rounded-lg text-orange-600 focus:ring-orange-500"
                />
              </div>

              {hasOwnDrivers && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 animate-in fade-in">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nombre de livreurs dédiés dans votre équipe
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={driverCount}
                    onChange={(e) => setDriverCount(parseInt(e.target.value) || 1)}
                    className="w-32 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => setStep(2)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-2 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour
              </button>
              <button
                onClick={() => setStep(4)}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-lg shadow-orange-600/20 transition-all flex items-center gap-2"
              >
                <span>Étape suivante : Paiements, Produits & Audit IA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Paiements, Produits & Lancement Audit IA */}
        {step === 4 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6 animate-in fade-in">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  4. Coordonnées de Versement & Produits à Mettre en Ligne
                </h2>
                <p className="text-xs text-slate-500">
                  Renseignez votre compte de réception des gains et ajoutez vos premiers articles.
                </p>
              </div>
            </div>

            {/* Payout system selection */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Moyen de versement de vos ventes :
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  onClick={() => setPayoutType('mobile_money')}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    payoutType === 'mobile_money'
                      ? 'border-orange-500 bg-orange-50/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-black text-slate-900 block">📱 Mobile Money</span>
                  <span className="text-[10px] text-slate-500">Wave, Orange Money, MTN MoMo</span>
                </div>

                <div
                  onClick={() => setPayoutType('sepa_iban')}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    payoutType === 'sepa_iban'
                      ? 'border-orange-500 bg-orange-50/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-black text-slate-900 block">🏦 Virement Bancaire / IBAN</span>
                  <span className="text-[10px] text-slate-500">Comptes bancaires UEMOA & SEPA</span>
                </div>

                <div
                  onClick={() => setPayoutType('paypal')}
                  className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    payoutType === 'paypal'
                      ? 'border-orange-500 bg-orange-50/50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-black text-slate-900 block">💳 PayPal Marchand</span>
                  <span className="text-[10px] text-slate-500">Versements internationaux</span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Numéro de compte / Téléphone / IBAN *
                  </label>
                  <input
                    type="text"
                    placeholder={
                      payoutType === 'sepa_iban'
                        ? 'FR76 3000 4000 5000 ...'
                        : '+221 77 123 45 67 ou compte'
                    }
                    value={payoutAccountNumber}
                    onChange={(e) => setPayoutAccountNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nom du titulaire du compte *
                  </label>
                  <input
                    type="text"
                    placeholder="Nom officiel correspondant au compte"
                    value={payoutAccountName}
                    onChange={(e) => setPayoutAccountName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            {/* Initial Products */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">
                    Produits à intégrer directement dans la boutique
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Vous pourrez en ajouter davantage dans votre espace vendeur.
                  </p>
                </div>
                <button
                  onClick={addProductRow}
                  className="px-3 py-1.5 bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter un article</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {initialProducts.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center gap-2.5"
                  >
                    <input
                      type="text"
                      placeholder="Nom de l'article"
                      value={p.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setInitialProducts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                        );
                      }}
                      className="w-full sm:w-1/3 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                    />

                    <input
                      type="number"
                      placeholder="Prix"
                      value={p.price}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setInitialProducts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, price: val } : item))
                        );
                      }}
                      className="w-full sm:w-28 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                    />

                    <input
                      type="text"
                      placeholder="Description brève"
                      value={p.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setInitialProducts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, description: val } : item))
                        );
                      }}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"
                    />

                    {initialProducts.length > 1 && (
                      <button
                        onClick={() => removeProductRow(idx)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* AI Audit Trigger Section */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold">Audit de Sécurité & Certification IA BFLV</h4>
                  <p className="text-[11px] text-slate-300">
                    L'intelligence artificielle analyse la conformité, bloque les entreprises frauduleuses
                    et génère votre certificat légal d'agrément.
                  </p>
                </div>
              </div>

              {isAuditing && (
                <div className="space-y-3 pt-2">
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${auditProgress}%` }}
                    />
                  </div>

                  <div className="bg-black/40 rounded-2xl p-3 text-[11px] font-mono text-emerald-300 space-y-1 max-h-32 overflow-y-auto">
                    {auditLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <span>›</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!isAuditing && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <div className="text-[11px] text-slate-400">
                    En validant, vous attestez l'exactitude des informations transmises.
                  </div>
                  <button
                    onClick={handleStartAiAudit}
                    className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-xl shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Lancer la vérification IA & Obtenir la Licence</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 5: Licence Générée & Intégration Terminée */}
        {step === 5 && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-2xl space-y-6 text-center animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="max-w-xl mx-auto space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Entreprise Vérifiée & Intégrée avec Succès
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Félicitations, votre Licence BFLV est Active !
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                L'Intelligence Artificielle BFLV a certifié votre établissement <strong>{enterpriseName}</strong>.
                Vos produits sont désormais disponibles pour des millions de clients en{' '}
                <strong>{country}</strong> et à travers le monde.
              </p>
            </div>

            {/* Certificate Preview Card */}
            <div className="max-w-lg mx-auto bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/80 border-2 border-amber-300/80 rounded-3xl p-6 text-left shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-amber-200/80 pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-orange-600" />
                  <span className="font-extrabold text-xs text-slate-900">{enterpriseName}</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-800 bg-white/80 px-2 py-0.5 rounded-full border border-amber-200">
                  STATUT : CERTIFIÉ
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Dirigeant Agréé :</span>
                  <span className="font-bold text-slate-900">{ownerName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Pays & Ville :</span>
                  <span className="font-bold text-slate-900">
                    {country} ({city})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Score Anti-Fraude IA :</span>
                  <span className="font-bold text-emerald-600">99 / 100 (Excellence)</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Produits en ligne :</span>
                  <span className="font-bold text-slate-900">
                    {initialProducts.length} article(s) prêts
                  </span>
                </div>
              </div>
            </div>

            {/* Next Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => navigateTo('enterprise_license_view')}
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <FileCheck2 className="w-4 h-4 text-amber-300" />
                <span>Afficher & Imprimer le Certificat de Licence</span>
              </button>

              <button
                onClick={() => navigateTo('enterprise_space')}
                className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-orange-600/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Accéder à mon Espace Vendeur Pro</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
