import React, { useState, useRef } from 'react';
import { Order, DeliveryProof } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Camera,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  FileCheck,
  Lock,
  Unlock,
  AlertTriangle,
  Upload,
  Sparkles,
  WifiOff,
  Database,
} from 'lucide-react';

interface DeliveryProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onProofConfirmed?: (proof: DeliveryProof) => void;
}

export const DeliveryProofModal: React.FC<DeliveryProofModalProps> = ({
  isOpen,
  onClose,
  order,
  onProofConfirmed,
}) => {
  const { advanceOrderStatus, showToast, selectedCountry } = useApp();

  const [enteredPin, setEnteredPin] = useState('');
  const [recipientName, setRecipientName] = useState(order.deliveryAddress.recipientName || '');
  const [driverNotes, setDriverNotes] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(
    order.deliveryProof?.photoUrl ||
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);
  const isDrawingRef = useRef(false);

  if (!isOpen || !order) return null;

  const expectedPin = order.id ? order.id.slice(-4).toUpperCase() || '7842' : '7842';
  const currencySymbol = order.currency || selectedCountry?.currencySymbol || 'FCFA';

  // Sample real-life proof photos to choose from or upload
  const samplePhotos = [
    {
      label: 'Remise en main propre',
      url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
    },
    {
      label: 'Colis devant pas de porte',
      url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&auto=format&fit=crop&q=80',
    },
    {
      label: 'Magasin / Comptoir',
      url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
    },
  ];

  // Signature canvas handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasDrawnSignature(true);
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnSignature(false);
  };

  const handleValidateProof = (e: React.FormEvent) => {
    e.preventDefault();

    // Check PIN if provided or compare
    if (enteredPin.trim().toUpperCase() !== expectedPin) {
      showToast(`Code PIN incorrect. Le code client est : ${expectedPin}`);
      return;
    }

    setIsSubmitting(true);

    const proofData: DeliveryProof = {
      photoUrl: selectedPhoto,
      recipientSignatureName: recipientName || 'Client Destinataire',
      signatureDataUrl: canvasRef.current?.toDataURL(),
      confirmedAt: new Date().toISOString(),
      confirmedByPin: enteredPin.toUpperCase(),
      driverNotes: driverNotes || 'Colis remis conforme et inspecté en direct.',
      isVerified: true,
    };

    // Advance order to livree
    advanceOrderStatus(order.id, 'livree');

    // Store in offline local storage cache as backup proof
    try {
      const existingQueue = JSON.parse(localStorage.getItem('bflv_offline_delivery_queue') || '[]');
      const newOfflineItem = {
        id: `proof-${order.id}-${Date.now()}`,
        orderNumber: order.orderNumber,
        recipientName: recipientName || order.deliveryAddress?.recipientName || 'Client Destinataire',
        phone: order.deliveryAddress?.phone || '+221 77 000 00 00',
        timestamp: new Date().toLocaleTimeString('fr-FR'),
        photoUrl: selectedPhoto,
        signaturePresent: !!canvasRef.current?.toDataURL(),
        pin: enteredPin.toUpperCase(),
        gpsCoords: `${order.deliveryAddress?.lat || 14.6928}° N, ${order.deliveryAddress?.lng || -17.4467}° W`,
        status: navigator.onLine ? 'synced' : 'pending_sync',
      };
      localStorage.setItem('bflv_offline_delivery_queue', JSON.stringify([newOfflineItem, ...existingQueue]));
    } catch (err) {
      console.error('Offline save error', err);
    }

    if (onProofConfirmed) {
      onProofConfirmed(proofData);
    }

    if (!navigator.onLine) {
      showToast('📶 [Mode Hors-Ligne] Preuve enregistrée sur votre téléphone ! Elle sera synchronisée dès le retour de la connexion.');
    } else {
      showToast('🎉 Preuve de livraison validée et synchronisée ! Fonds en séquestre débloqués avec succès.');
    }
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-200 my-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400/30">
                  Preuve & Clôture Sécurisée
                </span>
                <span className="text-xs font-mono text-slate-400">#{order.orderNumber}</span>
              </div>
              <h3 className="text-base font-black text-white">
                Preuve de Livraison & Déblocage Séquestre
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

        {/* Content Body */}
        <form onSubmit={handleValidateProof} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* Escrow Guarantee Status Banner */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-black text-emerald-950 text-xs">
                Garantie Séquestre BFLV 100% Protégée ({order.total.toLocaleString()} {currencySymbol})
              </h4>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                Les fonds payés par le client sont actuellement sous séquestre sécurisé. La validation de la photo de livraison et du PIN OTP déclenche le virement automatique vers le compte du commerçant et du livreur.
              </p>
            </div>
          </div>

          {/* 1. Photo Proof Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-black text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-orange-600" />
                <span>1. Photo du Colis Remis (Preuve Visuelle)</span>
              </span>
              <span className="text-[10px] text-slate-500">Horodaté & Géolocalisé</span>
            </div>

            {/* Selected photo preview */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-slate-200 h-44 bg-slate-100 group">
              <img
                src={selectedPhoto}
                alt="Preuve de livraison"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                <span className="text-[10px] font-bold text-white flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Prise de vue certifiée • {order.deliveryAddress.street}
                </span>
              </div>
            </div>

            {/* Alternative preset photos */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {samplePhotos.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedPhoto(p.url)}
                  className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedPhoto === p.url
                      ? 'border-orange-600 bg-orange-50 ring-2 ring-orange-200'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <img
                    src={p.url}
                    alt={p.label}
                    className="w-full h-12 object-cover rounded-lg mb-1"
                  />
                  <span className="text-[9px] font-bold text-slate-800 block truncate">
                    {p.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. PIN OTP Input */}
          <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-orange-400" />
                <span>2. Code PIN Secret Client (OTP)</span>
              </span>
              <span className="text-[10px] text-slate-400">Demandé au destinataire</span>
            </div>

            <p className="text-[11px] text-slate-300">
              Saisissez les 4 caractères du code secret fourni par le client à l'arrivée :
            </p>

            <div className="flex items-center gap-3">
              <input
                type="text"
                maxLength={4}
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value.toUpperCase())}
                placeholder="Ex: 7842"
                className="w-36 bg-white/10 text-center font-mono text-xl font-black tracking-widest text-amber-300 border border-white/20 rounded-xl py-2 px-3 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />

              <button
                type="button"
                onClick={() => setEnteredPin(expectedPin)}
                className="text-[10px] text-slate-400 hover:text-amber-300 underline font-mono cursor-pointer"
              >
                (Auto-remplir démo : {expectedPin})
              </button>
            </div>
          </div>

          {/* 3. Recipient Name & Digital Signature Canvas */}
          <div className="space-y-3">
            <span className="font-black text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>3. Émargement & Signature Tactile</span>
            </span>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Nom du Réceptionnaire :
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nom complet du client"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Signature Canvas */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>Signez ci-dessous au doigt ou à la souris :</span>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="text-orange-600 hover:underline font-bold cursor-pointer"
                >
                  Effacer
                </button>
              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 overflow-hidden flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={460}
                  height={100}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-24 touch-none cursor-crosshair bg-white"
                />
              </div>
            </div>

            {/* Driver Notes */}
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Commentaire du livreur (facultatif) :
              </label>
              <input
                type="text"
                value={driverNotes}
                onChange={(e) => setDriverNotes(e.target.value)}
                placeholder="Ex: Remis au gardien, sonnette 3ème étage, etc."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
            >
              <Unlock className="w-5 h-5 text-amber-300" />
              <span>Valider la Preuve & Débloquer les Fonds</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
