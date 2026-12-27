import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { I18nProvider } from './i18n/I18nContext';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { LanguageConfirmationModal } from './components/LanguageConfirmationModal';
import { FirstOpenLanguagePrompt } from './components/FirstOpenLanguagePrompt';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { RegisterScreen } from './components/RegisterScreen';
import { RegisterSuccessScreen } from './components/RegisterSuccessScreen';
import { LoginScreen } from './components/LoginModal';
import { ClientHomeScreen } from './components/ClientHomeScreen';
import { EnterpriseDetailScreen } from './components/EnterpriseDetailScreen';
import { CartScreen } from './components/CartScreen';
import { CheckoutAddressScreen } from './components/CheckoutAddressScreen';
import { CheckoutConfirmScreen } from './components/CheckoutConfirmScreen';
import { OrderTrackingScreen } from './components/OrderTrackingScreen';
import { EnterpriseSpaceScreen } from './components/EnterpriseSpaceScreen';
import { EnterpriseAddProductsScreen } from './components/EnterpriseAddProductsScreen';
import { EnterpriseLicenseOnboardingScreen } from './components/EnterpriseLicenseOnboardingScreen';
import { EnterpriseLicenseViewScreen } from './components/EnterpriseLicenseViewScreen';
import { DriverSpaceScreen } from './components/DriverSpaceScreen';
import { DriverHiringMarketplaceScreen } from './components/DriverHiringMarketplaceScreen';
import { AdminSpaceScreen } from './components/AdminSpaceScreen';
import { UserProfileScreen } from './components/UserProfileScreen';
import { SponsorHubScreen } from './components/SponsorHubScreen';
import { WalletScreen } from './components/WalletScreen';
import { LoyaltyScreen } from './components/LoyaltyScreen';
import { LogisticsNetworkScreen } from './components/LogisticsNetworkScreen';
import { BflvPlusScreen } from './components/BflvPlusScreen';
import { BflvEventHubScreen } from './components/events/BflvEventHubScreen';
import { BflvDiscussionListScreen } from './components/discussion/BflvDiscussionListScreen';
import { AiAssistantModal } from './components/AiAssistantModal';
import { PushNotificationBanner } from './components/notifications/PushNotificationBanner';
import { BflvTeamChatModal } from './components/notifications/BflvTeamChatModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sparkles, Bot, Mic } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentScreen, toastMessage, navigateTo } = useApp();
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // Determine if header and bottom nav should be visible
  const isAuthScreen =
    currentScreen === 'welcome' ||
    currentScreen === 'register' ||
    currentScreen === 'register_success' ||
    currentScreen === 'registered_success' ||
    currentScreen === 'login';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 backdrop-blur-md text-white text-xs sm:text-sm font-bold py-3 px-5 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navigation Header */}
      {!isAuthScreen && <Header />}

      {/* Main Screen Router */}
      <main className="flex-1">
        <ErrorBoundary>
          {currentScreen === 'welcome' && <WelcomeScreen />}
          {currentScreen === 'register' && <RegisterScreen />}
          {(currentScreen === 'register_success' || currentScreen === 'registered_success') && (
            <RegisterSuccessScreen />
          )}
          {currentScreen === 'login' && <LoginScreen />}
          {currentScreen === 'home' && <ClientHomeScreen />}
          {currentScreen === 'enterprise_detail' && <EnterpriseDetailScreen />}
          {currentScreen === 'cart' && <CartScreen />}
          {currentScreen === 'checkout_address' && <CheckoutAddressScreen />}
          {currentScreen === 'checkout_confirm' && <CheckoutConfirmScreen />}
          {currentScreen === 'order_tracking' && <OrderTrackingScreen />}
          {currentScreen === 'enterprise_space' && <EnterpriseSpaceScreen />}
          {currentScreen === 'enterprise_add_products' && <EnterpriseAddProductsScreen />}
          {currentScreen === 'enterprise_license_onboarding' && <EnterpriseLicenseOnboardingScreen />}
          {currentScreen === 'enterprise_license_view' && <EnterpriseLicenseViewScreen />}
          {currentScreen === 'driver_space' && <DriverSpaceScreen />}
          {(currentScreen === 'driver_marketplace' || currentScreen === 'driver_recruitment_card') && (
            <DriverHiringMarketplaceScreen />
          )}
          {currentScreen === 'admin_space' && <AdminSpaceScreen />}
          {currentScreen === 'sponsor_hub' && <SponsorHubScreen />}
          {currentScreen === 'profile' && <UserProfileScreen />}
          {currentScreen === 'wallet' && <WalletScreen />}
          {currentScreen === 'loyalty' && <LoyaltyScreen />}
          {currentScreen === 'bflv_plus' && <BflvPlusScreen />}
          {currentScreen === 'logistics_network' && <LogisticsNetworkScreen />}
          {currentScreen === 'bflv_event' && <BflvEventHubScreen />}
          {currentScreen === 'bflv_discussion' && <BflvDiscussionListScreen />}
          {currentScreen === 'ai_assistant' && <AiAssistantModal onClose={() => {}} />}

          {/* Fallback if screen name is unrecognized or undefined */}
          {![
            'welcome',
            'register',
            'register_success',
            'registered_success',
            'login',
            'home',
            'enterprise_detail',
            'cart',
            'checkout_address',
            'checkout_confirm',
            'order_tracking',
            'enterprise_space',
            'enterprise_add_products',
            'enterprise_license_onboarding',
            'enterprise_license_view',
            'driver_space',
            'driver_marketplace',
            'driver_recruitment_card',
            'admin_space',
            'sponsor_hub',
            'profile',
            'wallet',
            'loyalty',
            'bflv_plus',
            'logistics_network',
            'bflv_event',
            'bflv_discussion',
            'ai_assistant',
          ].includes(currentScreen) && <ClientHomeScreen />}
        </ErrorBoundary>
      </main>

      {/* Floating Voice & AI Assistant Button (Available across app) */}
      {!isAuthScreen && currentScreen !== 'ai_assistant' && (
        <button
          onClick={() => setIsAiModalOpen(true)}
          className="fixed bottom-20 md:bottom-8 right-4 sm:right-6 z-40 bg-gradient-to-r from-orange-600 via-amber-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-2xl shadow-orange-500/40 flex items-center gap-2.5 font-black text-xs sm:text-sm transition-all hover:scale-105 active:scale-95 border border-white/30 cursor-pointer group"
          title="Assistant & Commande Vocale BFLV"
        >
          <div className="relative flex items-center justify-center">
            <Mic className="w-5 h-5 text-white animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900 animate-ping" />
          </div>
          <span className="hidden sm:inline tracking-tight font-black">Voix & IA BFLV</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 font-extrabold uppercase hidden md:inline">
            Live
          </span>
        </button>
      )}

      {/* Mobile Bottom Navigation */}
      {!isAuthScreen && <BottomNav />}

      {/* AI Assistant Modal */}
      {isAiModalOpen && <AiAssistantModal onClose={() => setIsAiModalOpen(false)} />}

      {/* Real-Time Push Notification Floating Banner */}
      <PushNotificationBanner />

      {/* BFLV Operations Team Live Liaison & Push Modal */}
      <BflvTeamChatModal />

      {/* Language Selector Modal */}
      <LanguageSelectorModal />

      {/* Language Confirmation Modal */}
      <LanguageConfirmationModal />

      {/* First Open Language Detection Banner / Prompt */}
      <FirstOpenLanguagePrompt />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <I18nProvider>
        <AppContent />
      </I18nProvider>
    </AppProvider>
  );
}

