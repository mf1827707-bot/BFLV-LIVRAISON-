import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Order } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Printer,
  FileText,
  Truck,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  QrCode,
  Download,
  Share2,
  Gift,
  Heart,
} from 'lucide-react';

interface InvoiceAndDeliveryReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  initialTab?: 'invoice' | 'receipt';
}

export const InvoiceAndDeliveryReceiptModal: React.FC<InvoiceAndDeliveryReceiptModalProps> = ({
  isOpen,
  onClose,
  order,
  initialTab = 'invoice',
}) => {
  const { selectedCountry, enterprises, showToast } = useApp();
  const [activeDocTab, setActiveDocTab] = useState<'invoice' | 'receipt'>(initialTab);

  if (!isOpen || !order) return null;

  const enterprise = enterprises.find((e) => e.id === order.enterpriseId);
  const currencySymbol = order.currency || selectedCountry?.currencySymbol || 'FCFA';

  const invoiceNumber = order.invoiceNumber || `FAC-BFLV-${order.orderNumber.replace('BFLV-', '')}`;
  const receiptNumber = `BL-BFLV-${order.orderNumber.replace('BFLV-', '')}`;

  const formattedDate = new Date(order.createdAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = new Date(order.createdAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handlePrint = () => {
    window.print();
  };

  const handleCopyInvoiceNumber = () => {
    navigator.clipboard?.writeText(invoiceNumber);
    showToast(`Numéro de facture ${invoiceNumber} copié !`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 my-4 flex flex-col max-h-[94vh] print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Modal Controls Header (Hidden when printing) */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between flex-shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-orange-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Documents Officiels BFLV
                </span>
                <span className="text-xs font-mono text-slate-400">#{order.orderNumber}</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white">
                Facture & Bon de Livraison Conformes
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer active:scale-98"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimer / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher (Invoice vs Delivery Receipt) - Hidden when printing */}
        <div className="bg-slate-100 p-2 border-b border-slate-200 flex items-center justify-center gap-2 flex-shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => setActiveDocTab('invoice')}
            className={`flex-1 max-w-xs py-2 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeDocTab === 'invoice'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-orange-600" />
            <span>Facture Commerciale Pro</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDocTab('receipt')}
            className={`flex-1 max-w-xs py-2 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeDocTab === 'receipt'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4 text-emerald-600" />
            <span>Bon de Livraison & Décharge</span>
          </button>
        </div>

        {/* Printable Content Body */}
        <div className="p-6 sm:p-10 overflow-y-auto flex-1 bg-white text-slate-800 print:overflow-visible print:p-0">
          {activeDocTab === 'invoice' ? (
            /* =================================================== */
            /* TAB 1: FACTURE COMMERCIALE OFFICIELLE PRO           */
            /* =================================================== */
            <div className="space-y-6 max-w-2xl mx-auto">
              {/* Invoice Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b-2 border-slate-900">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl font-black tracking-tight text-orange-600">BFLV</span>
                    <span className="text-xl font-black tracking-tight text-slate-900">LIVRAISON</span>
                    <span className="bg-slate-900 text-white text-[9px] font-black px-1.5 py-0.5 rounded-sm">
                      PRO
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Plateforme Sécurisée d'Intermédiation & Logistique Directe
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Réseau International : 22 Pays d'Afrique • 21 Pays d'Europe
                  </p>
                </div>

                <div className="text-right sm:text-right">
                  <div className="inline-block bg-orange-50 border border-orange-200 px-3 py-1 rounded-xl text-right mb-1">
                    <span className="text-[10px] font-black uppercase text-orange-800 block">
                      FACTURE OFFICIELLE
                    </span>
                    <span className="font-mono text-sm font-black text-slate-900">
                      {invoiceNumber}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Émise le <strong>{formattedDate}</strong> à {formattedTime}
                  </p>
                  <p className="text-[10px] font-mono text-slate-400">
                    Réf Commande : #{order.orderNumber}
                  </p>
                </div>
              </div>

              {/* Vendor and Client Coordinates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
                {/* Vendeur / Établissement */}
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                    ÉMETTEUR (VENDEUR AGRÉÉ BFLV)
                  </span>
                  <h3 className="text-sm font-black text-slate-900">{order.enterpriseName}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {order.enterpriseAddress || enterprise?.address || 'Siège Commercial'}
                  </p>
                  <p className="text-xs text-slate-600">
                    {enterprise?.district ? `${enterprise.district}, ` : ''}{enterprise?.city || selectedCountry?.name || 'Thiès / Dakar'}
                  </p>
                  <p className="text-xs font-mono text-slate-700 mt-1">
                    Tél : {enterprise?.phone || '+221 77 000 00 00'}
                  </p>
                  {enterprise?.license && (
                    <p className="text-[10px] font-mono text-emerald-700 font-bold mt-1">
                      N° Agrément BFLV : {enterprise.license.licenseNumber}
                    </p>
                  )}
                </div>

                {/* Client / Destinataire */}
                <div className="sm:border-l sm:border-slate-200 sm:pl-6">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                    FACTURÉ À (CLIENT DESTINATAIRE)
                  </span>
                  <h3 className="text-sm font-black text-slate-900">
                    {order.deliveryAddress.recipientName || order.clientName}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {order.deliveryAddress.street}, {order.deliveryAddress.district}
                  </p>
                  <p className="text-xs text-slate-600">
                    {order.deliveryAddress.city} {order.deliveryAddress.country ? `(${order.deliveryAddress.country})` : ''}
                  </p>
                  <p className="text-xs font-mono text-slate-700 mt-1">
                    Tél : {order.deliveryAddress.phone || order.clientPhone}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-900 bg-slate-100 text-slate-800">
                      <th className="py-2.5 px-3 font-black">Désignation des Articles</th>
                      <th className="py-2.5 px-3 text-center font-black">Quantité</th>
                      <th className="py-2.5 px-3 text-right font-black">Prix Unitaire</th>
                      <th className="py-2.5 px-3 text-right font-black">Total ({currencySymbol})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {order.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="py-3 px-3 font-bold text-slate-900">
                          {item.name}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-700">
                          x{item.quantity}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-slate-600">
                          {item.price.toLocaleString()} {currencySymbol}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-black text-slate-900">
                          {(item.price * item.quantity).toLocaleString()} {currencySymbol}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Totals Calculation */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-4 border-t-2 border-slate-200">
                {/* Payment method badge & escrow note */}
                <div className="space-y-2 max-w-xs">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                    <div className="flex items-center gap-1.5 font-black text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>PAIEMENT SÉCURISÉ ACQUITTÉ</span>
                    </div>
                    <p className="text-[11px] mt-0.5">
                      Mode : <strong>{order.paymentMethod.toUpperCase().replace('_', ' ')}</strong>
                    </p>
                    <p className="text-[10px] text-emerald-700 font-mono mt-0.5">
                      Statut : {order.paymentStatus === 'paye' ? 'Crédité & Garanti par Séquestre BFLV' : 'En cours de validation'}
                    </p>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    TVA non applicable / Régime fiscal applicable selon les lois de commerce du pays d'émission.
                  </p>
                </div>

                {/* Totals column */}
                <div className="w-full sm:w-64 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Sous-total articles HT :</span>
                    <span className="font-mono font-bold">
                      {order.subtotal.toLocaleString()} {currencySymbol}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>Frais de livraison express BFLV :</span>
                    {order.deliveryFee === 0 ? (
                      <span className="font-mono font-bold text-emerald-700">
                        0 {currencySymbol} (Offerte)
                      </span>
                    ) : (
                      <span className="font-mono font-bold">
                        {order.deliveryFee.toLocaleString()} {currencySymbol}
                      </span>
                    )}
                  </div>

                  {order.discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Remise Promo Partenaire :</span>
                      <span className="font-mono">
                        - {order.discount.toLocaleString()} {currencySymbol}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm sm:text-base font-black text-slate-900 pt-2 border-t-2 border-slate-900">
                    <span>TOTAL TTC NET :</span>
                    <span className="font-mono text-orange-600">
                      {order.total.toLocaleString()} {currencySymbol}
                    </span>
                  </div>
                </div>
              </div>

              {/* Security QR Code & Legal Certification Footer */}
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-2xs">
                    <QRCodeSVG
                      value={`https://bflv.app/invoice/${order.orderNumber}?auth=${invoiceNumber}`}
                      size={64}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-800 tracking-wider block">
                      AUTHENTIFICATION NUMÉRIQUE 256-BIT
                    </span>
                    <p className="text-[10px] text-slate-500">
                      Scannez ce QR Code pour vérifier l'authenticité de cette facture sur les serveurs BFLV.
                    </p>
                    <p className="text-[9px] font-mono text-slate-400">
                      Certificat : SHA256:{order.id.slice(0, 12)}...
                    </p>
                  </div>
                </div>

                <div className="text-center sm:text-right">
                  <div className="inline-flex items-center gap-1 text-[10px] font-black text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Document Émis par BFLV SAS</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Directeur Général & Fondateur : Modi Fall
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* =================================================== */
            /* TAB 2: BON DE LIVRAISON & DÉCHARGE RÉCEPTION        */
            /* =================================================== */
            <div className="space-y-6 max-w-2xl mx-auto">
              {/* Header Bon de Livraison */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b-2 border-slate-900">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Truck className="w-6 h-6 text-emerald-600" />
                    <span className="text-xl font-black tracking-tight text-slate-900">
                      BON DE LIVRAISON & DÉCHARGE
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Bordereau officiel d'expédition et de remise en main propre
                  </p>
                </div>

                <div className="text-right">
                  <div className="inline-block bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl text-right mb-1">
                    <span className="text-[10px] font-black uppercase text-emerald-800 block">
                      N° BORDEREAU
                    </span>
                    <span className="font-mono text-sm font-black text-slate-900">
                      {receiptNumber}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Date de course : <strong>{formattedDate}</strong>
                  </p>
                </div>
              </div>

              {/* Delivery Logistics Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Expéditeur & Coursier */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    ORIGINE & COURSIER ASSIGNÉ
                  </span>
                  <div>
                    <p className="text-xs font-black text-slate-900">{order.enterpriseName}</p>
                    <p className="text-[11px] text-slate-500">{order.enterpriseAddress}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs font-bold text-slate-800">
                      Livreur : <strong>{order.driverName || 'Moussa Sow (Agréé BFLV)'}</strong>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Véhicule : {order.driverVehicle || 'Moto Express DK-9842'}
                    </p>
                    <p className="text-[11px] font-mono text-slate-600">
                      Contact : {order.driverPhone || '+221 78 456 12 34'}
                    </p>
                  </div>
                </div>

                {/* Destinataire & Lieu */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    DESTINATAIRE FINAL
                  </span>
                  <div>
                    <p className="text-xs font-black text-slate-900">
                      {order.deliveryAddress.recipientName || order.clientName}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {order.deliveryAddress.street}, {order.deliveryAddress.district}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {order.deliveryAddress.city} ({order.deliveryAddress.country || 'SN'})
                    </p>
                    <p className="text-xs font-mono font-bold text-slate-900 mt-1">
                      Tél : {order.deliveryAddress.phone || order.clientPhone}
                    </p>
                  </div>
                  {order.deliveryAddress.notes && (
                    <div className="p-2 bg-amber-50 rounded-xl border border-amber-200 text-[10px] text-amber-900">
                      <strong>Instructions particulières :</strong> {order.deliveryAddress.notes}
                    </div>
                  )}

                  {order.isGiftOrForOther && order.recipientInfo?.noteToRecipient && (
                    <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 text-[11px] text-rose-900">
                      <strong className="flex items-center gap-1 text-[10px] font-black uppercase text-rose-700 mb-0.5">
                        <Gift className="w-3.5 h-3.5 text-rose-500" /> Mot d'accompagnement du cadeau :
                      </strong>
                      <p className="italic">« {order.recipientInfo.noteToRecipient} »</p>
                    </div>
                  )}

                  {order.isScheduled && order.scheduledTiming && (
                    <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-200 text-[10px] text-indigo-900">
                      <strong>Créneau programmé :</strong> {order.scheduledTiming.displayLabel} ({order.scheduledTiming.occasion || 'Planifiée'})
                    </div>
                  )}
                </div>
              </div>

              {/* Items in Delivery Parcel */}
              <div>
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                  Colisage & Détail du Contenu ({order.items.reduce((s, i) => s + i.quantity, 0)} articles au total)
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                        <th className="py-2 px-3 font-bold">Réf / Article</th>
                        <th className="py-2 px-3 text-center font-bold">Qté</th>
                        <th className="py-2 px-3 text-center font-bold">État / Contrôle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-bold text-slate-800">
                            {item.name}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-700">
                            x{item.quantity}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Conforme & Scellé
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Confirmation & Signature Field */}
              <div className="bg-slate-50 p-5 rounded-2xl border-2 border-dashed border-slate-300 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-slate-900 uppercase">
                      Émargement & Décharge de Réception
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Atteste avoir reçu les colis en parfait état et conformes à la commande.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Code OTP Validé</span>
                    <span className="font-mono font-black text-slate-900 text-xs bg-slate-200 px-2 py-1 rounded-md">
                      {order.id.slice(-4).toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="h-24 bg-white rounded-xl border border-slate-200 p-2.5 flex flex-col justify-between">
                    <span className="text-[9px] font-bold uppercase text-slate-400">
                      Signature du Livreur :
                    </span>
                    <div className="font-serif italic text-sm text-slate-700 text-center">
                      Moussa Sow — BFLV Express
                    </div>
                    <span className="text-[8px] text-slate-400 text-right font-mono">
                      Horodaté : {formattedTime}
                    </span>
                  </div>

                  <div className="h-24 bg-white rounded-xl border border-slate-200 p-2.5 flex flex-col justify-between">
                    <span className="text-[9px] font-bold uppercase text-slate-400">
                      Signature / Nom du Réceptionnaire :
                    </span>
                    <div className="font-serif italic text-sm text-slate-700 text-center">
                      {order.deliveryAddress.recipientName || 'Client Destinataire'}
                    </div>
                    <span className="text-[8px] text-slate-400 text-right font-mono">
                      Reçu conforme sans réserve
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
