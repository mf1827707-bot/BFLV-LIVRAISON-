import React from 'react';
import { useApp } from '../context/AppContext';
import { BFLVLogo } from './BFLVLogo';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const RegisterSuccessScreen: React.FC = () => {
  const { navigateTo, currentUser } = useApp();

  const handleStart = () => {
    if (currentUser?.role === 'entreprise') {
      navigateTo('enterprise_space');
    } else if (currentUser?.role === 'livreur') {
      navigateTo('driver_space');
    } else {
      navigateTo('home');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-white to-slate-50 flex flex-col justify-center items-center px-4 py-12">
      <div className="max-w-md w-full text-center bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-8 sm:p-10">
        {/* Animated Celebration Icon */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-orange-500/30 mb-6 animate-bounce">
          <Sparkles className="w-10 h-10" />
        </div>

        <BFLVLogo size="sm" className="justify-center mb-4" />

        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-3">
          Félicitations ! 🎉
        </h1>

        <p className="text-sm font-semibold text-orange-600 mb-4">
          {currentUser?.role === 'entreprise'
            ? 'Votre Boutique & Tableau de bord Entreprise sont prêts !'
            : 'Votre compte BFLV Livraison a été créé avec succès.'}
        </p>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-8">
          {currentUser?.role === 'entreprise'
            ? 'Vos produits, consignes de sécurité, calculs de profits et marges, suivi des ventes et registre des pertes ont été automatiquement configurés.'
            : 'Vous pouvez maintenant utiliser BFLV Livraison pour découvrir les entreprises disponibles, consulter leurs produits et passer vos commandes en toute simplicité.'}
        </p>

        <button
          onClick={handleStart}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
        >
          <span>
            {currentUser?.role === 'entreprise'
              ? '🏬 Accéder à mon [ TBL de bord entreprise ]'
              : '🟠 Commencer'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {currentUser?.name && (
          <p className="text-[11px] text-slate-400 mt-4">
            Connecté en tant que <strong>{currentUser.name}</strong> ({currentUser.role})
          </p>
        )}
      </div>
    </div>
  );
};
