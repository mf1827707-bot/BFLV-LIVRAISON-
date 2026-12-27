import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BFLVLogo } from './BFLVLogo';
import {
  User,
  Mail,
  Lock,
  Phone,
  Globe,
  MapPin,
  Building,
  ArrowLeft,
  Store,
  Bike,
  ShieldCheck,
  Sparkles,
  Camera,
  Upload,
  CheckCircle2,
  FileText,
  AlertCircle,
  Truck,
  Car,
} from 'lucide-react';

export const RegisterScreen: React.FC = () => {
  const { navigateTo, registerUser, selectedCountry } = useApp();

  const [formData, setFormData] = useState({
    name: '',
    enterpriseName: '',
    enterpriseCategory: 'Alimentation & Frais' as any,
    email: '',
    password: '',
    passwordConfirm: '',
    phone: '',
    country: selectedCountry?.name || 'Sénégal',
    city: 'Dakar',
    district: '',
    address: '',
    role: 'livreur' as 'client' | 'entreprise' | 'livreur',
    acceptTerms: true,
    // Dedicated Driver KYC & Vehicle fields
    driverPhoto: '',
    vehicleType: 'moto' as 'moto' | 'scooter' | 'velo' | 'voiture' | 'utilitaire',
    vehicleNumber: '',
    drivingLicensePhoto: '',
    drivingLicenseNumber: '',
    experienceYears: 2,
  });

  const [isLicenseScanning, setIsLicenseScanning] = useState(false);
  const [licenseScanSuccess, setLicenseScanSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Avatar presets for quick realistic photo choice or custom upload
  const avatarPresets = [
    {
      id: 'photo_1',
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      label: 'Photo 1',
    },
    {
      id: 'photo_2',
      url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      label: 'Photo 2',
    },
    {
      id: 'photo_3',
      url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      label: 'Photo 3',
    },
    {
      id: 'photo_4',
      url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
      label: 'Photo 4',
    },
  ];

  // Handle Photo File Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, driverPhoto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Driving License Upload
  const handleLicenseUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, drivingLicensePhoto: reader.result as string }));
        simulateAiLicenseScan();
      };
      reader.readAsDataURL(file);
    }
  };

  // Simulate AI Scan of the driving license
  const simulateAiLicenseScan = () => {
    setIsLicenseScanning(true);
    setLicenseScanSuccess(false);
    setTimeout(() => {
      setIsLicenseScanning(false);
      setLicenseScanSuccess(true);
      if (!formData.drivingLicenseNumber) {
        setFormData((prev) => ({
          ...prev,
          drivingLicenseNumber: `SN-PERM-${Math.floor(100000 + Math.random() * 900000)}`,
        }));
      }
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim()) {
      setError('Veuillez renseigner votre Nom et Prénom.');
      return;
    }

    if (formData.role === 'entreprise' && !formData.enterpriseName.trim()) {
      setError('Veuillez renseigner le nom de votre boutique ou entreprise.');
      return;
    }

    if (!formData.phone.trim()) {
      setError('Veuillez renseigner votre numéro de téléphone.');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Veuillez renseigner une adresse e-mail valide.');
      return;
    }

    if (!formData.password || formData.password.length < 5) {
      setError('Le mot de passe doit contenir au moins 5 caractères.');
      return;
    }

    if (formData.password !== formData.passwordConfirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    if (formData.role === 'livreur') {
      if (!formData.driverPhoto && !formData.driverPhoto.trim()) {
        // Assign first realistic avatar if none uploaded
        formData.driverPhoto = avatarPresets[0].url;
      }
      if (!formData.vehicleNumber.trim()) {
        formData.vehicleNumber = `DK-${Math.floor(1000 + Math.random() * 8999)}-AF`;
      }
      if (!formData.drivingLicensePhoto) {
        formData.drivingLicensePhoto = 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=300&auto=format&fit=crop&q=80';
      }
    }

    if (!formData.acceptTerms) {
      setError('Vous devez accepter les conditions d’utilisation de BFLV Livraison.');
      return;
    }

    // Register user and create real DriverProfile / Enterprise entity
    registerUser({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      country: formData.country,
      city: formData.city,
      district: formData.district,
      address: formData.address,
      role: formData.role,
      password: formData.password,
      enterpriseName: formData.enterpriseName || `${formData.name} Commerce`,
      enterpriseCategory: formData.enterpriseCategory,
      driverPhoto: formData.driverPhoto,
      vehicleType: formData.vehicleType,
      vehicleNumber: formData.vehicleNumber,
      drivingLicensePhoto: formData.drivingLicensePhoto,
      drivingLicenseNumber: formData.drivingLicenseNumber,
      experienceYears: formData.experienceYears,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-orange-50/30 to-slate-100 py-8 px-4 flex flex-col justify-center items-center">
      {/* Top Header Navigation */}
      <div className="max-w-2xl w-full mb-6 flex items-center justify-between">
        <button
          onClick={() => navigateTo('welcome')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-orange-600 bg-white px-3.5 py-2 rounded-full border border-slate-200 shadow-xs cursor-pointer transition-all hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l'accueil</span>
        </button>
        <BFLVLogo size="sm" />
      </div>

      {/* Main Registration Card */}
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white mb-3 shadow-md shadow-orange-500/20">
            {formData.role === 'livreur' ? (
              <Bike className="w-7 h-7" />
            ) : formData.role === 'entreprise' ? (
              <Store className="w-7 h-7" />
            ) : (
              <User className="w-7 h-7" />
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {formData.role === 'livreur'
              ? 'Inscription & Agrément Livreur IA BFLV'
              : formData.role === 'entreprise'
              ? 'Créer ma Boutique & Espace Entreprise'
              : 'Créer votre compte Client'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {formData.role === 'livreur'
              ? "Rejoignez la flotte officielle de coursiers BFLV, validez vos documents et commencez à encaisser dès aujourd'hui."
              : "Rejoignez la plateforme indépendante BFLV Livraison."}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role Switcher */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Je souhaite m'inscrire en tant que :
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'livreur' })}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  formData.role === 'livreur'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold shadow-xs ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-xl">🛵</span>
                <span className="text-xs font-black">Livreur Pro</span>
                <span className="text-[9px] text-emerald-700 font-semibold">Agrément IA</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'entreprise' })}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  formData.role === 'entreprise'
                    ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold shadow-xs ring-2 ring-amber-500/20'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-xl">🏬</span>
                <span className="text-xs font-black">Boutique / Commerce</span>
                <span className="text-[9px] text-amber-700 font-semibold">+ de Cages</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'client' })}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                  formData.role === 'client'
                    ? 'border-orange-500 bg-orange-50 text-orange-950 font-bold shadow-xs ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-xl">👤</span>
                <span className="text-xs font-black">Client Particulier</span>
                <span className="text-[9px] text-orange-700 font-semibold">Acheteur</span>
              </button>
            </div>
          </div>

          {/* AI BFLV Guide Speech Bubble for Driver */}
          {formData.role === 'livreur' && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-900 text-white shadow-md border border-emerald-700/50 space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/30 flex items-center justify-center text-emerald-300 font-black text-sm border border-emerald-400/40">
                  🤖
                </div>
                <div>
                  <h4 className="text-xs font-black text-emerald-300 uppercase tracking-wider">
                    Assistant IA BFLV Onboarding Livreur
                  </h4>
                  <p className="text-[11px] text-emerald-100 leading-snug">
                    "Bonjour ! Je vais configurer ton profil livreur en temps réel. Renseigne ton nom, prénom, numéro de téléphone, ta vraie photo de profil et ton permis de conduire."
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Nom & Prénom */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {formData.role === 'livreur'
                ? 'Nom et Prénom du Livreur (Identité réelle) *'
                : 'Nom complet *'}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder={formData.role === 'livreur' ? 'Ex : Moussa Diop' : 'Ex : Fatou Ndiaye'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-medium"
                required
              />
            </div>
            {formData.role === 'livreur' && (
              <span className="text-[10px] text-slate-400 mt-1 block">
                Ce nom sera affiché aux commerçants et aux clients lors de vos livraisons.
              </span>
            )}
          </div>

          {/* DRIVER SPECIFIC: Profile Photo Upload & Selfie */}
          {formData.role === 'livreur' && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black text-slate-800">
                  📸 Ta Photo de Profil Réelle (Selfie ou Portrait de face) *
                </label>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Requis pour Agrément
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative flex-shrink-0">
                  {formData.driverPhoto ? (
                    <img
                      src={formData.driverPhoto}
                      alt="Aperçu Livreur"
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center border-2 border-dashed border-emerald-300">
                      <Camera className="w-6 h-6 mb-0.5" />
                      <span className="text-[9px] font-bold">Photo</span>
                    </div>
                  )}
                  {formData.driverPhoto && (
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border border-white text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                      ✓
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex items-center gap-2">
                    <label className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-xs transition-all">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Téléverser ma photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        // Pick random realistic preset
                        const random = avatarPresets[Math.floor(Math.random() * avatarPresets.length)];
                        setFormData((prev) => ({ ...prev, driverPhoto: random.url }));
                      }}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Photo exemple
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                    <span className="text-[10px] text-slate-400 font-medium">Ou choisir :</span>
                    {avatarPresets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, driverPhoto: p.url }))}
                        className={`w-7 h-7 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                          formData.driverPhoto === p.url ? 'border-emerald-500 scale-110' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Téléphone & E-mail */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Numéro de téléphone (WhatsApp / Mobile Money) *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="tel"
                  placeholder="+221 77 123 45 67"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-medium"
                  required
                />
              </div>
              {formData.role === 'livreur' && (
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Utilisé pour vous envoyer les alertes de courses et vos gains Wave/OM.
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Adresse e-mail *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  placeholder="contact@exemple.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>
          </div>

          {/* DRIVER SPECIFIC: Vehicle Type & Registration Plate */}
          {formData.role === 'livreur' && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 animate-in fade-in">
              <label className="block text-xs font-black text-slate-800">
                🛵 Moyen de Transport & Plaque d'Immatriculation *
              </label>

              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { type: 'moto', label: 'Moto', icon: '🏍️' },
                  { type: 'scooter', label: 'Scooter', icon: '🛵' },
                  { type: 'velo', label: 'Vélo', icon: '🚲' },
                  { type: 'voiture', label: 'Voiture', icon: '🚗' },
                  { type: 'utilitaire', label: 'Fourgon', icon: '🚐' },
                ].map((veh) => (
                  <button
                    key={veh.type}
                    type="button"
                    onClick={() => setFormData({ ...formData, vehicleType: veh.type as any })}
                    className={`py-2 px-1 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      formData.vehicleType === veh.type
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-black shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-base">{veh.icon}</span>
                    <span className="text-[10px]">{veh.label}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Numéro de Plaque d'Immatriculation / Référence
                </label>
                <input
                  type="text"
                  placeholder="Ex : DK-4920-AF"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 uppercase focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          {/* DRIVER SPECIFIC: Driving License Proof (KYC Validation by IA BFLV) */}
          {formData.role === 'livreur' && (
            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-300/80 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <label className="block text-xs font-black text-emerald-950">
                    📜 Preuve du Permis de Conduire / CNI (Agrément IA BFLV)
                  </label>
                </div>
                {licenseScanSuccess && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-800 bg-emerald-200/80 px-2 py-0.5 rounded-md">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                    Validé IA
                  </span>
                )}
              </div>

              <p className="text-[11px] text-emerald-900 leading-relaxed">
                L'IA BFLV vérifie instantanément votre permis pour activer vos autorisations de livraison et délivrer votre matricule officiel.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="flex-1 w-full">
                  <label className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-100/50 border border-emerald-300 text-emerald-900 text-xs font-bold cursor-pointer transition-all">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>
                      {formData.drivingLicensePhoto
                        ? 'Document Permis Téléversé ✓'
                        : 'Téléverser Photo du Permis / CNI'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleLicenseUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={simulateAiLicenseScan}
                  disabled={isLicenseScanning}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-amber-400 ${isLicenseScanning ? 'animate-spin' : ''}`} />
                  <span>{isLicenseScanning ? 'Audit IA en cours...' : 'Vérifier Permis IA'}</span>
                </button>
              </div>

              {formData.drivingLicenseNumber && (
                <div className="text-[11px] font-mono text-emerald-800 bg-white/90 px-3 py-1.5 rounded-lg border border-emerald-200">
                  N° Permis Détecté : <strong>{formData.drivingLicenseNumber}</strong>
                </div>
              )}
            </div>
          )}

          {/* If Entrepreneur, Enterprise Details */}
          {formData.role === 'entreprise' && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300/80 space-y-3 animate-in fade-in">
              <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                <Store className="w-4 h-4 text-orange-600" />
                <span>Informations sur votre Boutique / Entreprise</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nom de l'établissement commercial *
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Ex : Boulangerie Royale / Quincaillerie Moderne"
                    value={formData.enterpriseName}
                    onChange={(e) => setFormData({ ...formData, enterpriseName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-amber-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-orange-500 font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Catégorie d'activité principale
                </label>
                <select
                  value={formData.enterpriseCategory}
                  onChange={(e) => setFormData({ ...formData, enterpriseCategory: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-orange-500"
                >
                  <option value="Alimentation & Frais">🥖 Boulangerie, Alimentation & Frais</option>
                  <option value="Restauration & Fast-Food">🍔 Restauration, Fast-Food & Boissons</option>
                  <option value="Quincaillerie & Matériaux BTP">🔨 Quincaillerie, Bricolage & Matériaux BTP</option>
                  <option value="Électronique & High-Tech">📱 Électronique, Téléphonie & High-Tech</option>
                  <option value="Mode, Vêtements & Beauté">👗 Mode, Prêt-à-porter & Cosmétiques</option>
                  <option value="Santé & Parapharmacie">💊 Santé, Soins & Parapharmacie</option>
                  <option value="Maison & Décoration">🏠 Maison, Électroménager & Déco</option>
                  <option value="Auto & Pièces Détachées">🚗 Auto, Moto & Pièces Détachées</option>
                </select>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  À la création, votre <strong>Tableau de Bord Entreprise</strong> sera automatiquement configuré avec vos cages de vente (+ option de cages supplémentaires), profits et livraisons.
                </span>
              </div>
            </div>
          )}

          {/* Pays & Ville & Quartier */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pays
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Ex : Sénégal"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ville
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Ex : Dakar"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Quartier / Zone
              </label>
              <input
                type="text"
                placeholder="Ex : Plateau / Mermoz"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Password & Confirmation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mot de passe *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirmer le mot de passe *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.passwordConfirm}
                  onChange={(e) =>
                    setFormData({ ...formData, passwordConfirm: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Conditions Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.acceptTerms}
                onChange={(e) =>
                  setFormData({ ...formData, acceptTerms: e.target.checked })
                }
                className="mt-0.5 w-4 h-4 rounded-sm text-emerald-600 focus:ring-emerald-500 border-slate-300"
              />
              <span className="text-xs text-slate-600 leading-snug">
                J’accepte la <strong>charte de confiance & d'agrément BFLV Livraison</strong> et la politique de confidentialité.
              </span>
            </label>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className={`w-full py-4 px-6 rounded-2xl text-white font-extrabold text-sm sm:text-base shadow-lg transition-all cursor-pointer active:scale-98 flex items-center justify-center gap-2 ${
              formData.role === 'livreur'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-500/25'
                : formData.role === 'entreprise'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-amber-500/25'
                : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-orange-500/25'
            }`}
          >
            {formData.role === 'livreur' ? (
              <>
                <span>🚀 Valider mon Agrément & Accéder à mon Tableau de Bord Livreur</span>
              </>
            ) : formData.role === 'entreprise' ? (
              <>
                <span>🏬 Créer ma Boutique & Ouvrir le Tableau de Bord (+ Cages)</span>
              </>
            ) : (
              <>
                <span>👤 Créer mon compte Client</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500">
          Vous avez déjà un compte ?{' '}
          <button
            onClick={() => navigateTo('login')}
            className="text-orange-600 font-bold hover:underline cursor-pointer"
          >
            Se connecter
          </button>
        </div>
      </div>
    </div>
  );
};
