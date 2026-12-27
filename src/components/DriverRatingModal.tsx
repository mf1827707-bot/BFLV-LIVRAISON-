import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { checkReviewTextModeration } from '../data/reviewsData';
import {
  Star,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Send,
  X,
  ThumbsUp,
  Heart,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

interface DriverRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onOpenDispute?: () => void;
}

const QUICK_TAGS = [
  'Très rapide ⚡',
  'Aimable & Poli 😊',
  'Colis impeccable 📦',
  'Suivi GPS parfait 📍',
  'Ponctuel ⏱️',
  'Communication claire 📞',
];

const PRESET_COMMENTS = [
  'Merci, c’était très rapide !',
  'Merci pour votre excellent service.',
  'J’ai suivi ma livraison en direct sur la carte, merci BFLV !',
  'Livreur très soigné et respectueux des consignes.',
];

export const DriverRatingModal: React.FC<DriverRatingModalProps> = ({
  isOpen,
  onClose,
  order,
  onOpenDispute,
}) => {
  const { addDriverReview, showToast, currentUser } = useApp();

  const [rating, setRating] = useState<number>(5.0);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Très rapide ⚡',
    'Aimable & Poli 😊',
  ]);
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentDisplayRating = hoverRating !== null ? hoverRating : rating;

  const handleRatingSelect = (val: number) => {
    setRating(val);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleCommentChange = (text: string) => {
    setComment(text);
    const check = checkReviewTextModeration(text);
    if (!check.isClean) {
      setModerationWarning(
        `Attention : Le mot « ${check.detectedWord} » ne respecte pas la charte de courtoisie BFLV. Veuillez reformuler votre avis avec respect.`
      );
    } else {
      setModerationWarning(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check moderation
    const check = checkReviewTextModeration(comment);
    if (!check.isClean) {
      showToast('Votre commentaire contient des propos inappropriés. Veuillez le modifier.');
      return;
    }

    setIsSubmitting(true);

    const driverId = order.driverId || 'drv_1';
    const driverName = order.driverName || 'Moussa Sow';

    addDriverReview({
      orderId: order.id,
      orderNumber: order.orderNumber,
      driverId,
      driverName,
      clientId: currentUser?.id || order.clientId || 'usr_client_1',
      clientName: currentUser?.name || order.clientName || 'Client BFLV',
      clientCity: order.deliveryAddress?.city || 'Dakar',
      rating,
      comment: comment.trim() || undefined,
      positiveTags: selectedTags,
      isVerifiedDelivery: true,
      moderationStatus: 'VALIDE',
    });

    setIsSubmitting(false);
    showToast(`⭐ Merci pour votre évaluation de ${rating}/5 ! Le livreur a été notifié.`);
    onClose();
  };

  const getRatingFeedback = (score: number) => {
    if (score >= 5.0) return { label: '💎 Exceptionnel ! Service 5 étoiles', color: 'text-amber-500 bg-amber-50 border-amber-200' };
    if (score >= 4.5) return { label: '⭐ Excellent ! Très satisfait', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 4.0) return { label: '👍 Très bien', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' };
    if (score >= 3.5) return { label: '🙂 Bien & Satisfaisant', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    if (score >= 3.0) return { label: '😐 Service Correct', color: 'text-slate-700 bg-slate-100 border-slate-200' };
    if (score >= 2.0) return { label: '⚠️ Moyen / À améliorer', color: 'text-orange-700 bg-orange-50 border-orange-200' };
    return { label: '❌ Insatisfaisant', color: 'text-red-700 bg-red-50 border-red-200' };
  };

  const ratingFeedback = getRatingFeedback(currentDisplayRating);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white p-5 sm:p-6 flex items-start justify-between relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-xl font-bold shadow-md">
              🛵
            </div>
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-full mb-1 border border-white/10">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Livraison Reçue • Évaluation Livreur</span>
              </div>
              <h2 className="text-lg font-black text-white">
                Évaluez votre livreur BFLV
              </h2>
              <p className="text-xs text-slate-300">
                Livreur : <strong className="text-white">{order.driverName || 'Moussa Sow'}</strong> (Course #{order.orderNumber})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs">
          {/* Half-Star Rating Selector */}
          <div className="text-center bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Votre note globale (1 à 5 étoiles)
            </span>

            {/* Stars Row (Supports 0.5 Half-Stars) */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 my-2">
              {[1, 2, 3, 4, 5].map((starIndex) => {
                const leftHalfVal = starIndex - 0.5;
                const rightHalfVal = starIndex;

                const isFullStar = currentDisplayRating >= rightHalfVal;
                const isHalfStar = currentDisplayRating >= leftHalfVal && currentDisplayRating < rightHalfVal;

                return (
                  <div key={starIndex} className="relative inline-block select-none cursor-pointer">
                    {/* Left half clickable overlay (0.5 increment) */}
                    <div
                      className="absolute left-0 top-0 w-1/2 h-full z-10"
                      onMouseEnter={() => setHoverRating(leftHalfVal)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => handleRatingSelect(leftHalfVal)}
                      title={`${leftHalfVal} étoiles`}
                    />
                    {/* Right half clickable overlay (1.0 increment) */}
                    <div
                      className="absolute right-0 top-0 w-1/2 h-full z-10"
                      onMouseEnter={() => setHoverRating(rightHalfVal)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => handleRatingSelect(rightHalfVal)}
                      title={`${rightHalfVal} étoiles`}
                    />

                    {/* Star Icon Container */}
                    <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center">
                      <Star
                        className={`w-8 h-8 sm:w-9 sm:h-9 transition-transform hover:scale-110 ${
                          isFullStar
                            ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                            : isHalfStar
                            ? 'text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                      {/* Half star fill overlay */}
                      {isHalfStar && (
                        <div className="absolute inset-0 overflow-hidden w-1/2 pointer-events-none flex items-center">
                          <Star className="w-8 h-8 sm:w-9 sm:h-9 text-amber-400 fill-amber-400" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visual Score & Feedback Pill */}
            <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              <span className="text-xl font-black font-mono text-slate-900">
                {currentDisplayRating.toFixed(1)} <span className="text-xs text-slate-400">/ 5</span>
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-black border ${ratingFeedback.color}`}>
                {ratingFeedback.label}
              </span>
            </div>

            <p className="text-[10px] text-slate-400 mt-1.5">
              Cliquez sur la gauche d'une étoile pour une demi-note (ex: 3.5, 4.5)
            </p>
          </div>

          {/* Quick Positive Appreciation Tags */}
          <div>
            <label className="font-bold text-slate-800 text-xs mb-2 block flex items-center gap-1.5">
              <ThumbsUp className="w-3.5 h-3.5 text-amber-500" />
              <span>Points forts de la livraison :</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-white shadow-xs scale-102'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Preset Comment Suggestions */}
          <div>
            <label className="font-bold text-slate-800 text-xs mb-1.5 block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" />
              <span>Suggestions de compliments :</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PRESET_COMMENTS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCommentChange(preset)}
                  className="text-left p-2 rounded-xl bg-orange-50/70 hover:bg-orange-100 text-orange-950 border border-orange-200/60 text-[11px] font-medium transition-colors cursor-pointer"
                >
                  « {preset} »
                </button>
              ))}
            </div>
          </div>

          {/* Comment Text Area */}
          <div>
            <label className="font-bold text-slate-800 text-xs mb-1 block flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                <span>Votre commentaire pour le livreur (privé & modéré) :</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {comment.length}/300
              </span>
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={comment}
              onChange={(e) => handleCommentChange(e.target.value)}
              placeholder="Écrivez un mot d'encouragement ou votre appréciation pour votre livreur..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all outline-hidden resize-none"
            />
            {moderationWarning && (
              <div className="mt-1.5 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{moderationWarning}</span>
              </div>
            )}
          </div>

          {/* Privacy & Moderation Notice */}
          <div className="p-3 rounded-2xl bg-slate-100/80 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800">Transparence BFLV :</span> Cet avis apparaîtra directement dans l'Espace Professionnel Privé du livreur pour valoriser son travail et débloquer ses récompenses.
            </div>
          </div>

          {/* Separate Problem / Dispute Link */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div className="text-[11px] text-slate-500">
              Un problème avec votre colis ?
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenDispute) onOpenDispute();
              }}
              className="text-red-600 hover:text-red-700 font-black text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Signaler un problème / Litige</span>
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !!moderationWarning}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold rounded-2xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Envoyer mon évaluation ({rating.toFixed(1)} ★)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
