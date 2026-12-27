import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Gift,
  Award,
  Sparkles,
  Zap,
  Check,
  ChevronRight,
  History,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Crown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LoyaltyReward } from '../types';

export const LoyaltyScreen: React.FC = () => {
  const {
    loyaltyProfile,
    loyaltyRewards,
    redeemLoyaltyReward,
    bflvPlusSubscription,
    currentUser,
    navigateTo,
    showToast,
  } = useApp();

  const [selectedReward, setSelectedReward] = useState<LoyaltyReward | null>(null);
  const [activeTab, setActiveTab] = useState<'rewards' | 'history' | 'tiers'>('rewards');

  const tierThresholds = {
    Bronze: { min: 0, next: 250, nextTier: 'Argent', color: 'from-amber-700 to-amber-900', badge: '🥉 Bronze' },
    Argent: { min: 250, next: 500, nextTier: 'Or', color: 'from-slate-400 to-slate-600', badge: '🥈 Argent' },
    Or: { min: 500, next: 1000, nextTier: 'Platine', color: 'from-amber-400 to-yellow-600', badge: '🥇 Or VIP' },
    Platine: { min: 1000, next: 1000, nextTier: 'Platine Élite', color: 'from-purple-600 to-indigo-900', badge: '💎 Platine Élite' },
  };

  const currentTierInfo = tierThresholds[loyaltyProfile.tier] || tierThresholds.Bronze;
  const progressPercent =
    loyaltyProfile.tier === 'Platine'
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            ((loyaltyProfile.lifetimePoints - currentTierInfo.min) /
              (currentTierInfo.next - currentTierInfo.min)) *
              100
          )
        );

  const handleRedeem = (reward: LoyaltyReward) => {
    if (loyaltyProfile.points < reward.costInPoints) {
      showToast(`Il vous manque ${reward.costInPoints - loyaltyProfile.points} points pour cette récompense.`);
      return;
    }
    const success = redeemLoyaltyReward(reward.id);
    if (success) {
      setSelectedReward(null);
    }
  };

  return (
    <div id="bflv-loyalty-screen" className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              Programme de Fidélité BFLV
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Cumulez des points à chaque commande et débloquez des avantages exclusifs
            </p>
          </div>
        </div>

        {bflvPlusSubscription.isActive && (
          <div className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-xs font-black flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-amber-500" />
            Points x2 BFLV Plus VIP Actif
          </div>
        )}
      </div>

      {/* Main Loyalty Tier Card */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${currentTierInfo.color} text-white p-6 sm:p-8 shadow-xl`}>
        <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-72 h-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <span className="px-3 py-1 rounded-full bg-black/20 backdrop-blur-sm text-xs font-bold uppercase tracking-wider">
                {currentTierInfo.badge}
              </span>
              <div className="text-3xl sm:text-4xl font-black mt-2 flex items-baseline gap-2">
                <span>{loyaltyProfile.points.toLocaleString()}</span>
                <span className="text-lg font-medium text-amber-200">Points BFLV</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-white/80 font-medium">Titulaire</div>
              <div className="font-bold text-sm text-white">{currentUser?.name || 'Membre BFLV'}</div>
              <div className="text-[11px] text-white/70 font-mono mt-0.5">N° {loyaltyProfile.userId.slice(-6).toUpperCase()}</div>
            </div>
          </div>

          {/* Progress Bar to next Tier */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/90 font-semibold">
              <span>
                {loyaltyProfile.tier === 'Platine'
                  ? 'Niveau Maximal Atteint'
                  : `Prochain statut : ${currentTierInfo.nextTier}`}
              </span>
              <span>
                {loyaltyProfile.lifetimePoints} / {currentTierInfo.next} pts cumulés
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/30 overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Gagnez 1 point par tranche de 100 FCFA (ou 10 pts par €)</span>
            </div>
            <div className="flex items-center gap-1">
              <Award className="w-4 h-4" />
              <span>{loyaltyProfile.lifetimePoints} points à vie</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'rewards', label: 'Catalogue de Récompenses', icon: Gift },
          { id: 'history', label: 'Historique des Points', icon: History },
          { id: 'tiers', label: 'Grille des Statuts VIP', icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: REWARDS CATALOG */}
      {activeTab === 'rewards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loyaltyRewards.map((reward) => {
            const canAfford = loyaltyProfile.points >= reward.costInPoints;
            return (
              <div
                key={reward.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                  canAfford
                    ? 'bg-white dark:bg-slate-900 border-amber-200 dark:border-amber-900/40 shadow-sm hover:shadow-md'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-80'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-3xl">{reward.icon}</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black flex items-center gap-1 ${
                        canAfford
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700/50'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {reward.costInPoints} pts
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">
                      {reward.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {reward.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">
                    {canAfford ? 'Disponible immédiatement' : `Manque ${reward.costInPoints - loyaltyProfile.points} pts`}
                  </span>

                  <button
                    onClick={() => handleRedeem(reward)}
                    disabled={!canAfford}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      canAfford
                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/20 active:scale-95'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Échanger
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: POINTS HISTORY */}
      {activeTab === 'history' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Historique de vos points BFLV
          </h2>
          {loyaltyProfile.history.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              Aucune activité de fidélité enregistrée
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {loyaltyProfile.history.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">{tx.reason}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {new Date(tx.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div
                    className={`font-black text-sm ${
                      tx.points > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {tx.points > 0 ? `+${tx.points}` : tx.points} pts
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TIERS GRID */}
      {activeTab === 'tiers' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Bronze', pts: '0 - 249 pts', perks: ['1 pt / 100 FCFA dépensés', 'Offres d’anniversaire', 'Support standard'] },
            { name: 'Argent', pts: '250 - 499 pts', perks: ['1.2x points de base', '1 livraison offerte par mois', 'Support prioritaire'] },
            { name: 'Or VIP', pts: '500 - 999 pts', perks: ['1.5x points de base', '2 livraisons offertes par mois', 'Invitations aux ventes privées', 'Support VIP dédié'] },
            { name: 'Platine Élite', pts: '1 000+ pts', perks: ['2x points sur toutes les commandes', 'Livraison 0 FCFA illimitée', 'Livreur Prioritaire Express', 'Cadeau annuel VIP'] },
          ].map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="text-lg font-black text-slate-900 dark:text-white">{t.name}</div>
              <div className="text-xs font-bold text-amber-600 dark:text-amber-400">{t.pts}</div>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {t.perks.map((p, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default LoyaltyScreen;
