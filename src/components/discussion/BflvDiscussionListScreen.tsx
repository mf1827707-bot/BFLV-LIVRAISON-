import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BflvDiscussionChatScreen } from './BflvDiscussionChatScreen';
import { INITIAL_CONVERSATIONS } from '../../data/discussionInitialData';
import {
  MessageSquare,
  Search,
  Store,
  User as UserIcon,
  Tag,
  Archive,
  CheckCheck,
  ChevronRight,
  Sparkles,
  Plus,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';

interface BflvDiscussionListScreenProps {
  onBack?: () => void;
}

export const BflvDiscussionListScreen: React.FC<BflvDiscussionListScreenProps> = ({ onBack }) => {
  const { conversations, currentUser, selectedCountry, navigateTo, resetConversations, showToast } = useApp();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const isVendor = currentUser?.role === 'entreprise';
  const myEnterpriseId = currentUser?.enterpriseId;

  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'vendors' | 'clients' | 'offers' | 'archived'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChatConvId, setActiveChatConvId] = useState<string | null>(null);

  useEffect(() => {
    if (!conversations || conversations.length === 0) {
      resetConversations();
    }
  }, [conversations]);

  if (activeChatConvId) {
    return (
      <BflvDiscussionChatScreen
        conversationId={activeChatConvId}
        onBack={() => setActiveChatConvId(null)}
      />
    );
  }

  // Filter conversations based on user role and tab
  const listToUse = conversations && conversations.length > 0 ? conversations : INITIAL_CONVERSATIONS;
  const relevantConversations = listToUse.filter((conv) => {
    if (isVendor) {
      return myEnterpriseId ? conv.enterpriseId === myEnterpriseId : true;
    } else {
      return true;
    }
  });

  const filteredConversations = relevantConversations.filter((conv) => {
    const matchesSearch =
      !searchQuery.trim() ||
      conv.enterpriseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastMessageText.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    const unread = isVendor ? conv.unreadCountEnterprise > 0 : conv.unreadCountClient > 0;
    const archived = isVendor ? conv.isArchivedEnterprise : conv.isArchivedClient;

    if (activeTab === 'unread') return unread && !archived;
    if (activeTab === 'vendors') return !isVendor && !archived;
    if (activeTab === 'clients') return isVendor && !archived;
    if (activeTab === 'offers') return conv.category === 'price_negotiation' && !archived;
    if (activeTab === 'archived') return archived;

    return !archived;
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-6 sm:p-8 shadow-xl">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2 -ml-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="w-12 h-12 rounded-2xl bg-orange-600/30 border border-orange-500/50 flex items-center justify-center text-orange-400">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-yellow-400" />
                  Messagerie Commerciale BFLV
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full text-[9px] font-black">
                  Temps Réel WhatsApp-Style
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                BFLV Discussion
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-300 bg-white/10 px-3 py-1.5 rounded-2xl border border-white/15">
              {relevantConversations.length} conversation(s)
            </span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-2.5 shadow-sm border border-slate-200 flex items-center gap-2">
          <Search className="w-4 h-4 text-orange-600 ml-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une conversation, un vendeur, un client..."
            className="w-full py-2 bg-transparent text-xs sm:text-sm font-bold text-slate-900 focus:outline-hidden"
          />
        </div>

        {/* Navigation Tabs / Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Toutes
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('unread')}
            className={`px-4 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'unread'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Non lus
          </button>

          {!isVendor ? (
            <button
              type="button"
              onClick={() => setActiveTab('vendors')}
              className={`px-4 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'vendors'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Vendeurs / Boutiques
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('clients')}
              className={`px-4 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'clients'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Clients
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('offers')}
            className={`px-4 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'offers'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            💡 Offres de prix
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('archived')}
            className={`px-4 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'archived'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Archives
          </button>
        </div>

        {/* Conversations List */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden divide-y divide-slate-100">
          {filteredConversations.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <MessageSquare className="w-12 h-12 text-orange-600 mx-auto animate-bounce" />
              <p className="text-sm font-black text-slate-900">Aucune conversation trouvée.</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Cliquez ci-dessous pour charger instantanément les conversations de test et commencer à discuter et négocier les prix avec les vendeurs BFLV !
              </p>
              <button
                type="button"
                onClick={() => {
                  resetConversations();
                  showToast('💬 Conversations BFLV rechargées avec succès !');
                }}
                className="mt-3 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs rounded-2xl shadow-lg shadow-orange-600/30 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>🔄 Charger les discussions de test & Négociations</span>
              </button>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const unread = isVendor ? conv.unreadCountEnterprise : conv.unreadCountClient;

              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveChatConvId(conv.id)}
                  className="p-4 sm:p-5 hover:bg-orange-50/50 transition-colors cursor-pointer flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative flex-shrink-0">
                      <img
                        src={isVendor ? conv.clientAvatar : conv.enterpriseLogo}
                        alt="Avatar"
                        className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-2xs"
                      />
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-sm text-slate-900 group-hover:text-orange-600 truncate">
                          {isVendor ? conv.clientName : conv.enterpriseName}
                        </h3>
                        {conv.category === 'price_negotiation' && (
                          <span className="bg-amber-100 text-amber-800 text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                            Négociation
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5 font-medium">
                        {conv.lastMessageText}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className="text-[11px] font-bold text-slate-400">{conv.lastMessageTimestamp}</span>
                    {unread > 0 ? (
                      <span className="w-5 h-5 rounded-full bg-orange-600 text-white font-black text-[10px] flex items-center justify-center shadow-xs">
                        {unread}
                      </span>
                    ) : (
                      <CheckCheck className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
