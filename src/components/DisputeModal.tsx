import React, { useState } from 'react';
import { Order, DisputeRecord } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Camera,
  CheckCircle2,
  Clock,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';

interface DisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onDisputeCreated?: (dispute: DisputeRecord) => void;
}

export const DisputeModal: React.FC<DisputeModalProps> = ({
  isOpen,
  onClose,
  order,
  onDisputeCreated,
}) => {
  const { showToast, selectedCountry } = useApp();

  const [reason, setReason] = useState<DisputeRecord['reason']>('colis_endommage');
  const [description, setDescription] = useState('');
  const [photoProof, setPhotoProof] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [disputeCreated, setDisputeCreated] = useState<DisputeRecord | null>(order.dispute || null);

  if (!isOpen || !order) return null;

  const currencySymbol = order.currency || selectedCountry?.currencySymbol || 'FCFA';

  const disputeReasons = [
    { id: 'colis_endommage', label: '📦 Colis ou article endommagé / cassé' },
    { id: 'article_manquant', label: '❌ Article manquant ou non conforme' },
    { id: 'non_recu', label: '🚫 Colis marqué livré mais non reçu' },
    { id: 'retard_excessif', label: '⏱️ Retard anormalement excessif' },
    { id: 'autre', label: '📝 Autre motif spécifique' },
  ];

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      showToast('Veuillez décrire le problème rencontré.');
      return;
    }

    setIsSubmitting(true);

    const newDispute: DisputeRecord = {
      id: `disp_${Date.now()}`,
      orderId: order.id,
      filedBy: 'client',
      reason,
      description,
      photoUrl: photoProof || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&auto=format&fit=crop&q=80',
      createdAt: new Date().toISOString(),
      status: 'EN_MEDIATION',
      resolutionNotes: 'Dossier pris en charge par le Service Litiges & Séquestre BFLV. Les fonds sont bloqués.',
      refundAmount: order.total,
    };

    setDisputeCreated(newDispute);
    if (onDisputeCreated) {
      onDisputeCreated(newDispute);
    }

    showToast('🚨 Dossier de litige ouvert. Fonds bloqués sous séquestre pour protection !');
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 my-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-950 via-slate-900 to-red-950 text-white p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-400/30 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-red-500/30 text-red-300 border border-red-400/30">
                  Protection Acheteur & Vendeur
                </span>
                <span className="text-xs font-mono text-slate-400">#{order.orderNumber}</span>
              </div>
              <h3 className="text-base font-black text-white">
                Signaler un Problème & Arbitrage BFLV
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {disputeCreated ? (
            /* Dispute Active / In Mediation State */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
                <div className="flex items-center gap-2 font-black text-sm text-amber-900">
                  <Clock className="w-5 h-5 text-orange-600" />
                  <span>Dossier en Cours de Médiation BFLV</span>
                </div>
                <p className="text-xs leading-relaxed text-amber-900">
                  Votre demande a été enregistrée avec succès sous la référence <strong>{disputeCreated.id}</strong>.
                </p>
                <div className="p-3 bg-white/80 rounded-xl border border-amber-300 text-[11px] space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Statut Séquestre :</span>
                    <span className="text-red-700 uppercase font-black">🔒 Fonds Bloqués en Sécurité</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Montant sous garantie :</span>
                    <span className="font-black text-slate-900">{order.total.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Motif :</span>
                    <span className="font-medium text-slate-800">{disputeCreated.reason}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="font-black text-slate-900 text-xs block">
                  Procédure de Résolution & Arbitrage BFLV :
                </span>
                <ul className="space-y-1.5 text-slate-600 text-[11px] list-disc list-inside">
                  <li>L'équipe d'arbitrage BFLV examine les photos de preuve sous 24h.</li>
                  <li>Le commerçant et le livreur ont été notifiés pour justification.</li>
                  <li>Remboursement direct crédité sur votre Portefeuille Wallet BFLV ou Wave/OM.</li>
                </ul>

                {/* Instant Refund Simulation / Resolution Action */}
                <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      showToast(`💳 Remboursement immédiat de ${order.total.toLocaleString()} ${currencySymbol} crédité sur votre Wallet BFLV !`);
                      onClose();
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Valider Résolution & Créditer Wallet ({order.total.toLocaleString()} {currencySymbol})</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
              >
                Fermer et Suivre le Dossier
              </button>
            </div>
          ) : (
            /* Dispute Creation Form */
            <form onSubmit={handleSubmitDispute} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-950 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-black text-xs text-red-900">
                    Garantie de Remboursement Intégral Séquestre BFLV
                  </h4>
                  <p className="text-[11px] text-red-800 mt-0.5">
                    Si votre commande n'est pas conforme ou si un article est défectueux, vos fonds restent protégés.
                  </p>
                </div>
              </div>

              {/* Reason Selector */}
              <div>
                <label className="text-[11px] font-black uppercase text-slate-700 block mb-1.5">
                  Motif de la réclamation :
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                >
                  {disputeReasons.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="text-[11px] font-black uppercase text-slate-700 block mb-1.5">
                  Détaillez le problème constaté :
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Le colis a été ouvert, l'emballage est écrasé, ou un produit manque dans le sachet..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              {/* Photo Evidence Attachment */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-orange-600" />
                    <span>Joindre une photo du dommage (Recommandé)</span>
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold">Accélère l'arbitrage</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoProof(
                        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&auto=format&fit=crop&q=80'
                      );
                      showToast('Photo de preuve attachée au dossier.');
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{photoProof ? 'Photo Sélectionnée ✓' : 'Prendre / Joindre Photo'}</span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-black text-xs shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Ouvrir le Litige & Bloquer les Fonds en Séquestre</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
