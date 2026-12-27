import React from 'react';
import { useApp, AppScreen } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import {
  Home,
  Navigation,
  ShoppingCart,
  Store,
  Bike,
  Shield,
  User,
  QrCode,
  Crown,
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { currentScreen, navigateTo, currentUser, cart, activeOrder, loginAsRole } = useApp();
  const { t } = useI18n();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Depending on user role, highlight the dedicated workspace
  const getWorkspaceItem = () => {
    if (currentUser?.role === 'entreprise') {
      return {
        screen: 'enterprise_space' as AppScreen,
        label: t('nav.merchant_space', 'Mon Magasin'),
        icon: <Store className="w-5 h-5" />,
      };
    }
    if (currentUser?.role === 'livreur') {
      return {
        screen: 'driver_space' as AppScreen,
        label: t('nav.driver_missions', 'Missions'),
        icon: <Bike className="w-5 h-5" />,
      };
    }
    if (currentUser?.role === 'admin') {
      return {
        screen: 'admin_space' as AppScreen,
        label: t('nav.admin_space', 'Admin BFLV'),
        icon: <Shield className="w-5 h-5" />,
      };
    }
    return {
      screen: 'enterprise_space' as AppScreen,
      label: t('nav.pro_space', 'Espace Pro'),
      icon: <Store className="w-5 h-5" />,
    };
  };

  const workspace = getWorkspaceItem();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-1.5 px-1.5 md:hidden shadow-xl safe-area-inset-bottom">
      <div className="flex items-center justify-between gap-0.5">
        {/* 1. Accueil */}
        <button
          onClick={() => navigateTo('home')}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'home' || currentScreen === 'enterprise_detail'
              ? 'text-orange-600 font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Accueil Quotidien"
        >
          <Home className="w-4.5 h-4.5" />
          <span className="text-[10px] leading-tight font-bold">{t('nav.home', 'Accueil')}</span>
        </button>

        {/* 2. Univers 2 : BFLV Événementiel */}
        <button
          onClick={() => navigateTo('bflv_event')}
          className={`flex-1 relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'bflv_event'
              ? 'text-amber-600 font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="BFLV Événementiel"
        >
          <Crown className={`w-4.5 h-4.5 ${currentScreen === 'bflv_event' ? 'text-amber-600' : 'text-amber-500'}`} />
          <span className="text-[10px] leading-tight font-bold">Événements</span>
          <span className="absolute top-0.5 right-2 w-1.5 h-1.5 rounded-full bg-amber-500" />
        </button>

        {/* 3. Suivi Commande GPS */}
        <button
          onClick={() => navigateTo('order_tracking')}
          className={`flex-1 relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'order_tracking'
              ? 'text-orange-600 font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Suivi de Commande GPS"
        >
          <Navigation className="w-4.5 h-4.5" />
          <span className="text-[10px] leading-tight font-bold">{t('nav.tracking', 'Suivi GPS')}</span>
          {activeOrder && activeOrder.status !== 'livree' && activeOrder.status !== 'annulee' && (
            <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-orange-600 animate-ping" />
          )}
        </button>

        {/* 4. ESPACE LIVREURS (Toujours visible et mis en avant) */}
        <button
          onClick={() => {
            loginAsRole('livreur');
            navigateTo('driver_space');
          }}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'driver_space' || currentScreen === 'driver_marketplace' || currentScreen === 'driver_recruitment_card'
              ? 'bg-emerald-600 text-white font-black shadow-xs'
              : 'text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100 font-black border border-emerald-300/80'
          }`}
          title="Espace Livreur & Missions BFLV (5 300 F)"
        >
          <div className="relative">
            <Bike className="w-4.5 h-4.5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <span className="text-[10px] leading-tight font-black">Livreur</span>
        </button>

        {/* 5. TBL de bord Entreprise */}
        <button
          onClick={() => {
            loginAsRole('entreprise');
            navigateTo('enterprise_space');
          }}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'enterprise_space' || currentScreen === 'enterprise_license_onboarding'
              ? 'text-amber-600 font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Tableau de bord Entreprise"
        >
          <Store className="w-4.5 h-4.5" />
          <span className="text-[10px] leading-tight font-bold">Entreprise</span>
        </button>

        {/* 6. Sponsor & QR Code -10% */}
        <button
          onClick={() => navigateTo('sponsor_hub')}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'sponsor_hub'
              ? 'text-purple-600 font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Espace Sponsor & Influenceur (-10%)"
        >
          <QrCode className="w-4.5 h-4.5" />
          <span className="text-[10px] leading-tight font-bold">Sponsor</span>
        </button>

        {/* 7. Profil & Paramètres */}
        <button
          onClick={() => navigateTo('profile')}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            currentScreen === 'profile'
              ? 'text-orange-600 font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
          title="Mon Profil"
        >
          <User className="w-4.5 h-4.5" />
          <span className="text-[10px] leading-tight font-bold">{t('nav.profile', 'Profil')}</span>
        </button>
      </div>
    </nav>
  );
};
