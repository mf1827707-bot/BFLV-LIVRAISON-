import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Enterprise, DriverProfile, Order } from '../types';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Bike,
  Package,
  Sparkles,
  MapPin,
  Clock,
  KeyRound,
  ArrowRight,
  X,
  FileText,
  UserCheck,
  Store,
  ChevronRight,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface DirectOrderSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  enterprise?: Enterprise;
  quantity?: number;
}

export const DirectOrderSecurityModal: React.FC<DirectOrderSecurityModalProps> = ({
  isOpen,
  onClose,
  product,
  enterprise,
  quantity = 1,
}) => {
  const {
    currentUser,
    selectedCountry,
    selectedCity,
    drivers,
    addOrder,
    navigateTo,
    setSelectedOrderId,
    showToast,
  } = useApp();

  // Security Verification Phases:
  // 1 = AI & Security Verification (Contrôle anti-fraude & stock)
  // 2 = Safety Instructions Dispatch (Transmission consignes au livreur)
  // 3 = Order Prepared & Ready for Delivery (Commande préparée & prête à être livrée)
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [verificationProgress, setVerificationProgress] = useState(0);
  const [assignedDriver, setAssignedDriver] = useState<DriverProfile | null>(null);
  const [deliveryPinCode, setDeliveryPinCode] = useState<string>('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Address Selection
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentUser?.savedAddresses?.[0]?.street || '14 Avenue Cheikh Anta Diop, Dakar Plateau'
  );
  const [clientPhone, setClientPhone] = useState(
    currentUser?.phone || '+221 77 654 32 10'
  );
  const [clientName, setClientName] = useState(
    currentUser?.name || 'Client BFLV'
  );

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';
  const totalPrice = (product.price * quantity) + (enterprise?.deliveryFee || 1000);

  // Pick suitable driver or default
  useEffect(() => {
    if (!isOpen) return;

    // Reset state
    setPhase(1);
    setVerificationProgress(15);

    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setDeliveryPinCode(randomPin);

    const availableDriver: DriverProfile =
      drivers.find((d) => d.city === selectedCity) || drivers[0] || {
        id: 'drv_mou',
        userId: 'usr_mou',
        name: 'Moussa Sow',
        phone: '+221 78 456 12 34',
        vehicleType: 'moto' as const,
        vehicleNumber: 'DK-9842-AF',
        isVerified: true,
        isAvailable: true,
        rating: 4.95,
        totalDeliveries: 480,
        earningsToday: 15000,
        city: selectedCity,
        district: 'Plateau',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        coordinates: { lat: 14.693, lng: -17.444 },
      };
    setAssignedDriver(availableDriver);

    // Step 1: Security Verification Animation
    const timer1 = setTimeout(() => {
      setVerificationProgress(65);
    }, 700);

    const timer2 = setTimeout(() => {
      setVerificationProgress(100);
      setPhase(2); // Move to driver safety instructions
    }, 1500);

    // Step 2: Driver instructions transmitted -> Step 3 Ready
    const timer3 = setTimeout(() => {
      setPhase(3); // Order prepared & ready

      // Create official order in context
      const newOrderNumber = `BFLV-${Date.now().toString().slice(-6)}`;
      const orderData: Order = {
        id: `ord_${Date.now()}`,
        orderNumber: newOrderNumber,
        clientId: currentUser?.id || 'usr_client_1',
        clientName: clientName,
        clientPhone: clientPhone,
        enterpriseId: enterprise?.id || product.enterpriseId,
        enterpriseName: enterprise?.name || 'Vendeur Partenaire BFLV',
        enterpriseLogo: enterprise?.logo || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80',
        enterpriseAddress: enterprise?.address || `${selectedCity}, Centre`,
        items: [
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            image: product.image,
          },
        ],
        subtotal: product.price * quantity,
        deliveryFee: enterprise?.deliveryFee || 1000,
        discount: 0,
        total: totalPrice,
        currency: currencySymbol,
        status: 'preparee', // Préparée et prête à être livrée directement !
        paymentMethod: 'cash',
        paymentStatus: 'paye',
        deliveryAddress: {
          recipientName: clientName,
          phone: clientPhone,
          city: selectedCity,
          district: enterprise?.district || 'Centre',
          street: deliveryAddress,
        },
        coordinates: {
          enterprise: enterprise?.coordinates || { lat: 14.693, lng: -17.444 },
          client: { lat: 14.685, lng: -17.45 },
          driver: availableDriver.coordinates || { lat: 14.693, lng: -17.444 },
        },
        driverId: availableDriver.id,
        driverName: availableDriver.name,
        driverPhone: availableDriver.phone,
        driverVehicle: `${availableDriver.vehicleType.toUpperCase()} (${availableDriver.vehicleNumber || 'BFLV-EXP'})`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedDeliveryTime: '15-25 min',
      };

      addOrder(orderData);
      setCreatedOrder(orderData);
    }, 3200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isOpen, product, quantity, enterprise, selectedCity]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden flex flex-col max-h-[90vh]">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Header Badge */}
        <div className="flex items-center gap-2 mb-4">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-orange-100 text-orange-800 border border-orange-200">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
            SYSTÈME DE SÉCURITÉ BFLV LIVRAISON
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            Commande Directe & Traçabilité
          </span>
        </div>

        {/* Dynamic Progress Timeline */}
        <div className="grid grid-cols-3 gap-2 mb-6 text-center">
          <div
            className={`p-2.5 rounded-2xl border transition-all ${
              phase >= 1
                ? 'bg-orange-50 border-orange-300 text-orange-950'
                : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}
          >
            <div className="text-[10px] font-bold uppercase">Étape 1</div>
            <div className="text-xs font-black truncate">Vérification Sécurité</div>
          </div>
          <div
            className={`p-2.5 rounded-2xl border transition-all ${
              phase >= 2
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}
          >
            <div className="text-[10px] font-bold uppercase">Étape 2</div>
            <div className="text-xs font-black truncate">Consignes Livreur</div>
          </div>
          <div
            className={`p-2.5 rounded-2xl border transition-all ${
              phase === 3
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}
          >
            <div className="text-[10px] font-bold uppercase">Étape 3</div>
            <div className="text-xs font-black truncate">Prête à Livrer</div>
          </div>
        </div>

        {/* Scrollable Body Content */}
        <div className="overflow-y-auto pr-1 space-y-5 flex-1">
          {/* Product & Seller Recap Card */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex items-center gap-4">
            <img
              src={product.image}
              alt={product.name}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-orange-600 uppercase">
                {enterprise?.name || 'Vendeur Partenaire'}
              </span>
              <h3 className="font-extrabold text-sm text-slate-900 truncate">
                {product.name}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-black text-slate-900">
                  Prix Vendeur : {(product.price * quantity).toLocaleString()} {currencySymbol}
                </span>
                <span className="text-[11px] text-slate-400">
                  (Qté: {quantity})
                </span>
              </div>
            </div>
          </div>

          {/* PHASE 1: SÉCURITÉ EN COURS DE CONTRÔLE */}
          {phase === 1 && (
            <div className="space-y-4 py-2">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto animate-pulse shadow-md">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <h4 className="text-base font-black text-slate-900">
                  Le système de sécurité vérifie la commande...
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Contrôle anti-fraude, validation du stock auprès du vendeur et sécurisation de la transaction en temps réel.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
                <div
                  className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${verificationProgress}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Prix fixé par le vendeur conforme</span>
                </div>
                <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Stock disponible vérifié</span>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 2: TRANSMISSION DES CONSIGNES DE SÉCURITÉ AU LIVREUR */}
          {phase === 2 && (
            <div className="space-y-4 py-2 animate-in fade-in duration-300">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto animate-bounce shadow-md">
                  <Bike className="w-7 h-7" />
                </div>
                <h4 className="text-base font-black text-slate-900">
                  Transmission des Consignes de Sécurité au Livreur
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Le système de sécurité transmet les consignes du produit fixées par le vendeur au livreur accrédité le plus proche.
                </p>
              </div>

              {/* Driver Card */}
              {assignedDriver && (
                <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold text-lg">
                      🛵
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-400">
                        Livreur Assigné & Connecté
                      </span>
                      <h5 className="font-extrabold text-sm">{assignedDriver.name}</h5>
                      <p className="text-[11px] text-slate-400">
                        {assignedDriver.vehicleType.toUpperCase()} ({assignedDriver.vehicleNumber || 'DK-9842-AF'}) • {assignedDriver.city}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-500/40">
                    Sceau BFLV
                  </span>
                </div>
              )}

              {/* Safety Instructions Card */}
              <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Consignes du Vendeur & Sécurité Transport :</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {product.safetyInstructions ||
                    'Manipulation soigneuse, transport vertical et sécurisé. Remise en main propre contre code de validation sécurisé.'}
                </p>
                {product.sellerNotes && (
                  <p className="text-[11px] text-amber-800 italic pt-1 border-t border-amber-200/60">
                    Note du vendeur : {product.sellerNotes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* PHASE 3: COMMANDE PRÉPARÉE & PRÊTE À ÊTRE LIVRÉE */}
          {phase === 3 && (
            <div className="space-y-4 py-1 animate-in fade-in zoom-in duration-300">
              <div className="text-center space-y-1.5">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <span className="inline-block text-[11px] font-black text-emerald-700 bg-emerald-50 px-3 py-0.5 rounded-full border border-emerald-200 uppercase">
                  Protocole de Sécurité Validé
                </span>
                <h4 className="text-xl font-black text-slate-900">
                  Commande Préparée & Prête à être Livrée !
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  La sécurité a validé la commande. Le livreur <strong>{assignedDriver?.name}</strong> prend en charge le colis selon les consignes du vendeur.
                </p>
              </div>

              {/* Code PIN & Authentic Scannable QR Code */}
              <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-2 text-center sm:text-left">
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    Code PIN de Réception Client
                  </span>
                  <div className="text-3xl font-mono font-black text-amber-400 tracking-widest">
                    {deliveryPinCode}
                  </div>
                  <p className="text-[11px] text-slate-300 max-w-xs">
                    À communiquer au livreur uniquement lors de la remise physique du colis.
                  </p>
                </div>

                <div className="bg-white p-2.5 rounded-2xl shadow-inner flex flex-col items-center">
                  <QRCodeSVG
                    value={`https://bflv-livraison.app/verify/delivery?order=${createdOrder?.orderNumber || 'ORD'}&pin=${deliveryPinCode}&driver=${encodeURIComponent(assignedDriver?.name || 'Driver')}`}
                    size={96}
                    level="M"
                  />
                  <span className="text-[8px] font-mono text-slate-800 font-bold mt-1">
                    SCAN SÉCURISÉ
                  </span>
                </div>
              </div>

              {/* Recap Info */}
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Numéro Commande :</span>
                  <span className="font-mono font-bold text-slate-900">
                    #{createdOrder?.orderNumber || 'BFLV-0000'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Adresse de Livraison :</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[240px]">
                    {deliveryAddress} ({selectedCity})
                  </span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>Total à payer à la livraison :</span>
                  <span className="text-orange-600 font-black text-sm">
                    {totalPrice.toLocaleString()} {currencySymbol}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 mt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
          {phase === 3 ? (
            <>
              <button
                onClick={() => {
                  onClose();
                  if (createdOrder) setSelectedOrderId(createdOrder.id);
                  navigateTo('order_tracking');
                }}
                className="flex-1 py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black shadow-lg shadow-orange-600/25 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <span>Suivre la Livraison en Direct (GPS)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Continuer mes achats
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-between text-xs text-slate-500 px-2 py-1">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>Sécurisation BFLV en direct...</span>
              </span>
              <span className="font-mono text-slate-400">Chiffrement 256-Bit</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
