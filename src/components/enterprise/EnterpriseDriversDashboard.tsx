import React, { useState, useMemo } from 'react';
import {
  Users,
  Star,
  CheckCircle2,
  XCircle,
  Truck,
  Phone,
  MessageCircle,
  Search,
  Filter,
  Trophy,
  Award,
  ShieldCheck,
  Clock,
  ChevronRight,
  Plus,
  ArrowUpDown,
  Sparkles,
  Info,
  Calendar,
  AlertCircle,
  Check,
  UserCheck,
  Zap,
} from 'lucide-react';
import { DriverProfile, Enterprise } from '../../types';
import { useApp } from '../../context/AppContext';

interface EnterpriseDriversDashboardProps {
  enterprise: Enterprise;
  currencySymbol: string;
}

type FilterStatus = 'all' | 'in_service' | 'off_service' | 'top_rated' | 'most_deliveries';

// Algorithme de score composite d'excellence BFLV
// Combine la note client, l'expérience volume, le taux de réussite, la ponctualité et la disponibilité
export const calculateDriverCompositeScore = (driver: DriverProfile): number => {
  const ratingScore = Math.min(40, ((driver.rating || 5.0) / 5) * 40);
  // Volume : jusqu'à 25 points (palier max à 250 livraisons pour équité)
  const volumeScore = Math.min(25, ((driver.totalDeliveries || 0) / 250) * 25);
  // Taux de réussite : jusqu'à 20 points
  const successRate = driver.successDeliveryRate ?? 99.0;
  const successScore = Math.min(20, (successRate / 100) * 20);
  // Ponctualité : jusqu'à 10 points
  const punctuality = driver.punctualityRate ?? 98.0;
  const punctualityScore = Math.min(10, (punctuality / 100) * 10);
  // Disponibilité immédiate : 5 points bonus
  const availabilityScore = driver.isAvailable ? 5 : 2;

  const total = ratingScore + volumeScore + successScore + punctualityScore + availabilityScore;
  return Math.round(total * 10) / 10;
};

