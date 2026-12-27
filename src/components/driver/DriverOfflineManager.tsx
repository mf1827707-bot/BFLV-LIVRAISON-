import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  WifiOff,
  Wifi,
  CloudUpload,
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileSignature,
  Camera,
  MapPin,
  Clock,
  ShieldCheck,
  Zap,
  Radio,
} from 'lucide-react';

export interface OfflineProofItem {
  id: string;
  orderNumber: string;
  recipientName: string;
  phone: string;
  timestamp: string;
  photoUrl: string;
  signaturePresent: boolean;
  pin: string;
  gpsCoords: string;
  status: 'pending_sync' | 'synced';
}

const OFFLINE_STORAGE_KEY = 'bflv_offline_delivery_queue';

export const DriverOfflineManager: React.FC = () => {
  const { showToast } = useApp();
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<OfflineProofItem[]>(() => {
    try {
      const saved = localStorage.getItem(OFFLINE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Default cached mock proof in queue if empty for realistic demonstration
    return [
      {
        id: 'proof-offline-1',
        orderNumber: 'BFLV-7842',
        recipientName: 'Moussa Diouf (Zone Sous-Sol)',
        phone: '+221 77 412 90 88',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toLocaleTimeString('fr-FR'),
        photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
        signaturePresent: true,
        pin: '7842',
        gpsCoords: '14.6928° N, 17.4467° W (Enregistré localement)',
        status: 'pending_sync',
      },
    ];
  });

  // Listen to browser network changes
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('📶 Réseau rétabli ! Synchronisation automatique des livraisons en cours...');
      autoSyncPending();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('⚠️ Connexion perdue. Passage automatique en Mode Hors-Ligne (Offline-First).');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save to localStorage whenever queue changes
  useEffect(() => {
    try {
      localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(offlineQueue));
    } catch (e) {
      console.error(e);
    }
  }, [offlineQueue]);

  const effectiveOnline = isOnline && !isSimulatedOffline;
  const pendingCount = offlineQueue.filter((q) => q.status === 'pending_sync').length;

  const autoSyncPending = () => {
    if (pendingCount === 0) return;
    setIsSyncing(true);
    setTimeout(() => {
      setOfflineQueue((prev) =>
        prev.map((item) => ({ ...item, status: 'synced' as const }))
      );
      setIsSyncing(false);
      showToast(`✅ ${pendingCount} preuve(s) de livraison synchronisée(s) avec succès sur les serveurs BFLV !`);
    }, 1800);
  };

  const handleToggleSimulation = () => {
    const nextState = !isSimulatedOffline;
    setIsSimulatedOffline(nextState);
    if (nextState) {
      showToast('📶 Mode "Zone Blanche / Hors-Ligne" activé. Vos signatures et photos sont sécurisées sur votre téléphone.');
    } else {
      showToast('📶 Connexion 4G rétablie ! Lancement du transfert vers le serveur.');
      autoSyncPending();
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {/* Banner */}
      <div
        className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-white transition-colors ${
          effectiveOnline
            ? 'bg-gradient-to-r from-slate-900 to-indigo-950'
            : 'bg-gradient-to-r from-amber-700 via-orange-800 to-amber-900'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center font-black ${
              effectiveOnline
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30'
                : 'bg-white/20 text-white border border-white/30 animate-pulse'
            }`}
          >
            {effectiveOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                  effectiveOnline
                    ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/30'
                    : 'bg-white/20 text-amber-200 border border-white/30'
                }`}
              >
                {effectiveOnline ? 'Connexion Active (4G/5G)' : 'Mode Hors-Ligne Actif (Zone Blanche)'}
              </span>
              {pendingCount > 0 && (
                <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full animate-bounce">
                  {pendingCount} en attente de sync
                </span>
              )}
            </div>
            <h4 className="text-xs sm:text-sm font-black text-white mt-0.5">
              Système BFLV Offline-First & Synchronisation Garantie
            </h4>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSimulation}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              isSimulatedOffline
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{isSimulatedOffline ? 'Simuler Rétablissement Réseau' : 'Tester Mode Zone Blanche'}</span>
          </button>

          {pendingCount > 0 && effectiveOnline && (
            <button
              type="button"
              onClick={autoSyncPending}
              disabled={isSyncing}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Envoi en cours...' : 'Synchroniser maintenant'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Offline Queue Details */}
      <div className="p-4 bg-slate-50/70">
        <div className="flex items-center justify-between mb-3 text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-indigo-600" />
            <span>File locale sécurisée sur le téléphone ({offlineQueue.length} enregistrements)</span>
          </span>
          <span className="text-[11px] text-slate-500">
            Zéro perte de données en sous-sol ou zone rurale
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {offlineQueue.map((item) => {
            const isPending = item.status === 'pending_sync';
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isPending
                    ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
                    : 'bg-white border-slate-200 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-slate-900">
                        #{item.orderNumber}
                      </span>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          isPending
                            ? 'bg-amber-200 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {isPending ? '⏳ Enregistré localement' : '✅ Transmis au Cloud'}
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-800 mt-1">{item.recipientName}</h5>
                    <p className="text-[11px] text-slate-500 font-medium">{item.phone}</p>
                  </div>

                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.timestamp}
                  </span>
                </div>

                <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <Camera className="w-3 h-3" /> Photo OK
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <FileSignature className="w-3 h-3" /> Signature OK
                    </span>
                    <span>•</span>
                    <span className="font-mono font-bold text-slate-700">PIN: {item.pin}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
