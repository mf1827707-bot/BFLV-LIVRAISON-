import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Truck,
  Zap,
  Sliders,
  CheckCircle,
  Clock,
  MapPin,
  ShieldCheck,
  Plus,
  Edit2,
  Trash2,
  Wrench,
  Fuel,
  Users,
  Search,
  Check,
  AlertTriangle,
  RotateCcw,
  Navigation,
  FileText,
  DollarSign,
  Package,
  Layers,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BflvVehicle, BflvVehicleType, BflvVehicleStatus, Order, OrderStatus } from '../../types';

export const BflvFleetDispatchManager: React.FC = () => {
  const {
    bflvVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    assignDriverToVehicle,
    updateVehicleStatus,
    logVehicleMaintenance,
    orders,
    drivers,
    triggerAutoDispatchForOrder,
    manualDispatchOrder,
    advanceOrderStatus,
    selectedCountry,
    showToast,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'dispatch_engine' | 'fleet_management' | 'drivers_roster'>('dispatch_engine');
  const [searchTerm, setSearchTerm] = useState('');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<string>('all');
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState<string>('all');

  // Modal State for adding/editing vehicle
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<BflvVehicle | null>(null);
  const [vehicleForm, setVehicleForm] = useState<Partial<BflvVehicle>>({
    vehicleCode: '',
    type: 'moto',
    model: '',
    licensePlate: '',
    maxWeightKg: 25,
    maxVolumeM3: 0.15,
    status: 'disponible',
    currentFuelPercentage: 90,
    mileageKm: 12000,
    city: 'Dakar',
    district: 'Plateau',
  });

  // Modal State for Maintenance
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [maintenanceVehicleId, setMaintenanceVehicleId] = useState<string | null>(null);
  const [maintenanceNotes, setMaintenanceNotes] = useState('');
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState(
    new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );

  // Manual Dispatch State
  const [selectedOrderForManual, setSelectedOrderForManual] = useState<Order | null>(null);
  const [manualDriverId, setManualDriverId] = useState<string>('');
  const [manualVehicleId, setManualVehicleId] = useState<string>('');

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Stats calculation
  const totalVehicles = bflvVehicles.length;
  const availableVehicles = bflvVehicles.filter((v) => v.status === 'disponible').length;
  const inMissionVehicles = bflvVehicles.filter((v) => v.status === 'en_mission').length;
  const inMaintenanceVehicles = bflvVehicles.filter((v) => v.status === 'maintenance').length;

  const activeOrdersInLogistics = orders.filter(
    (o) => o.status !== 'livree' && o.status !== 'annulee'
  );

  const handleOpenVehicleModal = (veh?: BflvVehicle) => {
    if (veh) {
      setEditingVehicle(veh);
      setVehicleForm(veh);
    } else {
      setEditingVehicle(null);
      const nextNum = totalVehicles + 1;
      setVehicleForm({
        vehicleCode: `BFLV-FLOTTE-${nextNum < 10 ? '0' + nextNum : nextNum}`,
        type: 'moto',
        model: 'Yamaha YBR 125 Pro Cargo',
        licensePlate: `DK-${1000 + nextNum}-AA`,
        maxWeightKg: 25,
        maxVolumeM3: 0.15,
        status: 'disponible',
        currentFuelPercentage: 100,
        mileageKm: 5000,
        city: selectedCountry?.capital || 'Dakar',
        district: 'Centre Logistique BFLV',
      });
    }
    setIsVehicleModalOpen(true);
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleForm.vehicleCode || !vehicleForm.model) {
      showToast('Veuillez renseigner le code et le modèle du véhicule.');
      return;
    }

    if (editingVehicle) {
      updateVehicle({
        ...editingVehicle,
        ...vehicleForm,
      } as BflvVehicle);
    } else {
      addVehicle(vehicleForm as Omit<BflvVehicle, 'id'>);
    }
    setIsVehicleModalOpen(false);
  };

  const handleOpenMaintenance = (vehId: string) => {
    setMaintenanceVehicleId(vehId);
    setMaintenanceNotes('Révision générale des 10 000 km, vidange moteur, contrôle freins et pneumatiques.');
    setIsMaintenanceModalOpen(true);
  };

  const handleSaveMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (maintenanceVehicleId) {
      logVehicleMaintenance(maintenanceVehicleId, maintenanceNotes, nextMaintenanceDate);
      setIsMaintenanceModalOpen(false);
    }
  };

  const handleExecuteManualDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForManual || !manualDriverId) {
      showToast('Veuillez sélectionner un livreur.');
      return;
    }
    manualDispatchOrder(selectedOrderForManual.id, manualDriverId, manualVehicleId || undefined);
    setSelectedOrderForManual(null);
  };

  const filteredVehicles = bflvVehicles.filter((v) => {
    const matchesSearch =
      v.vehicleCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.assignedDriverName && v.assignedDriverName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      v.licensePlate.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = vehicleTypeFilter === 'all' || v.type === vehicleTypeFilter;
    const matchesStatus = vehicleStatusFilter === 'all' || v.status === vehicleStatusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const getVehicleIcon = (type: BflvVehicleType) => {
    switch (type) {
      case 'camion':
        return '🚚';
      case 'camionnette':
        return '🚐';
      case 'voiture':
        return '🚗';
      case 'moto':
      default:
        return '🛵';
    }
  };

  const getStatusBadge = (status: BflvVehicleStatus) => {
    switch (status) {
      case 'disponible':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">● Disponible</span>;
      case 'en_mission':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">⚡ En Mission</span>;
      case 'maintenance':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">🛠️ En Maintenance</span>;
      case 'hors_service':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">✕ Hors Service</span>;
    }
  };

  const getOrderStatusBadge = (status: OrderStatus) => {
    const map: Record<string, { label: string; color: string }> = {
      recue: { label: 'Reçue', color: 'bg-slate-100 text-slate-800' },
      preparee: { label: 'En Préparation', color: 'bg-amber-100 text-amber-800' },
      prete: { label: 'Prête (À dispatcher)', color: 'bg-purple-100 text-purple-800 font-black' },
      attribuee: { label: 'Livreur Attribué', color: 'bg-indigo-100 text-indigo-800' },
      en_route_recuperation: { label: 'En Route Commerce', color: 'bg-blue-100 text-blue-800' },
      arrive_recuperation: { label: 'Arrivé Commerce', color: 'bg-cyan-100 text-cyan-800' },
      recuperee: { label: 'Colis Récupéré', color: 'bg-teal-100 text-teal-800' },
      en_route: { label: 'En Route Client', color: 'bg-sky-100 text-sky-800' },
      proximite: { label: 'À Proximité (<3 min)', color: 'bg-orange-100 text-orange-800 animate-pulse' },
      livree: { label: 'Livrée avec Succès', color: 'bg-emerald-100 text-emerald-800' },
      annulee: { label: 'Annulée', color: 'bg-rose-100 text-rose-800' },
    };
    const s = map[status] || { label: status, color: 'bg-slate-100 text-slate-800' };
    return <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${s.color}`}>{s.label}</span>;
  };

  return (
    <div id="bflv_fleet_dispatch_manager" className="space-y-6">
      {/* Top Banner: BFLV Logistics Fleet & Smart Dispatch Hub */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 rounded-3xl shadow-xl border border-indigo-500/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-black rounded-full uppercase tracking-wider border border-indigo-500/30 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />
                Infrastructure Logistique BFLV
              </div>
              <span className="text-xs text-slate-400 font-medium">B2B & Flotte Pro Intégrée</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Moteur d'Attribution Intelligente & Gestion de Flotte
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              BFLV gère son propre réseau de livreurs professionnels et sa flotte de véhicules (motos, voitures, camionnettes, camions) avec un algorithme d'attribution en temps réel basé sur 10 critères de compatibilité.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn_add_vehicle_to_fleet"
              type="button"
              onClick={() => handleOpenVehicleModal()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-xs shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ajouter un Véhicule BFLV
            </button>
          </div>
        </div>

        {/* Global Logistics KPI Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
          <div className="bg-white/5 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-slate-400 font-medium block text-[11px]">Flotte Totale BFLV</span>
            <div className="text-2xl font-black text-white mt-0.5">{totalVehicles} véhicules</div>
            <span className="text-[10px] text-indigo-300">Motos, Voitures, Vans, Camions</span>
          </div>

          <div className="bg-emerald-500/10 backdrop-blur-xs p-3.5 rounded-2xl border border-emerald-500/20">
            <span className="text-emerald-300 font-medium block text-[11px]">Disponibles Immédiatement</span>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">{availableVehicles} prêts</div>
            <span className="text-[10px] text-emerald-300">Positionnés en zones clés</span>
          </div>

          <div className="bg-blue-500/10 backdrop-blur-xs p-3.5 rounded-2xl border border-blue-500/20">
            <span className="text-blue-300 font-medium block text-[11px]">En Mission Active</span>
            <div className="text-2xl font-black text-blue-400 mt-0.5">{inMissionVehicles} en course</div>
            <span className="text-[10px] text-blue-300">{activeOrdersInLogistics.length} colis en cours</span>
          </div>

          <div className="bg-amber-500/10 backdrop-blur-xs p-3.5 rounded-2xl border border-amber-500/20">
            <span className="text-amber-300 font-medium block text-[11px]">En Révision / Entretien</span>
            <div className="text-2xl font-black text-amber-400 mt-0.5">{inMaintenanceVehicles} en atelier</div>
            <span className="text-[10px] text-amber-300">Normes de sécurité BFLV</span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Selector */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSubTab('dispatch_engine')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'dispatch_engine'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Moteur d'Attribution IA ({activeOrdersInLogistics.length} Actives)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('fleet_management')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'fleet_management'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Gestion du Parc Véhicules ({totalVehicles})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('drivers_roster')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'drivers_roster'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Livreurs Professionnels ({drivers.length})</span>
        </button>
      </div>

      {/* ========================================================
          SUB-TAB 1: LIVE SMART DISPATCH ENGINE
          ======================================================== */}
      {activeSubTab === 'dispatch_engine' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  File d'Attente & Attribution en Temps Réel
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cycle de vie complet : Prête → Attribuée → En route récupération → Arrivé commerce → Récupérée → En route client → À proximité → Livrée
                </p>
              </div>

              <div className="text-xs bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-2xl border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5 font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                Matrice 10 Critères Active (Pondération 100%)
              </div>
            </div>

            {/* Orders Dispatch Queue */}
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  Aucune commande dans le système.
                </div>
              ) : (
                orders.map((order) => {
                  const isAssigned = !!order.driverId;
                  const isDelivered = order.status === 'livree';
                  const isReady = order.status === 'prete' || order.status === 'preparee';

                  return (
                    <div
                      key={order.id}
                      className={`p-4 rounded-2xl border transition ${
                        order.status === 'prete'
                          ? 'border-purple-300 dark:border-purple-700 bg-purple-50/40 dark:bg-purple-950/20 shadow-sm'
                          : isDelivered
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 opacity-75'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Order info & Status */}
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-black text-slate-900 dark:text-white text-sm">
                              #{order.orderNumber}
                            </span>
                            {getOrderStatusBadge(order.status)}
                            <span className="text-xs text-slate-400">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                              <span className="text-[10px] font-bold uppercase text-slate-400">1. Vendeur :</span>
                              <strong className="text-slate-800 dark:text-slate-200">{order.enterpriseName}</strong>
                              <span className="text-slate-400 truncate">({order.enterpriseAddress})</span>
                            </div>

                            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                              <span className="text-[10px] font-bold uppercase text-slate-400">2. Client :</span>
                              <strong className="text-slate-800 dark:text-slate-200">{order.clientName}</strong>
                              <span className="text-slate-400">({order.deliveryAddress.district})</span>
                            </div>
                          </div>

                          {/* Vehicle & Driver Assigned Tag */}
                          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                              <Package className="w-3.5 h-3.5 text-slate-400" />
                              <span>{order.packageWeightKg || 1.8} kg • {order.items.length} article(s)</span>
                            </div>

                            {order.assignedVehicleCode && (
                              <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-200 dark:border-indigo-800">
                                <span>{getVehicleIcon(order.assignedVehicleType || 'moto')}</span>
                                <span>{order.assignedVehicleCode} ({order.assignedVehicleModel || 'Flotte BFLV'})</span>
                              </div>
                            )}

                            {order.driverName && (
                              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                                <Users className="w-3 h-3" />
                                <span>Livreur : {order.driverName} {order.driverPhone ? `(${order.driverPhone})` : ''}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions: Advance Status, Trigger Auto Dispatch, or Manual Override */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {order.status === 'recue' && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStatus(order.id, 'preparee')}
                              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition"
                            >
                              Valider Préparation
                            </button>
                          )}

                          {(order.status === 'preparee' || order.status === 'recue') && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStatus(order.id, 'prete')}
                              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition flex items-center gap-1"
                            >
                              <Zap className="w-3.5 h-3.5 fill-white" />
                              Marquer Prête & Déclencher IA
                            </button>
                          )}

                          {!isDelivered && (
                            <button
                              type="button"
                              onClick={() => triggerAutoDispatchForOrder(order.id)}
                              className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-200 dark:border-indigo-800 transition flex items-center gap-1"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              Calculer Attribution IA
                            </button>
                          )}

                          {!isDelivered && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrderForManual(order);
                                setManualDriverId(order.driverId || drivers[0]?.id || '');
                                setManualVehicleId(order.assignedVehicleId || bflvVehicles[0]?.id || '');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs transition"
                            >
                              Assigner Manuellement
                            </button>
                          )}

                          {order.status !== 'livree' && order.status !== 'annulee' && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStatus(order.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-1"
                            >
                              Étape Suivante <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Status History Timeline (if available) */}
                      {order.statusHistory && order.statusHistory.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] space-y-1">
                          <span className="font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] block">
                            Historique des Événements & Audit BFLV :
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {order.statusHistory.map((h, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md border border-slate-200 dark:border-slate-700"
                                title={h.note}
                              >
                                <strong>{h.status}</strong> • {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({h.actor})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 2: FLEET MANAGEMENT (Motos, Cars, Vans, Trucks)
          ======================================================== */}
      {activeSubTab === 'fleet_management' && (
        <div className="space-y-4">
          {/* Filters and Search Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher code, modèle, immatriculation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={vehicleTypeFilter}
                onChange={(e) => setVehicleTypeFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <option value="all">Tous les types ({totalVehicles})</option>
                <option value="moto">Motos</option>
                <option value="voiture">Voitures</option>
                <option value="camionnette">Camionnettes</option>
                <option value="camion">Camions Poids Lourds</option>
              </select>

              <select
                value={vehicleStatusFilter}
                onChange={(e) => setVehicleStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <option value="all">Tous les statuts</option>
                <option value="disponible">Disponibles ({availableVehicles})</option>
                <option value="en_mission">En Mission ({inMissionVehicles})</option>
                <option value="maintenance">En Maintenance ({inMaintenanceVehicles})</option>
              </select>

              <button
                type="button"
                onClick={() => handleOpenVehicleModal()}
                className="px-3 py-2 bg-indigo-600 text-white rounded-2xl text-xs font-bold hover:bg-indigo-700 transition flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Nouveau
              </button>
            </div>
          </div>

          {/* Vehicle Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:shadow-md transition flex flex-col justify-between"
              >
                {/* Vehicle Header */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        {getVehicleIcon(vehicle.type)}
                      </span>
                      <div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">
                          {vehicle.vehicleCode}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {vehicle.model}
                        </div>
                      </div>
                    </div>

                    <div>{getStatusBadge(vehicle.status)}</div>
                  </div>

                  {/* Technical Specs */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl text-[11px] border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">Immatriculation</span>
                      <strong className="text-slate-800 dark:text-slate-200">{vehicle.licensePlate}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">Charge Max</span>
                      <strong className="text-slate-800 dark:text-slate-200">{vehicle.maxWeightKg} kg ({vehicle.maxVolumeM3} m³)</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">Jauge Carburant</span>
                      <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
                        <Fuel className="w-3 h-3 text-amber-500" />
                        <span>{vehicle.currentFuelPercentage || 85}%</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">Kilométrage</span>
                      <strong className="text-slate-800 dark:text-slate-200">{(vehicle.mileageKm || 0).toLocaleString()} km</strong>
                    </div>
                  </div>

                  {/* Driver Assigned Info */}
                  <div className="text-xs p-2.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50">
                    <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                      Livreur BFLV Assigné :
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {vehicle.assignedDriverName ? (
                        <div className="flex items-center justify-between">
                          <span>{vehicle.assignedDriverName}</span>
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-normal">
                            {vehicle.assignedDriverPhone}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Aucun livreur actuellement assigné</span>
                      )}
                    </div>
                  </div>

                  {/* Maintenance Info */}
                  {vehicle.lastMaintenanceDate && (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between px-1">
                      <span>Dernière révision : {vehicle.lastMaintenanceDate}</span>
                      <span>Prochaine : {vehicle.nextMaintenanceDate}</span>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenMaintenance(vehicle.id)}
                      title="Enregistrer Entretien Technique"
                      className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 transition border border-amber-200 dark:border-amber-800"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenVehicleModal(vehicle)}
                      title="Modifier les caractéristiques"
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Status Toggle Quick Buttons */}
                  <div className="flex items-center gap-1">
                    {vehicle.status !== 'disponible' && (
                      <button
                        type="button"
                        onClick={() => updateVehicleStatus(vehicle.id, 'disponible')}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition"
                      >
                        Rendre Disponible
                      </button>
                    )}
                    {vehicle.status === 'disponible' && (
                      <button
                        type="button"
                        onClick={() => updateVehicleStatus(vehicle.id, 'maintenance')}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] transition"
                      >
                        Mettre en Révision
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteVehicle(vehicle.id)}
                      title="Supprimer du parc"
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 3: DRIVERS ROSTER & ASSIGNMENTS
          ======================================================== */}
      {activeSubTab === 'drivers_roster' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Réseau des Livreurs Professionnels BFLV
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Les livreurs travaillent directement pour BFLV et utilisent les véhicules de la flotte ou leurs équipements certifiés.
              </p>
            </div>
            <span className="text-xs font-black px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
              {drivers.filter((d) => d.isAvailable).length} Disponibles / {drivers.length} Total
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {drivers.map((drv) => {
              const assignedVehicle = bflvVehicles.find(
                (v) => v.assignedDriverId === drv.id || v.id === drv.assignedBflvVehicleId
              );

              return (
                <div
                  key={drv.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-black text-slate-900 dark:text-white text-sm">
                        {drv.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{drv.phone}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                      ⭐ {drv.rating}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Zone d'opération :</span>
                      <strong className="text-slate-800 dark:text-slate-200">{drv.district || drv.city}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Taux de Ponctualité :</span>
                      <strong className="text-emerald-600 font-bold">{drv.punctualityRate || 98}%</strong>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Véhicule Flotte BFLV :</span>
                      <strong className="text-indigo-600 dark:text-indigo-400">
                        {assignedVehicle ? assignedVehicle.vehicleCode : 'Non assigné'}
                      </strong>
                    </div>
                  </div>

                  {/* Assign Vehicle Dropdown */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Changer Véhicule BFLV :
                    </label>
                    <select
                      value={assignedVehicle?.id || ''}
                      onChange={(e) => {
                        const targetVehId = e.target.value;
                        if (targetVehId) {
                          assignDriverToVehicle(targetVehId, drv.id);
                        } else if (assignedVehicle) {
                          assignDriverToVehicle(assignedVehicle.id, null);
                        }
                      }}
                      className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <option value="">-- Aucun véhicule assigné --</option>
                      {bflvVehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.vehicleCode} ({v.type.toUpperCase()} - {v.model})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: ADD / EDIT BFLV VEHICLE
          ======================================================== */}
      <AnimatePresence>
        {isVehicleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-indigo-500/30 space-y-4 my-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-black text-slate-900 dark:text-white text-base">
                    {editingVehicle ? 'Modifier le Véhicule BFLV' : 'Ajouter un Véhicule à la Flotte'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVehicleModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveVehicle} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Code Véhicule BFLV *
                    </label>
                    <input
                      type="text"
                      required
                      value={vehicleForm.vehicleCode}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleCode: e.target.value })}
                      placeholder="Ex: BFLV-FLOTTE-MOTO-05"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Catégorie de Véhicule *
                    </label>
                    <select
                      value={vehicleForm.type}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, type: e.target.value as BflvVehicleType })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    >
                      <option value="moto">🛵 Moto (Colis standard ≤ 25 kg)</option>
                      <option value="voiture">🚗 Voiture / Berline Cargo (≤ 150 kg)</option>
                      <option value="camionnette">🚐 Camionnette / Fourgonnette (≤ 800 kg)</option>
                      <option value="camion">🚚 Camion Poids Lourd B2B (≤ 3 500 kg)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Marque & Modèle *
                    </label>
                    <input
                      type="text"
                      required
                      value={vehicleForm.model}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                      placeholder="Ex: Peugeot Partner Maxi Cargo"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Plaque d'Immatriculation *
                    </label>
                    <input
                      type="text"
                      required
                      value={vehicleForm.licensePlate}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                      placeholder="Ex: DK-4589-BZ"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Charge Max (kg)
                    </label>
                    <input
                      type="number"
                      value={vehicleForm.maxWeightKg}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, maxWeightKg: Number(e.target.value) })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Volume Max (m³)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={vehicleForm.maxVolumeM3}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, maxVolumeM3: Number(e.target.value) })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Carburant (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={vehicleForm.currentFuelPercentage}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, currentFuelPercentage: Number(e.target.value) })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="pt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsVehicleModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-md"
                  >
                    Enregistrer le Véhicule
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================
          MODAL: LOG VEHICLE MAINTENANCE
          ======================================================== */}
      <AnimatePresence>
        {isMaintenanceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-500/30 space-y-4"
            >
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <Wrench className="w-5 h-5 text-amber-500" />
                <h3 className="font-black text-slate-900 dark:text-white text-base">
                  Enregistrer l'Entretien Technique
                </h3>
              </div>

              <form onSubmit={handleSaveMaintenance} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Interventions effectuées & Notes de révision :
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={maintenanceNotes}
                    onChange={(e) => setMaintenanceNotes(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                    placeholder="Vidange, changement plaquettes, contrôle suspension..."
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Date de la prochaine révision planifiée :
                  </label>
                  <input
                    type="date"
                    required
                    value={nextMaintenanceDate}
                    onChange={(e) => setNextMaintenanceDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMaintenanceModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition shadow-md"
                  >
                    Valider & Libérer Véhicule
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================
          MODAL: MANUAL DISPATCH OVERRIDE
          ======================================================== */}
      <AnimatePresence>
        {selectedOrderForManual && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-indigo-500/30 space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-black text-slate-900 dark:text-white text-base">
                    Attribution Manuelle #{selectedOrderForManual.orderNumber}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderForManual(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleExecuteManualDispatch} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sélectionner le Livreur BFLV :
                  </label>
                  <select
                    value={manualDriverId}
                    onChange={(e) => setManualDriverId(e.target.value)}
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="">-- Choisir un livreur pro --</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} (⭐ {d.rating} | {d.district || d.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Véhicule de la Flotte BFLV à affecter :
                  </label>
                  <select
                    value={manualVehicleId}
                    onChange={(e) => setManualVehicleId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="">-- Utiliser le véhicule habituel du livreur --</option>
                    {bflvVehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.vehicleCode} ({v.type.toUpperCase()} - {v.model})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300">
                  ⚠️ Cette attribution manuelle court-circuite temporairement l'algorithme IA et notifie directement le livreur choisi.
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrderForManual(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-md"
                  >
                    Assigner Immédiatement
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BflvFleetDispatchManager;