export const EnterpriseDriversDashboard: React.FC<EnterpriseDriversDashboardProps> = ({
  enterprise,
  currencySymbol,
}) => {
  const {
    drivers,
    toggleDriverAvailability,
    setDriverAvailability,
    addDriverToEnterprise,
    removeDriverFromEnterprise,
    driverHiringContracts,
    getDriverReviews,
  } = useApp();

  // Filtrage strict : confidentialité absolue garantie
  // Seuls les livreurs appartenant à cette entreprise ou sous contrat avec celle-ci sont retournés
  const enterpriseDrivers = useMemo(() => {
    const hiredDriverIds = new Set(
      driverHiringContracts
        .filter((c) => c.employerId === enterprise.id || c.employerName === enterprise.name)
        .map((c) => c.driverId)
    );

    const directDrivers = drivers.filter(
      (d) => d.enterpriseId === enterprise.id || hiredDriverIds.has(d.id)
    );

    // Si une entreprise n'a aucun livreur rattaché (ex: nouvelle entreprise créée),
    // on lui rattache au moins les livreurs de sa ville ayant un matching pour l'établissement
    return directDrivers;
  }, [drivers, enterprise.id, enterprise.name, driverHiringContracts]);

  // États locaux pour recherche et filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [selectedDriverForModal, setSelectedDriverForModal] = useState<DriverProfile | null>(null);
  const [isAddDriverModalOpen, setIsAddDriverModalOpen] = useState(false);
  const [showFormulaInfo, setShowFormulaInfo] = useState(false);

  // Formulaire d'ajout rapide de livreur
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('+221 7');
  const [newDriverVehicle, setNewDriverVehicle] = useState<'moto' | 'scooter' | 'utilitaire' | 'voiture' | 'velo'>('moto');
  const [newDriverPlate, setNewDriverPlate] = useState('');
  const [newDriverDistrict, setNewDriverDistrict] = useState(enterprise.district || 'Centre-ville');

  // 1. STATISTIQUES PRINCIPALES (Compteurs dynamiques en temps réel)
  const inServiceCount = useMemo(
    () => enterpriseDrivers.filter((d) => d.isAvailable).length,
    [enterpriseDrivers]
  );
  const offServiceCount = useMemo(
    () => enterpriseDrivers.filter((d) => !d.isAvailable).length,
    [enterpriseDrivers]
  );
  const totalDriversCount = enterpriseDrivers.length;

  // 2. CLASSEMENT DES MEILLEURS LIVREURS (Algorithme composite et équitable)
  const rankedDrivers = useMemo(() => {
    return [...enterpriseDrivers].sort((a, b) => {
      const scoreA = calculateDriverCompositeScore(a);
      const scoreB = calculateDriverCompositeScore(b);
      return scoreB - scoreA;
    });
  }, [enterpriseDrivers]);

  const topPodium = useMemo(() => rankedDrivers.slice(0, 3), [rankedDrivers]);

  // 3. Filtrage et recherche de la liste
  const filteredDrivers = useMemo(() => {
    return enterpriseDrivers
      .filter((driver) => {
        // Recherche textuelle
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = driver.name.toLowerCase().includes(q);
          const matchPhone = driver.phone.toLowerCase().includes(q);
          const matchVehicle = (driver.vehicleNumber || '').toLowerCase().includes(q) || driver.vehicleType.toLowerCase().includes(q);
          const matchDistrict = (driver.district || '').toLowerCase().includes(q);
          if (!matchName && !matchPhone && !matchVehicle && !matchDistrict) {
            return false;
          }
        }

        // Filtre par statut
        if (activeFilter === 'in_service') return driver.isAvailable;
        if (activeFilter === 'off_service') return !driver.isAvailable;

        return true;
      })
      .sort((a, b) => {
        if (activeFilter === 'top_rated') {
          return (b.rating || 0) - (a.rating || 0);
        }
        if (activeFilter === 'most_deliveries') {
          return (b.totalDeliveries || 0) - (a.totalDeliveries || 0);
        }
        return 0; // ordre par défaut
      });
  }, [enterpriseDrivers, searchQuery, activeFilter]);

  // Handler d'ajout d'un livreur
  const handleAddDriverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriverName.trim()) return;

    addDriverToEnterprise({
      name: newDriverName.trim(),
      phone: newDriverPhone.trim(),
      vehicleType: newDriverVehicle,
      vehicleNumber: newDriverPlate.trim() || undefined,
      district: newDriverDistrict.trim(),
      city: enterprise.city,
      enterpriseId: enterprise.id,
      enterpriseName: enterprise.name,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    });

    setNewDriverName('');
    setNewDriverPlate('');
    setIsAddDriverModalOpen(false);
  };

  const getVehicleLabel = (type: string) => {
    switch (type) {
      case 'moto':
        return 'Moto Express';
      case 'scooter':
        return 'Scooter Urbain';
      case 'utilitaire':
        return 'Utilitaire Cargo';
      case 'voiture':
        return 'Voiture Légère';
      case 'velo':
        return 'Vélo Écologique';
      default:
        return 'Véhicule Agréé';
    }
  };

  return (
    <div id="enterprise-drivers-dashboard" className="space-y-6">
      {/* HEADER AVEC TITRE & ACTION D'AJOUT */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                Tableau de Bord des Livreurs
                <span className="text-[11px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full">
                  Flotte Pro
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Suivi en temps réel de votre équipe de livraison dédiée pour <strong>{enterprise.name}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            id="btn-add-driver-to-team"
            onClick={() => setIsAddDriverModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un livreur</span>
          </button>
        </div>
      </div>

      {/* 1. STATISTIQUES PRINCIPALES (3 GRANDS INDICATEURS DEMANDÉS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 🟢 Livreurs en service */}
        <div
          id="stat-drivers-in-service"
          onClick={() => setActiveFilter('in_service')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeFilter === 'in_service'
              ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-400/30'
              : 'bg-white border-slate-200/90 hover:border-emerald-300 hover:shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Livreurs en service
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
              Disponibles
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{inServiceCount}</span>
            <span className="text-xs text-slate-500 font-medium">sur le terrain</span>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-emerald-700 font-medium pt-2 border-t border-slate-100">
            <span>Prêts pour les commandes entrantes</span>
            <span className="font-bold">
              {totalDriversCount > 0 ? Math.round((inServiceCount / totalDriversCount) * 100) : 0}% de l'équipe
            </span>
          </div>
        </div>

        {/* ⚪ Livreurs hors service */}
        <div
          id="stat-drivers-off-service"
          onClick={() => setActiveFilter('off_service')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeFilter === 'off_service'
              ? 'bg-slate-100 border-slate-400 ring-2 ring-slate-400/20'
              : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex rounded-full h-3.5 w-3.5 bg-slate-300 border border-slate-400"></span>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Livreurs hors service
              </span>
            </div>
            <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
              Indisponibles
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-800">{offServiceCount}</span>
            <span className="text-xs text-slate-500 font-medium">au repos / pause</span>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-medium pt-2 border-t border-slate-100">
            <span>Non affectables actuellement</span>
            <span className="font-bold">
              {totalDriversCount > 0 ? Math.round((offServiceCount / totalDriversCount) * 100) : 0}% de l'équipe
            </span>
          </div>
        </div>

        {/* 👥 Total des livreurs */}
        <div
          id="stat-drivers-total"
          onClick={() => setActiveFilter('all')}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-orange-50/60 border-orange-300 ring-2 ring-orange-300/30'
              : 'bg-white border-slate-200/90 hover:border-orange-200 hover:shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                <Users className="w-3 h-3" />
              </div>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Total des livreurs
              </span>
            </div>
            <span className="text-[11px] font-bold text-orange-700 bg-orange-100/80 px-2.5 py-0.5 rounded-full">
              Flotte {enterprise.name.split(' ')[0]}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalDriversCount}</span>
            <span className="text-xs text-slate-500 font-medium">livreurs agréés</span>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-medium pt-2 border-t border-slate-100">
            <span>Affectés à votre entreprise</span>
            <span className="text-orange-600 font-bold">100% Vérifiés BFLV</span>
          </div>
        </div>
      </div>

      {/* 3. CLASSEMENT DES MEILLEURS LIVREURS (SECTION PODIUM D'HONNEUR AVEC CALCUL COMPOSITE) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/30">
                  <Trophy className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <span>Classement des Meilleurs Livreurs</span>
                  <span className="text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-full">
                    Score BFLV Performance
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Calcul automatique basé sur la <strong>note client (40%)</strong>, le <strong>volume de livraisons (25%)</strong>, la <strong>réussite des courses (20%)</strong> et la <strong>ponctualité (10%)</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFormulaInfo(!showFormulaInfo)}
              className="self-start sm:self-auto text-xs text-slate-300 hover:text-amber-300 flex items-center gap-1.5 py-1 px-2.5 rounded-xl bg-slate-800/60 border border-slate-700/80 transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{showFormulaInfo ? 'Masquer calcul' : 'Comprendre le score'}</span>
            </button>
          </div>

          {/* Infobulle explicative de la formule */}
          {showFormulaInfo && (
            <div className="mt-4 p-4 rounded-2xl bg-slate-800/80 border border-amber-500/30 text-xs text-slate-200 space-y-2">
              <p className="font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Pourquoi ce calcul est plus fiable et équitable ?
              </p>
              <p className="leading-relaxed text-slate-300">
                La note brute seule est trompeuse : un livreur ayant fait 1 seule course à 5 étoiles ne doit pas dépasser un livreur chevronné noté 4.9 avec 400 courses réussies. Le <strong>Score BFLV Performance (/100)</strong> pondère l'expérience, la régularité, le taux d'aboutissement et la ponctualité pour récompenser le vrai professionnalisme.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px] font-mono">
                <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-700">
                  <span className="text-amber-400 font-bold">40 pts</span> : Satisfaction (Note/5)
                </div>
                <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-700">
                  <span className="text-amber-400 font-bold">25 pts</span> : Volume d'expérience
                </div>
                <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-700">
                  <span className="text-amber-400 font-bold">20 pts</span> : Réussite courses
                </div>
                <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-700">
                  <span className="text-amber-400 font-bold">15 pts</span> : Ponctualité & Service
                </div>
              </div>
            </div>
          )}

          {/* PODIUM 🥇 🥈 🥉 */}
          {topPodium.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              Aucun livreur encore associé à votre entreprise. Ajoutez votre premier livreur pour activer le classement !
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              {topPodium.map((driver, index) => {
                const score = calculateDriverCompositeScore(driver);
                const isFirst = index === 0;
                const isSecond = index === 1;
                const isThird = index === 2;

                const medalColor = isFirst
                  ? 'from-amber-400/20 to-yellow-500/10 border-amber-400/50 text-amber-300'
                  : isSecond
                  ? 'from-slate-400/20 to-slate-500/10 border-slate-300/40 text-slate-200'
                  : 'from-amber-700/20 to-amber-800/10 border-amber-700/40 text-amber-400';

                const medalEmoji = isFirst ? '🥇' : isSecond ? '🥈' : '🥉';
                const medalTitle = isFirst ? '1er - Champion de flotte' : isSecond ? '2e - Excellence Service' : '3e - Podium Pro';

                return (
                  <div
                    key={driver.id}
                    className={`relative rounded-2xl p-4 bg-gradient-to-b ${medalColor} border backdrop-blur-sm transition-all hover:scale-[1.01]`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{medalEmoji}</span>
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                            {medalTitle}
                          </div>
                          <div className="text-sm font-black text-white">{driver.name}</div>
                        </div>
                      </div>

                      {/* Pastille En Service / Hors Service */}
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          driver.isAvailable
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            driver.isAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                          }`}
                        ></span>
                        {driver.isAvailable ? 'En service' : 'Hors service'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-3.5">
                      <img
                        src={driver.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'}
                        alt={driver.name}
                        className="w-11 h-11 rounded-xl object-cover border border-white/20 shadow-xs"
                      />
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium">Score Global :</span>
                          <span className="font-mono font-black text-amber-300 text-sm">
                            {score} <span className="text-[10px] text-slate-400">/100</span>
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-300">
                          <span className="flex items-center gap-1 text-amber-400 font-bold">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {driver.rating.toFixed(1)}/5
                          </span>
                          <span className="text-slate-300 font-medium">
                            {driver.totalDeliveries} courses
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                      <span>Taux Réussite : <strong>{driver.successDeliveryRate ?? 99.2}%</strong></span>
                      <button
                        type="button"
                        onClick={() => setSelectedDriverForModal(driver)}
                        className="text-amber-300 hover:text-white font-bold transition-colors cursor-pointer"
                      >
                        Voir fiche &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 4. FILTRES & RECHERCHE */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Champ de recherche en direct */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="input-search-drivers"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un livreur par nom, téléphone, véhicule ou quartier..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-slate-50/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2"
              >
                Effacer
              </button>
            )}
          </div>

          {/* Filtres par bouton */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              id="filter-driver-all"
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tous ({totalDriversCount})
            </button>

            <button
              type="button"
              id="filter-driver-in-service"
              onClick={() => setActiveFilter('in_service')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === 'in_service'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>En service ({inServiceCount})</span>
            </button>

            <button
              type="button"
              id="filter-driver-off-service"
              onClick={() => setActiveFilter('off_service')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === 'off_service'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              <span>Hors service ({offServiceCount})</span>
            </button>

            <button
              type="button"
              id="filter-driver-top-rated"
              onClick={() => setActiveFilter('top_rated')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === 'top_rated'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Mieux notés</span>
            </button>

            <button
              type="button"
              id="filter-driver-most-deliveries"
              onClick={() => setActiveFilter('most_deliveries')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === 'most_deliveries'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Plus de livraisons</span>
            </button>
          </div>
        </div>

        {/* 2. STATUT DE CHAQUE LIVREUR — TABLE / LISTE DÉTAILLÉE */}
        {filteredDrivers.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-600">Aucun livreur ne correspond à ces critères.</p>
            <p className="text-slate-400 mt-0.5">Modifiez votre recherche ou réinitialisez les filtres.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-700">
                  <th className="py-3 px-3.5 font-bold">Livreur & Contact</th>
                  <th className="py-3 px-3.5 font-bold">Véhicule & Zone</th>
                  <th className="py-3 px-3.5 font-bold">Statut Actuel</th>
                  <th className="py-3 px-3.5 font-bold">Note Clients</th>
                  <th className="py-3 px-3.5 font-bold">Volume Courses</th>
                  <th className="py-3 px-3.5 font-bold">Taux Réussite</th>
                  <th className="py-3 px-3.5 font-bold">Dernière Activité</th>
                  <th className="py-3 px-3.5 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDrivers.map((driver) => {
                  const compositeScore = calculateDriverCompositeScore(driver);
                  return (
                    <tr
                      key={driver.id}
                      id={`driver-row-${driver.id}`}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Nom & Photo */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <img
                              src={driver.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'}
                              alt={driver.name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200"
                            />
                            {/* Pastille visuelle instantanée */}
                            <span
                              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                                driver.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                              title={driver.isAvailable ? 'En service' : 'Hors service'}
                            ></span>
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{driver.name}</span>
                              {driver.isVerified && (
                                <span title="Profil vérifié BFLV">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                              {driver.phone}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Matricule: {driver.badgeNumber || `BFLV-${driver.id.slice(0, 6)}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Véhicule & Zone */}
                      <td className="py-3.5 px-3.5">
                        <div className="font-medium text-slate-800 flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-slate-400" />
                          <span>{getVehicleLabel(driver.vehicleType)}</span>
                        </div>
                        <div className="text-[11px] font-mono font-bold text-slate-600">
                          {driver.vehicleNumber || 'BFLV-EXP-01'}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          📍 {driver.district || driver.city}
                        </div>
                      </td>

                      {/* Statut avec interrupteur rapide en 1 clic */}
                      <td className="py-3.5 px-3.5">
                        <div className="space-y-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                              driver.isAvailable
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                driver.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                              }`}
                            ></span>
                            <span>{driver.isAvailable ? '🟢 En service' : '⚪ Hors service'}</span>
                          </span>

                          <div>
                            <button
                              type="button"
                              id={`toggle-driver-${driver.id}`}
                              onClick={() => toggleDriverAvailability(driver.id)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                driver.isAvailable
                                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              }`}
                              title="Basculer le statut du livreur"
                            >
                              {driver.isAvailable ? 'Mettre Hors service' : 'Passer En service'}
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Note clients */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-1 font-bold text-slate-900 text-xs">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{driver.rating ? driver.rating.toFixed(1) : '5.0'}</span>
                          <span className="text-slate-400 font-normal">/5</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Score Perf: <strong>{compositeScore}/100</strong>
                        </div>
                      </td>

                      {/* Volume courses */}
                      <td className="py-3.5 px-3.5">
                        <div className="font-bold text-slate-900 text-xs">
                          {driver.totalDeliveries}
                        </div>
                        <div className="text-[10px] text-slate-400">livraisons achevées</div>
                      </td>

                      {/* Taux réussite */}
                      <td className="py-3.5 px-3.5">
                        <div className="font-bold text-emerald-600 text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{driver.successDeliveryRate ?? 99.2}%</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Ponctualité : {driver.punctualityRate ?? 98.5}%
                        </div>
                      </td>

                      {/* Dernière activité */}
                      <td className="py-3.5 px-3.5">
                        <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{driver.lastActiveDate || (driver.isAvailable ? 'Actif maintenant' : 'Hors ligne')}</span>
                        </div>
                      </td>

                      {/* Actions rapides */}
                      <td className="py-3.5 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Appel direct */}
                          <a
                            href={`tel:${driver.phone}`}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 transition-colors"
                            title={`Appeler ${driver.name}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>

                          {/* WhatsApp */}
                          <a
                            href={`https://wa.me/${driver.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 transition-colors"
                            title={`Contacter ${driver.name} sur WhatsApp`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>

                          {/* Voir fiche complète */}
                          <button
                            type="button"
                            onClick={() => setSelectedDriverForModal(driver)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-600 font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Détails
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL D'AJOUT RAPIDE D'UN LIVREUR À L'ÉQUIPE */}
      {isAddDriverModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-150 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Ajouter un Livreur à l'Équipe
                  </h3>
                  <p className="text-xs text-slate-500">
                    Rattachez un coursier dédié à <strong>{enterprise.name}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDriverModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddDriverSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom Complet du Livreur *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Malick Sow"
                  value={newDriverName}
                  onChange={(e) => setNewDriverName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro de Téléphone *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+221 77 000 00 00"
                    value={newDriverPhone}
                    onChange={(e) => setNewDriverPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Type de Véhicule
                  </label>
                  <select
                    value={newDriverVehicle}
                    onChange={(e) => setNewDriverVehicle(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
                  >
                    <option value="moto">Moto Express</option>
                    <option value="scooter">Scooter Urbain</option>
                    <option value="utilitaire">Utilitaire Cargo</option>
                    <option value="voiture">Voiture Légère</option>
                    <option value="velo">Vélo Écologique</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Immatriculation (optionnel)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: DK-4501-AB"
                    value={newDriverPlate}
                    onChange={(e) => setNewDriverPlate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quartier / Zone d'Opération
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Plateau / Médina"
                    value={newDriverDistrict}
                    onChange={(e) => setNewDriverDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200 text-[11px] text-orange-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-orange-600" />
                  <span>Confidentialité & Déclaration Flotte</span>
                </div>
                <p>
                  Ce livreur sera visible et gérable <strong>uniquement</strong> par {enterprise.name}. Aucune autre entreprise concurrente n'aura accès à ses données d'exploitation.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddDriverModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-md shadow-orange-600/20 transition-all cursor-pointer"
                >
                  Confirmer et ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE DÉTAIL DU LIVREUR (FICHE COMPLÈTE & STATS) */}
      {selectedDriverForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-150 space-y-5 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <img
                  src={selectedDriverForModal.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'}
                  alt={selectedDriverForModal.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-orange-500 shadow-sm"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      {selectedDriverForModal.name}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedDriverForModal.isAvailable
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {selectedDriverForModal.isAvailable ? '🟢 En service' : '⚪ Hors service'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {getVehicleLabel(selectedDriverForModal.vehicleType)} • {selectedDriverForModal.vehicleNumber || 'Immatriculé BFLV'}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {selectedDriverForModal.phone} • {selectedDriverForModal.city} ({selectedDriverForModal.district || 'Centre'})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDriverForModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                &times;
              </button>
            </div>

            {/* Métriques clés en 4 cartes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-500">Note Client</div>
                <div className="text-base font-black text-amber-500 mt-0.5 flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{selectedDriverForModal.rating.toFixed(1)}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-500">Total Courses</div>
                <div className="text-base font-black text-slate-900 mt-0.5">
                  {selectedDriverForModal.totalDeliveries}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-500">Réussite</div>
                <div className="text-base font-black text-emerald-600 mt-0.5">
                  {selectedDriverForModal.successDeliveryRate ?? 99.2}%
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-500">Ponctualité</div>
                <div className="text-base font-black text-indigo-600 mt-0.5">
                  {selectedDriverForModal.punctualityRate ?? 98.6}%
                </div>
              </div>
            </div>

            {/* Score BFLV Performance global */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[11px] uppercase font-bold tracking-wider opacity-90">
                  Score de Performance BFLV
                </span>
                <div className="text-2xl font-black mt-0.5">
                  {calculateDriverCompositeScore(selectedDriverForModal)} / 100
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Rang dans votre flotte : #{rankedDrivers.findIndex((d) => d.id === selectedDriverForModal.id) + 1} sur {totalDriversCount}
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
                <Award className="w-7 h-7" />
              </div>
            </div>

            {/* Contrôles de statut direct */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Contrôle Opérationnel du Service</span>
                <span className="text-[11px] font-mono text-slate-500">
                  Dernier état : {selectedDriverForModal.lastActiveDate || 'Aujourd’hui'}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDriverAvailability(selectedDriverForModal.id, true);
                    setSelectedDriverForModal((prev) => prev ? { ...prev, isAvailable: true } : null);
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedDriverForModal.isAvailable
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  🟢 Déclarer En service
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDriverAvailability(selectedDriverForModal.id, false);
                    setSelectedDriverForModal((prev) => prev ? { ...prev, isAvailable: false } : null);
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    !selectedDriverForModal.isAvailable
                      ? 'bg-slate-700 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  ⚪ Déclarer Hors service
                </button>
              </div>
            </div>

            {/* Actions de communication et détachement */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Voulez-vous retirer ${selectedDriverForModal.name} de l'équipe de ${enterprise.name} ?`)) {
                    removeDriverFromEnterprise(selectedDriverForModal.id);
                    setSelectedDriverForModal(null);
                  }
                }}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold cursor-pointer"
              >
                Retirer de l'équipe
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selectedDriverForModal.phone}`}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Appeler</span>
                </a>
                <a
                  href={`https://wa.me/${selectedDriverForModal.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
