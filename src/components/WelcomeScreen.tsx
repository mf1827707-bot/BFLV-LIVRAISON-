import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { BFLVLogo } from './BFLVLogo';
import { SecuritySystemDashboardModal } from './SecuritySystemDashboardModal';
import mascotImagePoster1 from '../assets/images/bflv_chick_mascot_1790176998663.jpg';
import mascotImagePoster2 from '../assets/images/bflv_pub_mascot_1790199825976.jpg';
import {
  ShieldCheck,
  Zap,
  Store,
  Bike,
  Users,
  ArrowRight,
  Sparkles,
  ChevronDown,
  Utensils,
  Croissant,
  ShoppingBag,
  Shirt,
  Apple,
  Package,
  Clock,
  Shield,
  Smartphone,
  MapPin,
  Heart,
  Quote,
  Image as ImageIcon,
  Flame,
  CheckCircle2,
  Share2,
  Compass,
  ArrowUp,
} from 'lucide-react';

export const WelcomeScreen: React.FC = () => {
  const { navigateTo, loginAsRole } = useApp();
  const { currentLanguage, setShowLanguageModal } = useI18n();

  const [isPosterLiked, setIsPosterLiked] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [showSecurityModal, setShowSecurityModal] = useState<boolean>(false);

  // Smooth scroll references for the 5 requested steps
  // 1. Bienvenue sur BFLV
  // 2. Image pub (Mascotte Poussin)
  // 3. Une autre image pub
  // 4. Un mot Pub pour BFLV
  // 5. Créer votre compte
  const section1WelcomeRef = useRef<HTMLDivElement>(null);
  const section2FirstPubRef = useRef<HTMLDivElement>(null);
  const section3SecondPubRef = useRef<HTMLDivElement>(null);
  const section4WordPubRef = useRef<HTMLDivElement>(null);
  const section5AccountRef = useRef<HTMLDivElement>(null);

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Track scroll position to update active step in floating tracker
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setShowBackToTop(scrollY > 400);

      const offset = 250;
      const pos1 = section1WelcomeRef.current?.offsetTop ?? 0;
      const pos2 = (section2FirstPubRef.current?.offsetTop ?? 400) - offset;
      const pos3 = (section3SecondPubRef.current?.offsetTop ?? 1000) - offset;
      const pos4 = (section4WordPubRef.current?.offsetTop ?? 1600) - offset;
      const pos5 = (section5AccountRef.current?.offsetTop ?? 2200) - offset;

      if (scrollY >= pos5) {
        setActiveStep(5);
      } else if (scrollY >= pos4) {
        setActiveStep(4);
      } else if (scrollY >= pos3) {
        setActiveStep(3);
      } else if (scrollY >= pos2) {
        setActiveStep(2);
      } else {
        setActiveStep(1);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const stepsNavigation = [
    { step: 1, label: 'Bienvenue', ref: section1WelcomeRef },
    { step: 2, label: 'Image Pub 1', ref: section2FirstPubRef },
    { step: 3, label: 'Image Pub 2', ref: section3SecondPubRef },
    { step: 4, label: 'Mot Pub BFLV', ref: section4WordPubRef },
    { step: 5, label: 'Créer Compte', ref: section5AccountRef },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/70 via-amber-50/40 to-slate-50 flex flex-col justify-between selection:bg-orange-500 selection:text-white relative">
      
      {/* ========================================================================= */}
      {/* BARRE FLOTTANTE RAPIDE DE DÉFILEMENT (5 ÉTAPES) */}
      {/* ========================================================================= */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 backdrop-blur-md text-white px-3 py-2 rounded-full shadow-2xl border border-orange-500/30 flex items-center gap-1.5 sm:gap-2 max-w-[95vw] overflow-x-auto">
        <span className="hidden sm:inline-block text-[10px] font-black uppercase text-amber-400 px-2 tracking-wider">
          Défilement :
        </span>
        {stepsNavigation.map((item) => {
          const isActive = activeStep === item.step;
          return (
            <button
              key={item.step}
              onClick={() => scrollTo(item.ref)}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/40 scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                isActive ? 'bg-white text-orange-600 font-extrabold' : 'bg-white/20 text-slate-300'
              }`}>
                {item.step}
              </span>
              <span className="text-[11px]">{item.label}</span>
            </button>
          );
        })}

        {showBackToTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="p-1 rounded-full bg-white/15 hover:bg-orange-500 text-white transition-all cursor-pointer ml-1"
            title="Remonter en haut"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 1. EN-TÊTE FIXE EN HAUT DE L'ÉCRAN D'ENTRÉE */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-xs">
        <div className="max-w-5xl mx-auto w-full px-4 py-3 flex items-center justify-between">
          <BFLVLogo size="lg" />

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Security System Quick Button */}
            <button
              onClick={() => setShowSecurityModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-black transition-all cursor-pointer shadow-2xs"
              title="Système de Sécurité BFLV Shield 100%"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sécurité 100%</span>
            </button>

            {/* Quick Language Switcher */}
            <button
              onClick={() => setShowLanguageModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-600 border border-slate-200 text-xs font-bold transition-all cursor-pointer"
              title="Changer la langue"
            >
              <span className="text-base">{currentLanguage.flag}</span>
              <span className="hidden sm:inline">{currentLanguage.code.toUpperCase()}</span>
            </button>

            {/* Login button */}
            <button
              onClick={() => navigateTo('login')}
              className="text-xs sm:text-sm font-black text-slate-700 hover:text-orange-600 bg-white hover:bg-slate-50 px-4 py-2 rounded-full border border-slate-200 shadow-xs transition-all cursor-pointer"
            >
              Se connecter
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* CONTENU DU GRAND DÉFILEMENT SELON L'ORDRE EXACT DU CLIENT : */}
      {/* 1. Bienvenue sur BFLV */}
      {/* __________________ */}
      {/* 2. image pub */}
      {/* __________________ */}
      {/* 3. une autre image pub */}
      {/* __________________ */}
      {/* 4. un mots Pub pour BFLV */}
      {/* __________________ */}
      {/* 5. Créer votre compt. */}
      {/* ========================================================================= */}
      <main className="max-w-4xl mx-auto w-full px-3 sm:px-6 py-8 sm:py-14 text-center flex-1 space-y-16 sm:space-y-24">
        
        {/* ===================================================================== */}
        {/* 1. BIENVENUE SUR BFLV */}
        {/* ===================================================================== */}
        <section
          ref={section1WelcomeRef}
          id="section-bienvenue"
          className="scroll-mt-24 space-y-5 pt-4 pb-6"
        >
          {/* Badge officiel de bienvenue */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-100 via-orange-100 to-amber-100 text-orange-900 text-xs font-black border border-orange-200 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>Plateforme Officielle BFLV Livraison • Étape 1 sur 5</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Bienvenue sur <span className="text-orange-600">BFLV Livraison</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            La plateforme collaborative qui connecte les <strong className="text-slate-800">clients</strong>, les <strong className="text-slate-800">commerces de proximité</strong> et les <strong className="text-slate-800">livreurs indépendants</strong> dans un même écosystème moderne, rapide et sécurisé.
          </p>

          {/* Slogan officiel en 3 étapes */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-2.5 px-5 bg-white/90 border border-orange-200 rounded-2xl shadow-xs text-xs sm:text-sm font-extrabold text-slate-800">
            <span className="text-orange-600 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-500" /> Cherchez
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-amber-600 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Choisissez
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-emerald-600 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Commandez
            </span>
          </div>

          {/* Les 3 Acteurs de l'Écosystème BFLV */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 max-w-2xl mx-auto">
            <div className="p-3.5 rounded-2xl bg-white/80 border border-orange-100 shadow-xs flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold flex-shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs font-black text-slate-900">Clients</span>
                <span className="block text-[11px] text-slate-500">Commandez partout en direct</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/80 border border-amber-100 shadow-xs flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold flex-shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs font-black text-slate-900">Commerces</span>
                <span className="block text-[11px] text-slate-500">Restaurants, boutiques, épiceries</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/80 border border-emerald-100 shadow-xs flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold flex-shrink-0">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs font-black text-slate-900">Livreurs</span>
                <span className="block text-[11px] text-slate-500">Courses directes rémunérées</span>
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* DÉFILEMENT VISUEL « ______________________ » VERS IMAGE PUB 1 */}
          {/* =================================================================== */}
          <div className="pt-8 flex flex-col items-center justify-center gap-2">
            <button
              onClick={() => scrollTo(section2FirstPubRef)}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-orange-50 text-slate-800 hover:text-orange-600 border border-orange-200 shadow-md hover:shadow-lg text-xs sm:text-sm font-black transition-all cursor-pointer"
            >
              <span>Défiler vers l'Affiche Pub Mascotte 🐣</span>
              <ChevronDown className="w-4 h-4 text-orange-600 group-hover:translate-y-1 transition-transform animate-bounce" />
            </button>

            {/* Trait de défilement stylisé représentant « ____________ » */}
            <div className="w-full max-w-md flex items-center justify-center gap-2 py-4">
              <div className="h-0.5 flex-1 bg-gradient-to-r from-transparent via-orange-300 to-orange-400" />
              <div className="w-3 h-3 rounded-full bg-orange-500 ring-4 ring-orange-100 animate-pulse" />
              <div className="h-0.5 flex-1 bg-gradient-to-r from-orange-400 via-orange-300 to-transparent" />
            </div>
          </div>
        </section>


        {/* ===================================================================== */}
        {/* 2. IMAGE PUB (1ère image pub : la mascotte poussin BFLV Livraison) */}
        {/* ===================================================================== */}
        <section
          ref={section2FirstPubRef}
          id="section-image-pub-1"
          className="scroll-mt-24 space-y-5"
        >
          {/* Badge & Titre officiel de l'Image Pub 1 */}
          <div className="flex flex-col items-center justify-center gap-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span>Affiche Publicitaire N°1 • Mascotte Officielle (Étape 2 sur 5)</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
              La Mascotte Poussin BFLV Livraison 🐣
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
              Le poussin livreur officiel BFLV avec son sac à dos orange : le sourire, la rapidité et la proximité !
            </p>
          </div>

          {/* Cadre Grand Format de l'Image Publicitaire 1 (100% visible, nette, sans voix off) */}
          <div className="relative rounded-3xl sm:rounded-[36px] p-2.5 sm:p-5 bg-gradient-to-b from-orange-400/25 via-amber-300/20 to-orange-500/20 shadow-2xl shadow-orange-500/15 border border-orange-200 backdrop-blur-md">
            
            {/* Barre d'en-tête de l'affiche publicitaire */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 rounded-2xl text-white text-xs mb-3 shadow-inner">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-black text-amber-400 tracking-wider text-[11px] uppercase">
                  Campagne Officielle BFLV
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-bold text-slate-300">
                  Affiche Pub • Haute Définition
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPosterLiked(!isPosterLiked)}
                  className={`p-1.5 rounded-full transition-all cursor-pointer ${
                    isPosterLiked ? 'text-rose-500 bg-rose-500/20' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Aimer l'affiche"
                >
                  <Heart className={`w-4 h-4 ${isPosterLiked ? 'fill-current' : ''}`} />
                </button>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black uppercase tracking-wider">
                  Mascotte
                </span>
              </div>
            </div>

            {/* L'IMAGE PUBLICITAIRE PRINCIPALE DU POUSSIN : PURE, VISIBLE, SANS OBSTACLE */}
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 shadow-2xl group">
              <img
                src={mascotImagePoster1 || '/bflv_chick_mascot.jpg'}
                alt="Affiche Publicitaire Mascotte Poussin BFLV Livraison avec sac à dos orange"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover select-none transform transition-transform duration-700 hover:scale-[1.01]"
              />
            </div>

            {/* Les 4 Piliers Publicitaires sous l'image */}
            <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="bg-white/95 p-3 rounded-2xl border border-orange-200/80 shadow-xs flex items-center justify-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-black text-slate-800 uppercase">
                    Rapide
                  </span>
                  <span className="block text-[10px] font-bold text-slate-500">
                    Gagnez du temps
                  </span>
                </div>
              </div>

              <div className="bg-white/95 p-3 rounded-2xl border border-amber-200/80 shadow-xs flex items-center justify-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-black text-slate-800 uppercase">
                    Fiable
                  </span>
                  <span className="block text-[10px] font-bold text-slate-500">
                    En confiance
                  </span>
                </div>
              </div>

              <div className="bg-white/95 p-3 rounded-2xl border border-orange-200/80 shadow-xs flex items-center justify-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-black text-slate-800 uppercase">
                    Simple
                  </span>
                  <span className="block text-[10px] font-bold text-slate-500">
                    Facile d'accès
                  </span>
                </div>
              </div>

              <div className="bg-white/95 p-3 rounded-2xl border border-orange-200/80 shadow-xs flex items-center justify-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-black text-slate-800 uppercase">
                    Accessible
                  </span>
                  <span className="block text-[10px] font-bold text-slate-500">
                    Partout &amp; Toujours
                  </span>
                </div>
              </div>
            </div>

            {/* Slogan officiel en bas de l'affiche */}
            <div className="mt-3 text-center py-2.5 px-4 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 text-white rounded-xl text-xs sm:text-sm font-black tracking-wide shadow-sm flex items-center justify-center gap-2">
              <span>BFLV Livraison</span>
              <span className="text-amber-300">•</span>
              <span className="text-amber-200 font-extrabold">Connecter. Commander. Livrer.</span>
            </div>
          </div>

          {/* =================================================================== */}
          {/* DÉFILEMENT VISUEL « ______________________ » VERS UNE AUTRE IMAGE PUB */}
          {/* =================================================================== */}
          <div className="pt-8 flex flex-col items-center justify-center gap-2">
            <button
              onClick={() => scrollTo(section3SecondPubRef)}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-orange-50 text-slate-800 hover:text-orange-600 border border-orange-200 shadow-md hover:shadow-lg text-xs sm:text-sm font-black transition-all cursor-pointer"
            >
              <span>Défiler vers l'Autre Image Pub 🌟</span>
              <ChevronDown className="w-4 h-4 text-orange-600 group-hover:translate-y-1 transition-transform animate-bounce" />
            </button>

            {/* Trait de défilement stylisé représentant « ____________ » */}
            <div className="w-full max-w-md flex items-center justify-center gap-2 py-4">
              <div className="h-0.5 flex-1 bg-gradient-to-r from-transparent via-amber-300 to-amber-400" />
              <div className="w-3 h-3 rounded-full bg-amber-500 ring-4 ring-amber-100 animate-pulse" />
              <div className="h-0.5 flex-1 bg-gradient-to-r from-amber-400 via-amber-300 to-transparent" />
            </div>
          </div>
        </section>


        {/* ===================================================================== */}
        {/* 3. UNE AUTRE IMAGE PUB (Deuxième Image Pub BFLV : Commerces & Réseau) */}
        {/* ===================================================================== */}
        <section
          ref={section3SecondPubRef}
          id="section-image-pub-2"
          className="scroll-mt-24 space-y-5"
        >
          {/* Badge & Titre officiel de l'Autre Image Pub */}
          <div className="flex flex-col items-center justify-center gap-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black uppercase tracking-wider">
              <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
              <span>Une Autre Image Pub BFLV (Étape 3 sur 5)</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
              Découvrez Tous Vos Commerces Préférés 🌟
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
              Restaurants, boulangeries, quincailleries, supermarchés &amp; boutiques réunis dans une seule application !
            </p>
          </div>

          {/* Cadre Grand Format de la 2ème Image Publicitaire */}
          <div className="relative rounded-3xl sm:rounded-[36px] p-2.5 sm:p-5 bg-gradient-to-b from-amber-400/25 via-orange-300/20 to-amber-500/20 shadow-2xl shadow-amber-500/15 border border-amber-200 backdrop-blur-md">
            
            {/* Header de la 2ème affiche */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 rounded-2xl text-white text-xs mb-3 shadow-inner">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="font-black text-amber-300 tracking-wider text-[11px] uppercase">
                  Affiche Pub N°2 • BFLV Commerces &amp; Écosystème
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                Prêt pour votre image
              </span>
            </div>

            {/* L'IMAGE PUBLICITAIRE N°2 */}
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 shadow-2xl group">
              <img
                src={mascotImagePoster2 || '/bflv_pub_mascot_stores.jpg'}
                alt="Deuxième Affiche Publicitaire BFLV Livraison avec commerces et restaurants"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover select-none transform transition-transform duration-700 hover:scale-[1.01]"
              />
            </div>

            {/* Légende officielle sous la 2ème image */}
            <div className="mt-3.5 p-3.5 bg-white/95 rounded-2xl border border-amber-200 text-center shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-left">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-black text-slate-900 block">
                    Tout ce dont vous avez besoin au même endroit !
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Commandez dans vos commerces de quartier préférés en quelques secondes.
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-black text-orange-600 bg-orange-50 px-3.5 py-2 rounded-xl border border-orange-200 flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Deuxième Pub Officielle BFLV</span>
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* DÉFILEMENT VISUEL « ______________________ » VERS LE MOT PUB BFLV */}
          {/* =================================================================== */}
          <div className="pt-8 flex flex-col items-center justify-center gap-2">
            <button
              onClick={() => scrollTo(section4WordPubRef)}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-orange-50 text-slate-800 hover:text-orange-600 border border-orange-200 shadow-md hover:shadow-lg text-xs sm:text-sm font-black transition-all cursor-pointer"
            >
              <span>Défiler vers le Mot Pub BFLV 💬</span>
              <ChevronDown className="w-4 h-4 text-orange-600 group-hover:translate-y-1 transition-transform animate-bounce" />
            </button>

            {/* Trait de défilement stylisé représentant « ____________ » */}
            <div className="w-full max-w-md flex items-center justify-center gap-2 py-4">
              <div className="h-0.5 flex-1 bg-gradient-to-r from-transparent via-orange-300 to-orange-400" />
              <div className="w-3 h-3 rounded-full bg-orange-600 ring-4 ring-orange-100 animate-pulse" />
              <div className="h-0.5 flex-1 bg-gradient-to-r from-orange-400 via-orange-300 to-transparent" />
            </div>
          </div>
        </section>


        {/* ===================================================================== */}
        {/* 4. UN MOT PUB POUR BFLV */}
        {/* « Pourquoi BFLV Livraison est efficace, important et impressionnant » */}
        {/* ===================================================================== */}
        <section
          ref={section4WordPubRef}
          id="section-mot-pub-bflv"
          className="scroll-mt-24 space-y-5"
        >
          {/* Titre et badge du mot officiel */}
          <div className="flex flex-col items-center justify-center gap-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-[11px] font-black uppercase tracking-wider">
              <Quote className="w-3.5 h-3.5 text-orange-600" />
              <span>Un Mot Pub pour BFLV Livraison (Étape 4 sur 5)</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 max-w-2xl leading-tight">
              Pourquoi BFLV Livraison est Efficace, Important et Impressionnant
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
              Une vision nouvelle au service des clients, des entrepreneurs locaux et des livreurs.
            </p>
          </div>

          {/* Cadre Prestige Noir & Or pour le Mot Officiel */}
          <div className="p-6 sm:p-9 rounded-3xl sm:rounded-[36px] bg-gradient-to-br from-slate-900 via-slate-950 to-orange-950 text-white shadow-2xl border border-orange-500/30 text-left relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
              <Sparkles className="w-72 h-72 text-orange-400" />
            </div>

            <div className="relative z-10 space-y-6">
              {/* Header Prestige */}
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[10px] font-black uppercase tracking-wider border border-orange-400/30">
                    Espace Officiel Réservé
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black text-white mt-1">
                    La Puissance et l'Impact de BFLV Livraison
                  </h3>
                </div>
              </div>

              {/* Les 3 Forces Majeures : Efficace, Important, Impressionnant */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* 1. Efficace */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-400/40 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center mb-3">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-black text-white mb-1.5 flex items-center gap-1.5">
                    <span>1. Efficace &amp; Ultra-Rapide</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Une connexion immédiate entre le client, le commerce le plus proche et le livreur disponible. Suivi en direct, zéro temps perdu, traçabilité totale.
                  </p>
                </div>

                {/* 2. Important */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-400/40 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-black text-white mb-1.5 flex items-center gap-1.5">
                    <span>2. Important pour l'Économie</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    BFLV valorise les commerces de quartier, digitalise les restaurants et crée des opportunités directes et équitables pour les livreurs indépendants.
                  </p>
                </div>

                {/* 3. Impressionnant */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-400/40 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-black text-white mb-1.5 flex items-center gap-1.5">
                    <span>3. Impressionnant de Simplicité</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    « Cherchez. Choisissez. Commandez. » En trois gestes, tout est prêt. Accessible à tous, sur smartphone comme sur ordinateur, avec une clarté exemplaire.
                  </p>
                </div>
              </div>

              {/* Message d'attente pour le mot personnel de Modi Fall */}
              <div className="p-4 sm:p-5 rounded-2xl bg-orange-500/15 border border-orange-400/40 flex items-start gap-3">
                <Quote className="w-7 h-7 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-amber-200 italic leading-relaxed">
                    « Donnez-moi vos mots exacts pour ce paragraphe, et ils s'afficheront ici en lettres d'or pour immortaliser la vision de BFLV Livraison ! »
                  </p>
                  <span className="text-[10px] font-black text-orange-300 uppercase tracking-wider block">
                    — Espace officiel prêt à accueillir votre mot publicitaire
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* DÉFILEMENT VISUEL « ______________________ » VERS CRÉER VOTRE COMPTE */}
          {/* =================================================================== */}
          <div className="pt-8 flex flex-col items-center justify-center gap-2">
            <button
              onClick={() => scrollTo(section5AccountRef)}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-orange-50 text-slate-800 hover:text-orange-600 border border-orange-200 shadow-md hover:shadow-lg text-xs sm:text-sm font-black transition-all cursor-pointer"
            >
              <span>Défiler vers Créer Votre Compte 🚀</span>
              <ChevronDown className="w-4 h-4 text-orange-600 group-hover:translate-y-1 transition-transform animate-bounce" />
            </button>

            {/* Trait de défilement stylisé représentant « ____________ » */}
            <div className="w-full max-w-md flex items-center justify-center gap-2 py-4">
              <div className="h-0.5 flex-1 bg-gradient-to-r from-transparent via-orange-300 to-orange-400" />
              <div className="w-3 h-3 rounded-full bg-orange-500 ring-4 ring-orange-100 animate-pulse" />
              <div className="h-0.5 flex-1 bg-gradient-to-r from-orange-400 via-orange-300 to-transparent" />
            </div>
          </div>
        </section>


        {/* ===================================================================== */}
        {/* 5. CRÉER VOTRE COMPT... ECT */}
        {/* ===================================================================== */}
        <section
          ref={section5AccountRef}
          id="section-creer-compte"
          className="scroll-mt-24 space-y-8 pb-12"
        >
          {/* Bloc VIP Créer votre compte */}
          <div className="p-6 sm:p-10 bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 rounded-3xl sm:rounded-[40px] text-white shadow-2xl shadow-orange-500/30 border border-orange-400 relative overflow-hidden text-center">
            
            <div className="relative z-10 space-y-5 max-w-xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 text-white text-xs font-black uppercase tracking-wider backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Étape Finale • Rejoignez BFLV Dès Aujourd'hui</span>
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                Créer Votre Compte BFLV
              </h2>

              <p className="text-xs sm:text-base text-orange-100 leading-relaxed">
                Rejoignez la communauté BFLV Livraison ! Commandez facilement, développez votre commerce ou gagnez des revenus en livrant à votre rythme.
              </p>

              {/* BOUTONS D'ACTION OFFICIELS */}
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <button
                  onClick={() => navigateTo('register')}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-white text-orange-600 hover:bg-orange-50 font-black text-sm sm:text-base px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer group"
                >
                  <span>Bienvenue &gt;&gt; Créer votre compte</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => navigateTo('login')}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-black/25 hover:bg-black/35 text-white font-extrabold text-xs sm:text-sm px-6 py-4 rounded-2xl border border-white/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span>Déjà inscrit ? Se connecter</span>
                </button>
              </div>

              {/* Accès Découverte sans compte */}
              <div className="pt-2">
                <button
                  onClick={() => navigateTo('home')}
                  className="text-xs sm:text-sm text-orange-100 hover:text-white underline font-bold cursor-pointer transition-colors"
                >
                  Ou continuer sans compte en mode invité →
                </button>
              </div>
            </div>
          </div>

          {/* Grille des catégories de commerces BFLV */}
          <div className="space-y-4 pt-4">
            <div>
              <span className="text-[11px] font-black uppercase text-orange-600 tracking-wider">
                Catégories de Commerces BFLV
              </span>
              <h3 className="text-lg sm:text-2xl font-black text-slate-900 mt-0.5">
                Tout ce dont vous avez besoin, en un clic
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Utensils className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Restaurants
                </span>
              </div>

              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Croissant className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Boulangeries
                </span>
              </div>

              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Épiceries
                </span>
              </div>

              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Shirt className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Boutiques
                </span>
              </div>

              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Store className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Commerces
                </span>
              </div>

              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Apple className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Alimentaires
                </span>
              </div>

              <div
                onClick={() => navigateTo('home')}
                className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Package className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-slate-800 group-hover:text-orange-600 transition-colors">
                  Autres
                </span>
              </div>
            </div>
          </div>

          {/* Accès Démo Direct par Rôle */}
          <div className="pt-6 border-t border-slate-200/80">
            <p className="text-xs font-extrabold text-slate-400 mb-3 uppercase tracking-wider">
              Accès Démo Direct &amp; Test par Rôle :
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => loginAsRole('client')}
                className="px-4 py-2 rounded-2xl text-xs font-black bg-white hover:bg-orange-50 hover:text-orange-700 text-slate-700 border border-slate-200 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>👤 Tester en Client</span>
              </button>
              <button
                onClick={() => loginAsRole('entreprise')}
                className="px-4 py-2 rounded-2xl text-xs font-black bg-white hover:bg-orange-50 hover:text-orange-700 text-slate-700 border border-slate-200 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Store className="w-3.5 h-3.5 text-amber-600" />
                <span>🏢 Tester Entreprise</span>
              </button>
              <button
                onClick={() => loginAsRole('livreur')}
                className="px-4 py-2 rounded-2xl text-xs font-black bg-white hover:bg-orange-50 hover:text-orange-700 text-slate-700 border border-slate-200 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Bike className="w-3.5 h-3.5 text-emerald-600" />
                <span>🛵 Tester Livreur</span>
              </button>
              <button
                onClick={() => navigateTo('driver_marketplace')}
                className="px-4 py-2 rounded-2xl text-xs font-black bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>🛵 Espace Livreurs 5 300 F</span>
              </button>
              <button
                onClick={() => setShowSecurityModal(true)}
                className="px-4 py-2 rounded-2xl text-xs font-black bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>🛡️ Système de Sécurité 100%</span>
              </button>
            </div>
          </div>
        </section>

      </main>

      {showSecurityModal && (
        <SecuritySystemDashboardModal onClose={() => setShowSecurityModal(false)} />
      )}

      {/* ========================================================================= */}
      {/* FOOTER OFFICIEL */}
      {/* ========================================================================= */}
      <footer className="py-8 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        <p className="font-bold text-slate-600">
          © 2026 BFLV Livraison. Connecter. Commander. Livrer.
        </p>
        <p className="text-[11px] text-slate-400 mt-1">
          Plateforme indépendante de livraison collaborative • Sénégal &amp; International
        </p>
      </footer>
    </div>
  );
};
