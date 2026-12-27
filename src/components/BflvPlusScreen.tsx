import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Crown,
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  Gift,
  ArrowRight,
  TrendingUp,
  Percent,
  X,
  Power,
  Layers,
  Settings,
} from 'lucide-react';

export const BflvPlusScreen: React.FC = () => {
  const {
    bflvPlusSubscription,
    toggleBflvPlusSubscription,
    setBflvPlusFeatureEnabled,
    selectedCountry,
    currentUser,
    navigateTo,
    showToast,
  } = useApp();

  const [selectedPlan, setSelectedPlan] = useState<'mensuel' | 'annuel'>(
    bflvPlusSubscription.plan || 'mensuel'
  );

  const isEur = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(
    selectedCountry.name
  );
  const currencySymbol = isEur ? '€' : 'FCFA';

  const monthlyPrice = isEur ? '4,99' : '2 990';
  const annualPrice = isEur ? '49,90' : '29 900';
  const annualMonthlyEquivalent = isEur ? '4,15' : '2 490';

  const perks = [
    {
      icon: Zap,
      title: 'Livraisons 100% Offertes (0 FCFA / 0 €)',
      description: 'Frais de livraison offerts sur toutes vos commandes auprès de tous nos commerces partenaires, sans minimum d’achat.',
      highlight: 'Économie moyenne de 15 000 FCFA / mois',
    },
    {
      icon: Percent,
      title: 'Cashback Automatique Doublé (10%)',
      description: 'Recevez 10% de cashback crédité directement sur votre Portefeuille BFLV à chaque commande livrée.',
      highlight: 'Gain direct en argent réel',
    },
    {
      icon: Crown,
      title: 'Attribution Prioritaire Livreurs & Hubs',
      description: 'Vos commandes sont priorisées dans l’algorithme de dispatch et confiées à nos meilleurs livreurs 5 étoiles.',
      highlight: 'Gain de 8 à 15 min par livraison',
    },
    {
      icon: Gift,
      title: 'Points Fidélité x2 sur tout le catalogue',
      description: 'Gagnez 2 fois plus de points BFLV Club pour débloquer des récompenses et des bons d’achat plus rapidement.',
      highlight: 'Accès express au rang VIP Platine',
    },
    {
      icon: ShieldCheck,
      title: 'Support Client VIP Dédié 7j/7',
      description: 'Une ligne directe et une prise en charge instantanée en cas de besoin sur vos courses.',
      highlight: 'Traitement prioritaire en moins de 60s',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Admin Activation Master Banner */}
      <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 sm:p-6 mb-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`p-3 rounded-2xl ${bflvPlusSubscription.isFeatureEnabled ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
              <Power className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white">
                  Contrôle d'Activation BFLV Plus
                </h3>
                <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full ${
                  bflvPlusSubscription.isFeatureEnabled
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}>
                  {bflvPlusSubscription.isFeatureEnabled ? '● Espace Activé' : '○ Espace Déconnecté'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                {bflvPlusSubscription.isFeatureEnabled
                  ? "L'espace BFLV Plus VIP est visible pour les clients dans l'application avec souscription et avantages en direct."
                  : "L'espace est actuellement masqué et déconnecté du grand public. Vous pouvez l'activer d'un simple clic quand BFLV sera bien établi."}
              </p>
            </div>
          </div>

          <button
            onClick={() => setBflvPlusFeatureEnabled(!bflvPlusSubscription.isFeatureEnabled)}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg ${
              bflvPlusSubscription.isFeatureEnabled
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-900/30'
                : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black shadow-amber-900/30'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>
              {bflvPlusSubscription.isFeatureEnabled ? 'Désactiver / Masquer BFLV Plus' : 'Activer l’Espace BFLV Plus VIP'}
            </span>
          </button>
        </div>
      </div>

      {/* Main VIP Experience Presentation */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 text-white rounded-3xl p-6 sm:p-10 border border-amber-500/30 shadow-2xl mb-8">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/10">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-black uppercase tracking-wider mb-4">
              <Crown className="w-4 h-4 text-amber-400" />
              <span>Abonnement Privilège BFLV VIP</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              BFLV <span className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 bg-clip-text text-transparent">Plus VIP</span>
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-lg">
              Le pass illimité pour commander sans compter : livraisons 0 F gratuites, cashback x2 et service ultra-prioritaire.
            </p>
          </div>

          {/* Current Status Badge */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl text-center md:text-right min-w-[200px]">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Statut Utilisateur</span>
            <div className="text-lg font-black mt-0.5 flex items-center justify-center md:justify-end gap-1.5">
              {bflvPlusSubscription.isActive ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-4 h-4" /> Membre VIP Actif
                </span>
              ) : (
                <span className="text-slate-300 font-semibold">Standard (Non abonné)</span>
              )}
            </div>
            {bflvPlusSubscription.isActive && bflvPlusSubscription.renewalDate && (
              <span className="text-[10px] text-amber-300">
                Renouvellement le {new Date(bflvPlusSubscription.renewalDate).toLocaleDateString('fr-FR')}
              </span>
            )}
          </div>
        </div>

        {/* Plan Selectors */}
        <div className="mt-8">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 text-center">
            Choisissez votre formule d'adhésion
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {/* Mensuel */}
            <div
              onClick={() => setSelectedPlan('mensuel')}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedPlan === 'mensuel'
                  ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">Sans Engagement</span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-bold">Mensuel</span>
                </div>
                <div className="text-2xl font-black text-amber-400 mt-2">
                  {monthlyPrice} <span className="text-xs font-bold text-slate-300">{currencySymbol} / mois</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Résiliable à tout moment en 1 clic sans frais.
                </p>
              </div>
            </div>

            {/* Annuel */}
            <div
              onClick={() => setSelectedPlan('annuel')}
              className={`relative p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedPlan === 'annuel'
                  ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="absolute -top-3 right-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-md">
                2 mois offerts
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">Formule Annuelle</span>
                  <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">Recommandé</span>
                </div>
                <div className="text-2xl font-black text-amber-400 mt-2">
                  {annualPrice} <span className="text-xs font-bold text-slate-300">{currencySymbol} / an</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Soit seulement {annualMonthlyEquivalent} {currencySymbol} / mois.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-8 text-center max-w-md mx-auto">
            <button
              onClick={() => {
                if (!bflvPlusSubscription.isFeatureEnabled) {
                  showToast("⚠️ L'espace BFLV Plus est actuellement en mode déconnecté. Activez-le ci-dessus avec le bouton d'activation !");
                  return;
                }
                toggleBflvPlusSubscription(selectedPlan);
              }}
              className="w-full py-4 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:to-yellow-500 text-slate-950 shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
            >
              <Crown className="w-5 h-5 text-slate-950" />
              <span>
                {bflvPlusSubscription.isActive
                  ? 'Gérer ou Suspendre mon Adhésion VIP'
                  : `Souscrire à BFLV Plus (${selectedPlan === 'annuel' ? annualPrice : monthlyPrice} ${currencySymbol})`}
              </span>
            </button>
            <p className="text-[11px] text-slate-400 mt-2">
              Paiement sécurisé via Portefeuille BFLV, Wave, Orange Money ou Carte Bancaire.
            </p>
          </div>
        </div>
      </div>

      {/* Perks Grid */}
      <div className="mb-8">
        <h3 className="text-base font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Tous les Privilèges Exclusifs BFLV Plus</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {perks.map((perk, idx) => {
            const Icon = perk.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start gap-4"
              >
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    {perk.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {perk.description}
                  </p>
                  <span className="inline-block mt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
                    ✓ {perk.highlight}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BflvPlusScreen;
