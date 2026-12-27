import React from 'react';
import { EventQuotation } from '../../types/eventTypes';
import {
  X,
  FileText,
  Calendar,
  Clock,
  MapPin,
  Users,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Printer,
  DollarSign,
  AlertCircle,
  Phone,
  Sparkles,
  Layers,
} from 'lucide-react';
import { EVENT_CATEGORIES_INFO } from '../../data/eventInitialData';

interface EventQuotationModalProps {
  quotation: EventQuotation | null;
  isOpen: boolean;
  onClose: () => void;
  currencySymbol: string;
  onConfirmOrder?: (quoteId: string) => void;
}

export const EventQuotationModal: React.FC<EventQuotationModalProps> = ({
  quotation,
  isOpen,
  onClose,
  currencySymbol,
  onConfirmOrder,
}) => {
  if (!isOpen || !quotation) return null;

  const eventInfo = EVENT_CATEGORIES_INFO.find((c) => c.id === quotation.eventType) || EVENT_CATEGORIES_INFO[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-4 sm:p-7 shadow-2xl border border-slate-200 relative my-auto max-h-[92vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white text-2xl shadow-md">
              {eventInfo.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900">
                  Devis Officiel BFLV Événementiel
                </span>
                <span className="text-xs font-mono font-bold text-slate-500">
                  #{quotation.quoteNumber}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                {quotation.eventTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handlePrint}
              type="button"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              title="Imprimer / Enregistrer en PDF"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              type="button"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Badge & Verification Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-orange-600 flex-shrink-0" />
            <div>
              <div className="text-xs font-black text-slate-900">
                {quotation.status === 'valide_pret_paiement'
                  ? '✓ Devis Certifié & Validé par la Coordination BFLV Événementiel'
                  : quotation.status === 'en_verification_bflv'
                  ? '⏳ En cours de vérification de disponibilité par l\'équipe BFLV'
                  : 'Demande de devis enregistrée sur BFLV'}
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {quotation.verifiedByBflvTeam
                  ? `Vérifié par : ${quotation.verifiedByBflvTeam.agentName} • Flotte logistique BFLV confirmée`
                  : 'Nos coordinateurs vérifient la disponibilité des traiteurs et du matériel sous 2h ouvrées.'}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-orange-800 border border-orange-300 shadow-2xs whitespace-nowrap">
            {eventInfo.name}
          </span>
        </div>

        {/* Event Key Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
          <div>
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold mb-1">
              <Calendar className="w-3.5 h-3.5 text-orange-600" />
              <span>Date de l'événement</span>
            </div>
            <div className="font-black text-slate-900">
              {new Date(quotation.eventDate).toLocaleDateString('fr-FR', {
                weekday: 'short',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold mb-1">
              <Clock className="w-3.5 h-3.5 text-orange-600" />
              <span>Heure d'arrivée</span>
            </div>
            <div className="font-black text-slate-900">{quotation.eventTime}</div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold mb-1">
              <Users className="w-3.5 h-3.5 text-orange-600" />
              <span>Convives estimés</span>
            </div>
            <div className="font-black text-slate-900">{quotation.guestCount} personnes</div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold mb-1">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span>Ville & Lieu</span>
            </div>
            <div className="font-black text-slate-900 truncate" title={quotation.eventAddress}>
              {quotation.eventCity}
            </div>
          </div>
        </div>

        {/* Client & Address Info */}
        <div className="mb-6 p-3.5 rounded-2xl bg-white border border-slate-200 text-xs space-y-1">
          <div className="flex justify-between items-center text-slate-600">
            <span><strong>Organisateur / Client :</strong> {quotation.clientName}</span>
            <span className="font-mono text-slate-700 flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-400" />
              {quotation.clientPhone}
            </span>
          </div>
          <div className="text-slate-600">
            <strong>Adresse exacte de livraison / Réception :</strong> {quotation.eventAddress}, {quotation.eventCity}
          </div>
          {quotation.specialInstructions && (
            <div className="pt-2 border-t border-slate-100 text-slate-700 italic">
              <strong>Instructions particulières :</strong> « {quotation.specialInstructions} »
            </div>
          )}
        </div>

        {/* Multi-Vendor Items List */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">
              Détail des Prestations & Produits ({quotation.items.length} références partenaires)
            </h3>
            <span className="text-[11px] text-slate-500 font-semibold">
              Traiteurs, Décorateurs & Loueurs BFLV
            </span>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
            {quotation.items.map((item, idx) => (
              <div key={idx} className="p-3 bg-white flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{item.name}</span>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                          item.pricingType === 'location'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {item.pricingType === 'location' ? 'Location' : 'Achat'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Fournisseur : <strong>{item.enterpriseName}</strong> • Quantité : <strong className="text-slate-900">{item.quantity}</strong>
                      {item.rentalDeposit ? ` • Caution : ${(item.rentalDeposit * item.quantity).toLocaleString()} ${currencySymbol}` : ''}
                    </div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 font-mono">
                  <div className="font-bold text-slate-900">
                    {(item.price * item.quantity).toLocaleString()} {currencySymbol}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {item.price.toLocaleString()} {currencySymbol}/u
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Phased / Multiple Deliveries Schedule (if enabled) */}
        {quotation.deliverySchedules && quotation.deliverySchedules.length > 0 && (
          <div className="mb-6 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-black text-indigo-950">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Planning Logistique des Livraisons Échelonnées BFLV :</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {quotation.deliverySchedules.map((sched, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-white border border-indigo-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-indigo-900 block">{sched.phaseLabel}</span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(sched.scheduledDate).toLocaleDateString('fr-FR')} à {sched.scheduledTime}
                    </span>
                  </div>
                  <Truck className="w-4 h-4 text-indigo-600" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Financial Breakdown Table */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2 mb-6">
          <div className="flex justify-between text-slate-600">
            <span>Sous-total articles & prestations :</span>
            <span className="font-mono font-bold text-slate-900">
              {quotation.subtotal.toLocaleString()} {currencySymbol}
            </span>
          </div>

          {quotation.rentalDepositTotal > 0 && (
            <div className="flex justify-between text-blue-700">
              <span>Caution de location remboursable (matériel restitué) :</span>
              <span className="font-mono font-bold">
                {quotation.rentalDepositTotal.toLocaleString()} {currencySymbol}
              </span>
            </div>
          )}

          <div className="flex justify-between text-slate-600">
            <span>Frais de service & coordination logistique BFLV Événementiel (5%) :</span>
            <span className="font-mono font-bold text-orange-600">
              {quotation.bflvServiceFee.toLocaleString()} {currencySymbol}
            </span>
          </div>

          <div className="flex justify-between text-slate-600">
            <span>Acheminement Logistique Spécialisée (Flotte Camionnette/Camion BFLV) :</span>
            <span className="font-mono font-bold text-slate-900">
              {quotation.deliveryFee.toLocaleString()} {currencySymbol}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200 flex justify-between text-sm sm:text-base font-black text-slate-900">
            <span>Total Général Devis Proforma (TTC) :</span>
            <span className="text-orange-600 font-mono">
              {quotation.total.toLocaleString()} {currencySymbol}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 print:hidden">
          <div className="text-[11px] text-slate-500 text-center sm:text-left">
            BFLV facilite la visibilité, la mise en relation et la livraison sécurisée. Vendeurs partenaires certifiés.
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              type="button"
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Fermer
            </button>
            {quotation.status === 'valide_pret_paiement' && onConfirmOrder && (
              <button
                onClick={() => onConfirmOrder(quotation.id)}
                type="button"
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black shadow-md shadow-orange-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmer & Programmer la Livraison</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
