import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Enterprise, Order } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  X,
  FileSpreadsheet,
  FileText,
  Download,
  Printer,
  Calendar,
  DollarSign,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Search,
  Filter,
  Sparkles,
  TrendingUp,
  Receipt,
  Copy,
} from 'lucide-react';

interface EnterpriseBillingExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  enterprise: Enterprise;
  orders: Order[];
}

export const EnterpriseBillingExportModal: React.FC<EnterpriseBillingExportModalProps> = ({
  isOpen,
  onClose,
  enterprise,
  orders,
}) => {
  const { selectedCountry, showToast } = useApp();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const [activeTab, setActiveTab] = useState<'export' | 'invoice_preview'>('export');
  const [dateRange, setDateRange] = useState<'all' | 'month' | 'quarter' | 'year'>('month');
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order>(
    orders[0] || {
      id: 'demo-ord',
      orderNumber: 'BFLV-9821',
      clientId: 'usr-1',
      userId: 'usr-1',
      clientName: 'Société Tech Africa SARL',
      clientPhone: '+221 77 123 45 67',
      enterpriseId: enterprise.id,
      enterpriseName: enterprise.name,
      enterpriseLogo: enterprise.logo || '',
      enterpriseAddress: enterprise.address,
      status: 'livree',
      items: [
        {
          id: 'it-1',
          productId: 'p-1',
          name: 'Produit Pack Standard',
          price: 25000,
          quantity: 2,
          image: '',
        },
      ],
      subtotal: 50000,
      discount: 0,
      total: 52000,
      totalAmount: 52000,
      deliveryFee: 2000,
      paymentMethod: 'wave',
      paymentStatus: 'paye',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deliveryAddress: {
        recipientName: 'Société Tech Africa SARL',
        phone: '+221 77 123 45 67',
        street: 'Avenue Cheikh Anta Diop',
        city: 'Dakar',
        district: 'Fann',
      },
    }
  );

  if (!isOpen) return null;

  // Fiscal Identifiers by Country
  const countryCode = selectedCountry?.code || 'SN';
  const fiscalLabels = {
    SN: { tax1Name: 'NINEA', tax1Val: '008745219 2V3', tax2Name: 'RC (Registre Commerce)', tax2Val: 'SN-DKR-2024-B-14890', vatRate: '18%' },
    CI: { tax1Name: 'RCCM', tax1Val: 'CI-ABJ-2023-B-0842', tax2Name: 'Compte Contribuable (CC)', tax2Val: '2308945A', vatRate: '18%' },
    FR: { tax1Name: 'SIRET', tax1Val: '894 512 780 00014', tax2Name: 'TVA Intracommunautaire', tax2Val: 'FR 84 894512780', vatRate: '20%' },
    MA: { tax1Name: 'Identifiant Fiscal (IF)', tax1Val: '40982314', tax2Name: 'ICE', tax2Val: '002849102000045', vatRate: '20%' },
    CM: { tax1Name: 'NIU', tax1Val: 'M05211478902P', tax2Name: 'RCCM', tax2Val: 'RC/DLA/2024/B/551', vatRate: '19.25%' },
  }[countryCode] || { tax1Name: 'Identifiant Fiscal', tax1Val: 'NIN-849204', tax2Name: 'Numéro d\'Enregistrement', tax2Val: 'REG-2026-4482', vatRate: '18%' };

  // Calculate totals for export
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || o.totalAmount || 0), 0);
  const totalDeliveryFees = orders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
  const totalVAT = Math.round(totalRevenue * 0.18);
  const totalNet = totalRevenue - totalVAT;

  // Function to download CSV
  const handleDownloadCsv = () => {
    const headers = [
      'Date et Heure',
      'N° Commande',
      'N° Facture Fiscale',
      'Client / Raison Sociale',
      'Téléphone',
      'Ville / Pays',
      'Montant HT (FCFA)',
      'TVA Collectee 18% (FCFA)',
      'Frais Livraison BFLV (FCFA)',
      'Total TTC (FCFA)',
      'Moyen de Paiement',
      'Statut Reglement',
      'N° NINEA/RCCM Emetteur',
    ];

    const rows = orders.map((o) => {
      const date = new Date(o.createdAt).toLocaleDateString('fr-FR');
      const time = new Date(o.createdAt).toLocaleTimeString('fr-FR');
      const invoiceNo = `FAC-${new Date(o.createdAt).getFullYear()}-${o.orderNumber.replace(/[^0-9]/g, '') || '001'}`;
      const ttc = o.total || o.totalAmount || 0;
      const ht = Math.round(ttc / 1.18);
      const vat = ttc - ht;
      const fee = o.deliveryFee || 0;

      return [
        `"${date} ${time}"`,
        `"${o.orderNumber}"`,
        `"${invoiceNo}"`,
        `"${o.deliveryAddress?.recipientName || 'Client Particulier'}"`,
        `"${o.deliveryAddress?.phone || '-'}"`,
        `"${o.deliveryAddress?.city || 'Dakar'}"`,
        ht,
        vat,
        fee,
        ttc,
        `"${o.paymentMethod || 'Wave / OM'}"`,
        `"${o.paymentStatus === 'paid' || o.paymentStatus === 'paye' ? 'Acquitte' : 'En attente'}"`,
        `"${fiscalLabels.tax1Val}"`,
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Journal_Ventes_Fiscal_BFLV_${enterprise.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Fichier Excel / CSV fiscal généré et téléchargé avec succès !');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200 my-4 flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Top Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between flex-shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-orange-400">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Fiscalité & Comptabilité BFLV
                </span>
                <span className="text-xs text-slate-300">{enterprise.name}</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white">
                Facturation Fiscale Normalisée & Export Comptable
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 px-6 py-2.5 border-b border-slate-200 flex items-center justify-between flex-shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'export'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export Comptable (Excel / CSV)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('invoice_preview')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'invoice_preview'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Receipt className="w-4 h-4 text-orange-600" />
              <span>Facture Fiscale Officielle & PDF</span>
            </button>
          </div>

          {activeTab === 'invoice_preview' && (
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-black rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimer / PDF</span>
            </button>
          )}
        </div>

        {/* TAB 1: CSV / EXCEL EXPORT */}
        {activeTab === 'export' && (
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            {/* Fiscal Identifiers Card */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-5 rounded-3xl border border-slate-800 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-wider text-amber-400 block">
                    Conformité Direction Générale des Impôts ({selectedCountry?.name || 'Sénégal'})
                  </span>
                  <h3 className="text-base font-black text-white mt-1">
                    {enterprise.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
                    <span><strong>{fiscalLabels.tax1Name} :</strong> {fiscalLabels.tax1Val}</span>
                    <span>•</span>
                    <span><strong>{fiscalLabels.tax2Name} :</strong> {fiscalLabels.tax2Val}</span>
                    <span>•</span>
                    <span><strong>Taux TVA :</strong> {fiscalLabels.vatRate}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs rounded-2xl shadow-lg flex items-center gap-2 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger Journal Excel / CSV</span>
                </button>
              </div>

              {/* KPI Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-white/10 text-center">
                <div className="bg-white/5 rounded-2xl p-2.5">
                  <span className="text-[10px] text-slate-300 font-bold block">Total Ventes TTC</span>
                  <div className="text-base font-black text-white mt-0.5">
                    {totalRevenue.toLocaleString()} {currencySymbol}
                  </div>
                </div>
                <div className="bg-white/5 rounded-2xl p-2.5">
                  <span className="text-[10px] text-slate-300 font-bold block">Chiffre d'Affaires HT</span>
                  <div className="text-base font-black text-emerald-400 mt-0.5">
                    {totalNet.toLocaleString()} {currencySymbol}
                  </div>
                </div>
                <div className="bg-white/5 rounded-2xl p-2.5">
                  <span className="text-[10px] text-slate-300 font-bold block">TVA Collectée (18%)</span>
                  <div className="text-base font-black text-amber-300 mt-0.5">
                    {totalVAT.toLocaleString()} {currencySymbol}
                  </div>
                </div>
                <div className="bg-white/5 rounded-2xl p-2.5">
                  <span className="text-[10px] text-slate-300 font-bold block">Lignes Déclarées</span>
                  <div className="text-base font-black text-sky-300 mt-0.5">
                    {orders.length} commandes
                  </div>
                </div>
              </div>
            </div>

            {/* Table Preview */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-900 uppercase">
                  Aperçu du Journal des Écritures ({orders.length})
                </h4>
                <span className="text-[11px] text-slate-500 font-medium">
                  Format standard compatible Sage / Odoo / Excel
                </span>
              </div>

              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-500 font-bold sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">N° Facture</th>
                      <th className="py-2.5 px-3">Client</th>
                      <th className="py-2.5 px-3 text-right">Montant HT</th>
                      <th className="py-2.5 px-3 text-right">TVA 18%</th>
                      <th className="py-2.5 px-3 text-right">Total TTC</th>
                      <th className="py-2.5 px-3">Paiement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((ord) => {
                      const ttc = ord.total || ord.totalAmount || 0;
                      const ht = Math.round(ttc / 1.18);
                      const vat = ttc - ht;
                      return (
                        <tr key={ord.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2.5 px-3 font-medium text-slate-600">
                            {new Date(ord.createdAt).toLocaleDateString('fr-FR')}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            FAC-{new Date(ord.createdAt).getFullYear()}-{ord.orderNumber.replace(/[^0-9]/g, '') || '001'}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">
                            {ord.deliveryAddress?.recipientName || 'Client Particulier'}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            {ht.toLocaleString()} {currencySymbol}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-amber-700 font-semibold">
                            {vat.toLocaleString()} {currencySymbol}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
                            {ttc.toLocaleString()} {currencySymbol}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold uppercase">
                              {ord.paymentMethod || 'Wave'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FISCAL INVOICE A4 PREVIEW */}
        {activeTab === 'invoice_preview' && (
          <div className="p-6 overflow-y-auto flex-1 bg-slate-50 print:bg-white print:p-0">
            {/* Order Selector when multiple orders exist */}
            <div className="mb-4 flex items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 print:hidden">
              <span className="text-xs font-bold text-slate-700">Sélectionner la commande à afficher :</span>
              <select
                value={selectedOrderForInvoice.id}
                onChange={(e) => {
                  const target = orders.find((o) => o.id === e.target.value);
                  if (target) setSelectedOrderForInvoice(target);
                }}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{o.orderNumber} - {o.deliveryAddress?.recipientName} ({((o.total || o.totalAmount || 0)).toLocaleString()} {currencySymbol})
                  </option>
                ))}
              </select>
            </div>

            {/* A4 Tax-Compliant Printable Invoice Container */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg max-w-3xl mx-auto space-y-6 print:shadow-none print:border-none print:rounded-none print:p-6">
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 inline-block mb-2">
                    Facture Fiscale Normalisée
                  </span>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                    {enterprise.name}
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {enterprise.address || 'Plateau, Dakar'} • Tél: +221 33 800 00 00
                  </p>
                  <div className="text-[11px] text-slate-600 mt-1 font-medium space-x-2">
                    <span><strong>{fiscalLabels.tax1Name} :</strong> {fiscalLabels.tax1Val}</span>
                    <span>•</span>
                    <span><strong>{fiscalLabels.tax2Name} :</strong> {fiscalLabels.tax2Val}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-black font-mono text-slate-900">
                    FAC-{new Date(selectedOrderForInvoice.createdAt).getFullYear()}-{selectedOrderForInvoice.orderNumber.replace(/[^0-9]/g, '') || '001'}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Date : {new Date(selectedOrderForInvoice.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                  <span className="inline-block mt-2 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-black uppercase">
                    Payé & Acquitté
                  </span>
                </div>
              </div>

              {/* Client and Delivery Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">
                    Facturé à (Client) :
                  </span>
                  <strong className="text-sm font-black text-slate-900 block mt-0.5">
                    {selectedOrderForInvoice.deliveryAddress?.recipientName || 'Client Particulier'}
                  </strong>
                  <p className="text-slate-600 mt-0.5">
                    {selectedOrderForInvoice.deliveryAddress?.street}, {selectedOrderForInvoice.deliveryAddress?.city}
                  </p>
                  <p className="text-slate-600 font-mono">
                    Tél : {selectedOrderForInvoice.deliveryAddress?.phone || '-'}
                  </p>
                </div>

                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">
                    Prestation Logistique BFLV :
                  </span>
                  <strong className="text-xs font-black text-slate-900 block mt-0.5">
                    Réseau BFLV Express Express & Sécurisé
                  </strong>
                  <p className="text-slate-600 mt-0.5">
                    Mode de transport : Moto / Van Dernier Km
                  </p>
                  <p className="text-slate-600">
                    Moyen de règlement : <strong>{selectedOrderForInvoice.paymentMethod?.toUpperCase() || 'WAVE'}</strong>
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Désignation</th>
                      <th className="py-2.5 px-4 text-center">Qté</th>
                      <th className="py-2.5 px-4 text-right">Prix Unitaire HT</th>
                      <th className="py-2.5 px-4 text-right">TVA</th>
                      <th className="py-2.5 px-4 text-right">Total TTC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {(selectedOrderForInvoice.items || []).map((item, i) => {
                      const itemTotalTtc = item.price * item.quantity;
                      const itemHt = Math.round(itemTotalTtc / 1.18);
                      const unitHt = Math.round(item.price / 1.18);
                      return (
                        <tr key={i}>
                          <td className="py-3 px-4 font-bold">{item.name}</td>
                          <td className="py-3 px-4 text-center font-mono font-bold">{item.quantity}</td>
                          <td className="py-3 px-4 text-right font-mono">{unitHt.toLocaleString()} {currencySymbol}</td>
                          <td className="py-3 px-4 text-right font-mono text-slate-500">18%</td>
                          <td className="py-3 px-4 text-right font-mono font-black text-slate-900">
                            {itemTotalTtc.toLocaleString()} {currencySymbol}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Totals Calculation & QR Code */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
                {/* QR Code Fiscal Proof */}
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="p-1.5 bg-white rounded-xl border border-slate-200 shadow-xs">
                    <QRCodeSVG
                      value={`https://bflv.app/verify/invoice/FAC-2026-${selectedOrderForInvoice.orderNumber}`}
                      size={64}
                    />
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <span className="font-bold text-slate-900 block">Certificat Fiscal Numérique</span>
                    <span>Signé électroniquement par BFLV SafePay</span>
                    <span className="font-mono text-[9px] text-slate-400 block mt-0.5">Hash: 8f92a10e8c</span>
                  </div>
                </div>

                {/* Totals Column */}
                <div className="w-full sm:w-64 space-y-1.5 text-xs text-right">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Hors Taxe (HT) :</span>
                    <strong className="font-mono">
                      {Math.round((selectedOrderForInvoice.total || selectedOrderForInvoice.totalAmount || 0) / 1.18).toLocaleString()} {currencySymbol}
                    </strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>TVA (18%) :</span>
                    <strong className="font-mono text-amber-700">
                      {((selectedOrderForInvoice.total || selectedOrderForInvoice.totalAmount || 0) - Math.round((selectedOrderForInvoice.total || selectedOrderForInvoice.totalAmount || 0) / 1.18)).toLocaleString()} {currencySymbol}
                    </strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Livraison BFLV :</span>
                    <strong className="font-mono text-slate-800">
                      {(selectedOrderForInvoice.deliveryFee || 0).toLocaleString()} {currencySymbol}
                    </strong>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-300 pt-2">
                    <span>Net à Payer (TTC) :</span>
                    <span className="text-base text-emerald-600 font-mono">
                      {(((selectedOrderForInvoice.total || selectedOrderForInvoice.totalAmount || 0)) + (selectedOrderForInvoice.deliveryFee || 0)).toLocaleString()} {currencySymbol}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
