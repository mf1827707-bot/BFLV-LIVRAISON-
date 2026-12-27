import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  ShieldCheck,
  CreditCard,
  Smartphone,
  RefreshCw,
  Plus,
  Receipt,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronRight,
  Filter,
  Gift,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WalletTransaction } from '../types';

export const WalletScreen: React.FC = () => {
  const {
    wallet,
    topUpWallet,
    currentUser,
    selectedCountry,
    bflvPlusSubscription,
    navigateTo,
    showToast,
  } = useApp();

  const [showBalance, setShowBalance] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'rechargement' | 'paiement' | 'cashback' | 'remboursement'>('all');
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<number>(10000);
  const [customTopUpInput, setCustomTopUpInput] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<'wave' | 'orange_money' | 'free_money' | 'card' | 'paypal'>('wave');
  const [selectedTransactionForReceipt, setSelectedTransactionForReceipt] = useState<WalletTransaction | null>(null);

  const isEur = ['France', 'Belgique', 'Allemagne', 'Espagne', 'Italie', 'Suisse', 'Portugal'].includes(
    selectedCountry.name
  );

  const topUpPresets = isEur ? [10, 25, 50, 100] : [5000, 10000, 25000, 50000];

  const handleQuickPreset = (amount: number) => {
    setTopUpAmount(amount);
    setCustomTopUpInput('');
  };

  const handleCustomInput = (val: string) => {
    setCustomTopUpInput(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      setTopUpAmount(num);
    }
  };

  const handleConfirmTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (topUpAmount <= 0) {
      showToast('Veuillez spécifier un montant valide');
      return;
    }
    const methodNames: Record<string, string> = {
      wave: 'Wave Mobile Money (Instantané 0% frais)',
      orange_money: 'Orange Money Sénégal & UEMOA',
      free_money: 'Free Money Express',
      card: 'Carte Bancaire Visa / Mastercard Sécurisée',
      paypal: 'PayPal International Checkout',
    };

    const success = topUpWallet(topUpAmount, methodNames[selectedMethod] || 'Mobile Money');
    if (success) {
      setIsTopUpModalOpen(false);
      setCustomTopUpInput('');
    }
  };

  const filteredTransactions = wallet.transactions.filter((tx) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'rechargement') return tx.type === 'rechargement' || tx.type === 'bonus';
    if (activeTab === 'paiement') return tx.type === 'paiement_commande';
    if (activeTab === 'cashback') return tx.type === 'cashback';
    if (activeTab === 'remboursement') return tx.type === 'remboursement';
    return true;
  });

  return (
    <div id="bflv-wallet-screen" className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Portefeuille Numérique BFLV
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Paiement en 1-clic, sécurité certifiée et cashback à chaque commande
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            id="btn-open-topup-wallet"
            onClick={() => setIsTopUpModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Recharger mon Solde
          </button>
        </div>
      </div>

      {/* Main Wallet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Primary Digital Card */}
        <div className="md:col-span-2 relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 shadow-xl border border-slate-700/50">
          {/* Background Decorative Rings */}
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
          <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

          <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-black tracking-wider uppercase">
                  BFLV Pay Pass
                </span>
                {bflvPlusSubscription.isActive && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-black tracking-wider uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> VIP Plus (10% Cashback)
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowBalance(!showBalance)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
                title={showBalance ? 'Masquer le solde' : 'Afficher le solde'}
              >
                {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Solde Total Disponible
              </div>
              <div className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-baseline gap-2">
                {showBalance ? (
                  <>
                    <span>{(wallet.balance + (wallet.promotionalCredits || 0)).toLocaleString()}</span>
                    <span className="text-xl text-emerald-400">{wallet.currency}</span>
                  </>
                ) : (
                  <span>•••••••• {wallet.currency}</span>
                )}
              </div>

              {wallet.promotionalCredits > 0 && showBalance && (
                <div className="mt-2 flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 rounded-lg px-2.5 py-1 w-fit">
                  <Gift className="w-3.5 h-3.5" />
                  Dont {wallet.promotionalCredits.toLocaleString()} {wallet.currency} de crédits promotionnels offerts
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300">
              <div>
                <span className="text-slate-400">Titulaire : </span>
                <span className="font-semibold text-white">{currentUser?.name || 'Client BFLV'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span className="font-medium">Chiffrement Bancaire Actif</span>
              </div>
            </div>
          </div>
        </div>

        {/* Side Cashback & Benefits Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Avantages Portefeuille</h3>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Cashback Total Cumulé</div>
                <div className="text-xl font-extrabold text-amber-500 mt-0.5">
                  +{wallet.totalCashbackEarned.toLocaleString()} {wallet.currency}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {bflvPlusSubscription.isActive
                    ? '⚡ 10% reversé automatiquement (BFLV Plus VIP)'
                    : '⭐ 5% reversé automatiquement sur chaque commande'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Vitesse de Paiement</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  Paiement 1-Clic Sans Frais
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Validation instantanée sans ressaisir vos cartes
                </div>
              </div>
            </div>

            {/* BFLV Plus VIP banner conditional */}
            {bflvPlusSubscription.isFeatureEnabled && (
              <button
                onClick={() => navigateTo('bflv_plus')}
                className="mt-4 w-full py-2 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center justify-between transition cursor-pointer border border-amber-300 dark:border-amber-700/60"
              >
                <span>👑 Découvrir BFLV Plus VIP</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Historique des Transactions</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toutes vos opérations sont sécurisées et auditées en temps réel
            </p>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 text-xs">
            {[
              { id: 'all', label: 'Toutes' },
              { id: 'rechargement', label: 'Rechargements' },
              { id: 'paiement', label: 'Paiements' },
              { id: 'cashback', label: 'Cashback' },
              { id: 'remboursement', label: 'Remboursements' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg font-medium transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Receipt className="w-10 h-10 mx-auto stroke-1 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-medium">Aucune transaction trouvée pour ce filtre</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTransactions.map((tx) => {
              const isPositive = tx.amount > 0;
              return (
                <div
                  key={tx.id}
                  onClick={() => setSelectedTransactionForReceipt(tx)}
                  className="py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl px-2 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                        tx.type === 'rechargement' || tx.type === 'bonus'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                          : tx.type === 'cashback'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                          : tx.type === 'remboursement'
                          ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {tx.type === 'rechargement' || tx.type === 'bonus' ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : tx.type === 'cashback' ? (
                        <Sparkles className="w-5 h-5" />
                      ) : tx.type === 'remboursement' ? (
                        <RefreshCw className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {tx.description}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{new Date(tx.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        <span>•</span>
                        <span className="font-mono text-[11px]">{tx.reference}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`font-black text-sm ${
                        isPositive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {tx.amount.toLocaleString()} {wallet.currency}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center justify-end gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Validé
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top-Up Modal */}
      <AnimatePresence>
        {isTopUpModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <Plus className="w-4 h-4 font-bold" />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    Recharger le Portefeuille
                  </h3>
                </div>
                <button
                  onClick={() => setIsTopUpModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Amount Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Sélectionnez un montant
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {topUpPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleQuickPreset(preset)}
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition ${
                        topUpAmount === preset && !customTopUpInput
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {preset.toLocaleString()} {wallet.currency}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <input
                    type="number"
                    value={customTopUpInput}
                    onChange={(e) => handleCustomInput(e.target.value)}
                    placeholder={`Autre montant en ${wallet.currency}...`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Moyen de paiement sécurisé
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'wave', name: 'Wave Mobile Money', desc: '0% de frais, validation instantanée', icon: Smartphone },
                    { id: 'orange_money', name: 'Orange Money', desc: 'Sénégal & UEMOA', icon: Smartphone },
                    { id: 'free_money', name: 'Free Money', desc: 'Transfert rapide', icon: Smartphone },
                    { id: 'card', name: 'Carte Bancaire (Visa / Mastercard)', desc: 'Paiement sécurisé 3D Secure', icon: CreditCard },
                    { id: 'paypal', name: 'PayPal International', desc: 'Disponible pour la diaspora & Europe', icon: CreditCard },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <div
                        key={m.id}
                        onClick={() => setSelectedMethod(m.id as any)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                          selectedMethod === m.id
                            ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">{m.name}</div>
                            <div className="text-[11px] text-slate-400">{m.desc}</div>
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedMethod === m.id ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300'}`}>
                          {selectedMethod === m.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Confirm button */}
              <div className="pt-2">
                <button
                  id="btn-confirm-topup-action"
                  onClick={handleConfirmTopUp}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition active:scale-98"
                >
                  Confirmer la recharge de {topUpAmount.toLocaleString()} {wallet.currency}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Transaction Receipt Modal */}
      <AnimatePresence>
        {selectedTransactionForReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
                <Receipt className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Reçu Électronique BFLV</h3>
                <p className="text-xs text-slate-400">Transaction Certifiée & Inaltérable</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Réf. Transaction</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{selectedTransactionForReceipt.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Description</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedTransactionForReceipt.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date & Heure</span>
                  <span className="text-slate-700 dark:text-slate-300">{new Date(selectedTransactionForReceipt.date).toLocaleString('fr-FR')}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-bold text-sm">
                  <span className="text-slate-900 dark:text-white">Montant</span>
                  <span className={selectedTransactionForReceipt.amount > 0 ? 'text-emerald-600' : 'text-slate-900 dark:text-white'}>
                    {selectedTransactionForReceipt.amount > 0 ? '+' : ''}
                    {selectedTransactionForReceipt.amount.toLocaleString()} {wallet.currency}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedTransactionForReceipt(null)}
                className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs"
              >
                Fermer le Reçu
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default WalletScreen;
