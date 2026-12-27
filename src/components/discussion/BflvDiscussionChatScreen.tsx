import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BflvConversation, BflvMessage, Product } from '../../types';
import { PriceOfferModal } from './PriceOfferModal';
import { ProductShareModal } from './ProductShareModal';
import {
  ArrowLeft,
  Send,
  Mic,
  Camera,
  Paperclip,
  Smile,
  Check,
  CheckCheck,
  Sparkles,
  DollarSign,
  Package,
  Store,
  ShieldCheck,
  Phone,
  MoreVertical,
  Volume2,
  FileText,
  Image as ImageIcon,
  Clock,
  ChevronRight,
} from 'lucide-react';

interface BflvDiscussionChatScreenProps {
  conversationId: string;
  onBack: () => void;
}

export const BflvDiscussionChatScreen: React.FC<BflvDiscussionChatScreenProps> = ({
  conversationId,
  onBack,
}) => {
  const {
    conversations,
    messages,
    currentUser,
    sendMessage,
    respondToPriceOffer,
    markConversationAsRead,
    selectedCountry,
    showToast,
    navigateTo,
    setSelectedEnterpriseId,
  } = useApp();

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const conversation = conversations.find((c) => c.id === conversationId);
  const chatMessages = messages[conversationId] || [];

  const [inputText, setInputText] = useState('');
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [isProductShareModalOpen, setIsProductShareModalOpen] = useState(false);
  const [selectedProductForOffer, setSelectedProductForOffer] = useState<Product | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [showAttachmentsMenu, setShowAttachmentsMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const isVendor = currentUser?.role === 'entreprise';
  const mySenderRole = isVendor ? 'entreprise' : 'client';

  useEffect(() => {
    markConversationAsRead(conversationId, mySenderRole);
  }, [conversationId, mySenderRole]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length]);

  if (!conversation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center bg-white p-8 rounded-3xl shadow-md space-y-3">
          <p className="text-slate-700 font-bold text-sm">Conversation introuvable.</p>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
          >
            Retour aux messages
          </button>
        </div>
      </div>
    );
  }

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(conversationId, inputText.trim(), 'text');
    setInputText('');
  };

  const handleSimulateVoiceNote = () => {
    setIsRecordingVoice(true);
    showToast('🎤 Enregistrement vocal en cours...');
    setTimeout(() => {
      setIsRecordingVoice(false);
      sendMessage(conversationId, 'Message vocal (0:14)', 'voice', {
        voiceDurationSec: 14,
        mediaUrl: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
      });
      showToast('🎤 Message vocal envoyé !');
    }, 2000);
  };

  const handleQuickReply = (replyText: string) => {
    sendMessage(conversationId, replyText, 'text');
  };

  const vendorQuickReplies = [
    'Bonjour, bienvenue dans notre boutique BFLV !',
    'Ce produit est disponible immédiatement en stock.',
    'Merci pour votre proposition commerciale.',
    'Votre commande est en cours de préparation.',
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 -ml-1 text-slate-300 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative">
            <img
              src={isVendor ? conversation.clientAvatar : conversation.enterpriseLogo}
              alt="Avatar"
              className="w-10 h-10 rounded-full object-cover border-2 border-white/20 shadow-xs"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900" />
          </div>

          <div>
            <h2 className="font-black text-sm text-white flex items-center gap-1.5">
              <span>{isVendor ? conversation.clientName : conversation.enterpriseName}</span>
            </h2>
            <p className="text-[10px] text-orange-300 font-bold flex items-center gap-1">
              <Store className="w-3 h-3" />
              <span>{isVendor ? 'Client BFLV' : 'Boutique Partenaire Agréée'} • En ligne</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isVendor && (
            <button
              type="button"
              onClick={() => {
                setSelectedEnterpriseId(conversation.enterpriseId);
                navigateTo('enterprise_detail');
              }}
              className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black shadow-xs flex items-center gap-1 cursor-pointer"
            >
              <span>Voir Boutique</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => showToast('📞 Appel audio BFLV sécurisé chiffré.')}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Appel audio"
          >
            <Phone className="w-4 h-4 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto max-w-4xl w-full mx-auto pb-32">
        {/* Security Encryption Notice */}
        <div className="text-center my-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-200/70 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Messages et négociations sécurisés par le chiffrement BFLV</span>
          </span>
        </div>

        {chatMessages.map((msg) => {
          const isMyMessage = msg.senderRole === mySenderRole;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMyMessage ? 'items-end' : 'items-start'} space-y-1`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-4 shadow-sm text-xs sm:text-sm ${
                  isMyMessage
                    ? 'bg-orange-600 text-white rounded-br-xs'
                    : 'bg-white text-slate-900 rounded-bl-xs border border-slate-200'
                }`}
              >
                {/* Text Message */}
                {msg.type === 'text' && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                {/* Voice Message */}
                {msg.type === 'voice' && (
                  <div className="flex items-center gap-3 py-1">
                    <button
                      type="button"
                      onClick={() => showToast('▶️ Lecture du message vocal BFLV...')}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shadow-xs ${
                        isMyMessage ? 'bg-white text-orange-600' : 'bg-orange-600 text-white'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <div>
                      <div className="font-extrabold text-xs">Message Vocal ({msg.voiceDurationSec || 12}s)</div>
                      <div className={`text-[10px] ${isMyMessage ? 'text-orange-100' : 'text-slate-400'}`}>
                        ▶ ────── • 0:{msg.voiceDurationSec || 12}
                      </div>
                    </div>
                  </div>
                )}

                {/* Product Share Card */}
                {msg.type === 'product_share' && msg.productShare && (
                  <div className="space-y-2.5">
                    <p className={`font-medium ${isMyMessage ? 'text-orange-100' : 'text-slate-600'}`}>
                      {msg.text}
                    </p>
                    <div className="bg-white rounded-xl p-2.5 text-slate-900 border border-slate-200 flex items-center gap-3">
                      <img
                        src={msg.productShare.image}
                        alt={msg.productShare.name}
                        className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-black uppercase text-orange-600 block">
                          {msg.productShare.category}
                        </span>
                        <h5 className="font-extrabold text-xs text-slate-900 truncate">
                          {msg.productShare.name}
                        </h5>
                        <div className="text-xs font-black text-slate-900 mt-0.5">
                          {msg.productShare.price.toLocaleString()} {currencySymbol}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEnterpriseId(conversation.enterpriseId);
                          navigateTo('enterprise_detail');
                        }}
                        className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-black shadow-xs flex-shrink-0"
                      >
                        Voir
                      </button>
                    </div>
                  </div>
                )}

                {/* Price Offer Card (Core Negotiation Feature) */}
                {msg.type === 'price_offer' && msg.priceOffer && (
                  <div className="space-y-3 bg-amber-50 text-slate-900 p-4 rounded-2xl border-2 border-amber-300">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-700" />
                        Proposition de Prix BFLV
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        Qté : {msg.priceOffer.quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <img
                        src={msg.priceOffer.productImage}
                        alt={msg.priceOffer.productName}
                        className="w-14 h-14 rounded-xl object-cover border border-amber-200"
                      />
                      <div>
                        <h5 className="font-extrabold text-xs text-slate-900">
                          {msg.priceOffer.productName}
                        </h5>
                        <div className="text-[11px] text-slate-500 line-through">
                          Prix initial : {msg.priceOffer.initialPrice.toLocaleString()} {currencySymbol}
                        </div>
                        <div className="text-sm font-black text-orange-600">
                          Proposé : {msg.priceOffer.proposedPrice.toLocaleString()} {currencySymbol}
                        </div>
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="pt-2 border-t border-amber-200/70 flex flex-col gap-2">
                      <div className="text-[11px] font-bold text-slate-700">
                        Statut :{' '}
                        <span
                          className={`font-black ${
                            msg.priceOffer.status === 'accepted'
                              ? 'text-emerald-600'
                              : msg.priceOffer.status === 'rejected'
                              ? 'text-red-600'
                              : 'text-amber-700'
                          }`}
                        >
                          {msg.priceOffer.status === 'accepted'
                            ? '✅ Accepté & Accord Conclu'
                            : msg.priceOffer.status === 'rejected'
                            ? '❌ Refusé'
                            : '⏳ En attente de réponse'}
                        </span>
                      </div>

                      {/* Vendor Action Buttons if not my offer and pending */}
                      {isVendor && msg.priceOffer.status === 'pending' && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              respondToPriceOffer(conversationId, msg.id, 'accept');
                              showToast('✅ Offre de prix acceptée ! Accord commercial validé.');
                            }}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer"
                          >
                            Accepter 👍
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              respondToPriceOffer(conversationId, msg.id, 'reject');
                              showToast('❌ Offre de prix refusée.');
                            }}
                            className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer"
                          >
                            Refuser 👎
                          </button>
                        </div>
                      )}

                      {/* If accepted, show Commander button */}
                      {msg.priceOffer.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => {
                            showToast('🛒 Redirection vers la commande au prix négocié...');
                            navigateTo('cart');
                          }}
                          className="w-full py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Commander au prix négocié ({msg.priceOffer.proposedPrice.toLocaleString()} {currencySymbol})</span>
                          <CheckCheck className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Timestamp & Read Receipts */}
                <div
                  className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                    isMyMessage ? 'text-orange-100' : 'text-slate-400'
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {isMyMessage && <CheckCheck className="w-3 h-3 text-amber-300" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Vendor Quick Replies Bar */}
      {isVendor && (
        <div className="bg-white border-t border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none fixed bottom-16 left-0 right-0 z-20 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">
            Réponses rapides :
          </span>
          {vendorQuickReplies.map((reply, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickReply(reply)}
              className="flex-shrink-0 px-3 py-1 bg-slate-100 hover:bg-orange-100 text-slate-700 hover:text-orange-900 rounded-xl text-xs font-bold border border-slate-200 transition-all cursor-pointer"
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Bottom Message Input Bar */}
      <div className="bg-white border-t border-slate-200 p-3 sm:p-4 fixed bottom-0 left-0 right-0 z-30 shadow-lg">
        <form onSubmit={handleSendText} className="max-w-4xl mx-auto flex items-center gap-2">
          {/* Attachments Dropdown / Button */}
          <button
            type="button"
            onClick={() => setIsProductShareModalOpen(true)}
            className="p-2.5 rounded-full bg-slate-100 hover:bg-orange-100 text-slate-600 hover:text-orange-600 transition-colors cursor-pointer flex-shrink-0"
            title="Partager un article du catalogue"
          >
            <Package className="w-5 h-5" />
          </button>

          {!isVendor && (
            <button
              type="button"
              onClick={() => setIsPriceModalOpen(true)}
              className="px-3 py-2 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white text-xs font-black shadow-xs flex items-center gap-1 flex-shrink-0 cursor-pointer"
              title="Proposer un prix négocié"
            >
              <DollarSign className="w-4 h-4" />
              <span className="hidden sm:inline">Proposer un prix</span>
            </button>
          )}

          {/* Input field */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Écrivez votre message..."
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
          />

          {/* Voice Note Button */}
          <button
            type="button"
            onClick={handleSimulateVoiceNote}
            className={`p-2.5 rounded-full transition-all cursor-pointer flex-shrink-0 ${
              isRecordingVoice
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-slate-100 hover:bg-orange-100 text-slate-600 hover:text-orange-600'
            }`}
            title="Envoyer un message vocal"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 disabled:opacity-50 text-white shadow-md cursor-pointer transition-all active:scale-95 flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Modals */}
      {isPriceModalOpen && (
        <PriceOfferModal
          isOpen={isPriceModalOpen}
          onClose={() => setIsPriceModalOpen(false)}
          product={{
            id: 'prod_sample_1',
            enterpriseId: conversation.enterpriseId,
            name: 'Pack Découverte Premium',
            description: 'Produit phare de haute qualité',
            price: 4500,
            category: 'Alimentation & Frais',
            image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
            stock: 20,
            isAvailable: true,
          }}
          conversationId={conversationId}
        />
      )}

      {isProductShareModalOpen && (
        <ProductShareModal
          isOpen={isProductShareModalOpen}
          onClose={() => setIsProductShareModalOpen(false)}
          conversationId={conversationId}
        />
      )}
    </div>
  );
};
