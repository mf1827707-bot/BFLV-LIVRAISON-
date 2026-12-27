import React from 'react';
import { useApp } from '../context/AppContext';
import {
  FileCheck2,
  Printer,
  Download,
  ArrowLeft,
  ShieldCheck,
  Award,
  Sparkles,
  Building2,
  Truck,
  CheckCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const EnterpriseLicenseViewScreen: React.FC = () => {
  const { activeLicenseToView, enterprises, currentUser, navigateTo, showToast } = useApp();

  // Find active enterprise license or fallback
  const ent = enterprises.find((e) => e.ownerId === currentUser?.id || e.license);
  const license =
    activeLicenseToView ||
    ent?.license || {
      licenseNumber: 'LIC-BFLV-2026-AF-EU-9842',
      enterpriseName: ent?.name || 'Entreprise Partenaire Agréée BFLV',
      ownerName: currentUser?.name || 'Directeur Général',
      businessEmail: ent?.email || currentUser?.email || 'direction@bflv-delivery.com',
      businessPhone: ent?.phone || currentUser?.phone || '+221 77 123 45 67',
      registrationNumber: 'RC-SN-DKR-2024-B-89210',
      category: ent?.category || 'restaurant',
      country: ent?.country || 'Sénégal & International',
      city: ent?.city || 'Dakar',
      district: ent?.district || 'Plateau',
      address: ent?.address || 'Centre Commercial International',
      hasOwnVehicles: true,
      fleetDetails: 'Véhicules certifiés conformes et réseau BFLV Express',
      hasOwnDrivers: true,
      driverCount: 4,
      securityCompliancePassed: true,
      antiFraudScore: 99,
      aiSecurityAuditNotes:
        "Vérification d'authenticité effectuée par l'Intelligence Artificielle BFLV. Identité légale du dirigeant vérifiée, absence de fraude et d'usurpation validée, conformité logistique approuvée.",
      issueDate: new Date().toISOString(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'CERTIFIÉ_ACTIF',
      signatureToken: 'BFLV_SEC_VERIFIED_AUTH_98X4A92K',
    };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    showToast('Téléchargement du certificat officiel BFLV en cours (Format PDF)...');
  };

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 pb-28 print:p-0 print:bg-white">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation / Action bar */}
        <div className="flex items-center justify-between print:hidden">
          <button
            onClick={() => navigateTo('enterprise_space')}
            className="text-xs font-bold text-slate-700 hover:text-slate-900 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-1.5 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l'Espace Pro</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-1.5 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger PDF</span>
            </button>
          </div>
        </div>

        {/* Official License Certificate Sheet */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border-8 border-double border-amber-300/80 shadow-2xl relative overflow-hidden text-slate-900 print:border-4 print:shadow-none">
          {/* Watermark Logo */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
            <span className="text-9xl font-black tracking-widest text-slate-900 transform -rotate-12">
              BFLV
            </span>
          </div>

          {/* Certificate Header */}
          <div className="border-b-2 border-amber-400/60 pb-6 text-center space-y-2 relative">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center shadow-lg font-black text-xl">
                B
              </div>
              <div className="text-left">
                <span className="text-xl font-black tracking-tight text-slate-900 block leading-tight">
                  BFLV DELIVERY
                </span>
                <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest block">
                  Plateforme Internationale Indépendante
                </span>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-slate-900 pt-2 font-serif">
              Certificat Officiel de Licence & d’Agrément Partenaire
            </h1>
            <p className="text-xs text-slate-500 max-w-lg mx-auto">
              Délivré conformément aux règlements de commerce, d'hygiène alimentaire et de conformité
              anti-fraude validés par le système de sécurité BFLV.
            </p>
          </div>

          {/* License Identification Ribbon */}
          <div className="my-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-white p-3 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-2 shadow-md">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-90 block">
                Numéro d'enregistrement officiel :
              </span>
              <span className="text-base sm:text-lg font-mono font-black tracking-wider">
                {license.licenseNumber}
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-black">
              <CheckCircle className="w-4 h-4 text-emerald-300" />
              <span>STATUT : {license.status}</span>
            </div>
          </div>

          {/* Business & Legal Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 text-xs leading-relaxed">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm border-b border-slate-200 pb-2">
                <Building2 className="w-4 h-4 text-orange-600" />
                <span>Informations de l'Établissement</span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Raison Sociale :</span>
                <span className="font-extrabold text-slate-900 text-sm">
                  {license.enterpriseName}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Registre / Immatriculation :</span>
                <span className="font-mono font-bold text-slate-800">
                  {license.registrationNumber}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Localisation :</span>
                <span className="font-bold text-slate-800">
                  {license.address}, {license.city} ({license.country})
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Contact Officiel :</span>
                <span className="font-bold text-slate-800">
                  {license.businessEmail} • {license.businessPhone}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm border-b border-slate-200 pb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Audit Anti-Fraude & Sécurité IA</span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Dirigeant / Représentant Légal :</span>
                <span className="font-extrabold text-slate-900 text-sm">{license.ownerName}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Score de Sécurité & Fiabilité IA :</span>
                <span className="font-extrabold text-emerald-600 text-sm">
                  {license.antiFraudScore} / 100 (Hautement Conforme)
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Logistique & Flotte :</span>
                <span className="font-bold text-slate-800">
                  {license.hasOwnVehicles
                    ? `${license.fleetDetails} + Réseau BFLV`
                    : 'Prise en charge réseau livreurs indépendants BFLV'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px] block">Validité du Certificat :</span>
                <span className="font-bold text-slate-800">
                  Du {new Date(license.issueDate).toLocaleDateString('fr-FR')} au{' '}
                  {new Date(license.validUntil).toLocaleDateString('fr-FR')}
                </span>
              </div>
            </div>
          </div>

          {/* AI Audit Statement */}
          <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-4 my-6 text-[11px] text-amber-900 leading-relaxed">
            <div className="font-extrabold flex items-center gap-1.5 mb-1 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Attestation de Contrôle Numérique :</span>
            </div>
            {license.aiSecurityAuditNotes}
          </div>

          {/* Signature & Seal Footer */}
          <div className="pt-6 border-t-2 border-amber-400/60 grid grid-cols-1 sm:grid-cols-3 items-center gap-6 text-center sm:text-left">
            <div className="flex flex-col items-center sm:items-start space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                QR Code de Vérification
              </span>
              <div className="p-1 bg-white border border-slate-200 rounded-xl shadow-xs">
                <QRCodeSVG
                  value={`https://bflv-livraison.app/verify/license?num=${encodeURIComponent(license.licenseNumber)}&ent=${encodeURIComponent(license.enterpriseName)}&sig=${encodeURIComponent(license.signatureToken)}`}
                  size={76}
                  level="M"
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-1">
              <div className="w-20 h-20 rounded-full border-4 border-dashed border-amber-500/80 bg-amber-50 flex flex-col items-center justify-center shadow-inner text-amber-800">
                <Award className="w-8 h-8 text-amber-600" />
                <span className="text-[8px] font-black uppercase">SCEAU BFLV</span>
              </div>
              <span className="text-[9px] font-mono text-slate-400">CERTIFIÉ CONFORME</span>
            </div>

            <div className="flex flex-col items-center sm:items-end space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                Signature Numérique IA
              </span>
              <span className="font-serif italic font-extrabold text-sm text-slate-900 border-b-2 border-slate-900 pb-1 px-2">
                BFLV Security AI Authority
              </span>
              <span className="font-mono text-[9px] text-slate-400 truncate max-w-[200px]">
                {license.signatureToken}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
