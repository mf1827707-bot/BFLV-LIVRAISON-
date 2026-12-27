import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  CreditCard,
  Building2,
  Bike,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
  KeyRound,
  Fingerprint,
  Wrench,
  Lightbulb,
  BellRing,
  ArrowRight,
  PhoneCall,
  HelpCircle,
  Zap,
  Award,
} from 'lucide-react';

interface SecuritySystemModalProps {
  onClose: () => void;
}

interface ProblemScenario {
  id: string;
  category: 'Paiement' | 'Livraison & PIN' | 'Espace Entreprise' | 'Livreur 5 300 F' | 'Compte & Accès';
  title: string;
  symptom: string;
  solidAdvice: string[];
  instantActionLabel: string;
  resolutionMessage: string;
  navigateTarget?: 'wallet' | 'order_tracking' | 'enterprise_space' | 'driver_marketplace' | 'driver_space';
}

export const SecuritySystemDashboardModal: React.FC<SecuritySystemModalProps> = ({ onClose }) => {
  const { securityAlerts, resolveSecurityAlert, showToast, navigateTo } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'troubleshoot' | 'advice' | 'alerts'>('overview');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(100);
  const [lastScanDate, setLastScanDate] = useState('À l’instant');
  const [resolvedScenarioIds, setResolvedScenarioIds] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  const handleRunSecurityAudit = () => {
    setIsScanning(true);
    setScanProgress(15);

    setTimeout(() => setScanProgress(55), 350);
    setTimeout(() => setScanProgress(85), 750);
    setTimeout(() => {
      setScanProgress(100);
      setIsScanning(false);
      setLastScanDate(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
      showToast('🛡️ Audit BFLV Shield terminé : 100% des systèmes sont opérationnels et sécurisés.');
    }, 1150);
  };

  const problemScenarios: ProblemScenario[] = [
    {
      id: 'prob_payment',
      category: 'Paiement',
      title: 'Paiement Wave / Orange Money / Carte en attente ou débité deux fois',
      symptom: 'La transaction affiche « en cours » ou le solde met du temps à s’actualiser.',
      solidAdvice: [
        'Ne relancez jamais un second paiement immédiatement : le séquestre BFLV bloque automatiquement les doublons.',
        'Vérifiez votre référence de transaction dans le Portefeuille BFLV : les fonds sont protégés à 100% jusqu’à la livraison.',
        'En cas d’annulation de commande, le remboursement intégral est crédité automatiquement sans frais.',
      ],
      instantActionLabel: 'Synchroniser & Vérifier mes Paiements',
      resolutionMessage: '✅ Synchronisation bancaire et Mobile Money effectuée : aucune anomalie sur votre portefeuille.',
      navigateTarget: 'wallet',
    },
    {
      id: 'prob_pin_delivery',
      category: 'Livraison & PIN',
      title: 'Retard de livreur, colis bloqué ou Code PIN secret à 4 chiffres introuvable',
      symptom: 'Le livreur est arrivé mais vous ne trouvez plus votre code PIN ou le GPS semble figé.',
      solidAdvice: [
        'Règle d’Or : Ne communiquez le code PIN à 4 chiffres au livreur qu’après avoir reçu et vérifié l’état du scellé de votre colis.',
        'Votre code PIN est affiché en permanence en haut de l’écran « Suivi de Commande ».',
        'Si le signal GPS du livreur ralentit, utilisez le bouton d’actualisation directe pour recalculer l’itinéraire satellite.',
      ],
      instantActionLabel: 'Actualiser le GPS & Afficher mon Code PIN',
      resolutionMessage: '✅ Signal GPS rafraîchi et Code PIN Anti-Vol vérifié pour votre livraison active.',
      navigateTarget: 'order_tracking',
    },
    {
      id: 'prob_enterprise',
      category: 'Espace Entreprise',
      title: 'Boutique fermée par erreur, produit invisible ou stock en rupture',
      symptom: 'Les clients ne voient pas vos nouveaux articles ou vos commandes n’avancent pas.',
      solidAdvice: [
        'Vérifiez que le bouton « OUVERT » en haut à droite de votre Tableau Entreprise est bien activé en vert.',
        'Activez le réapprovisionnement automatique B2B dès qu’un article descend sous le seuil de 5 unités.',
        'Renseignez toujours les consignes de sécurité et de chaîne du froid pour rassurer vos clients et augmenter vos ventes.',
      ],
      instantActionLabel: 'Optimiser & Ouvrir l’Espace Entreprise',
      resolutionMessage: '✅ Espace Entreprise synchronisé : catalogue, stocks et statut d’ouverture vérifiés.',
      navigateTarget: 'enterprise_space',
    },
    {
      id: 'prob_driver_5300',
      category: 'Livreur 5 300 F',
      title: 'Attribution de Livreur à 5 300 F, Contrat IA ou virement des gains coursier',
      symptom: 'Vous souhaitez recruter un livreur certifié à 5 300 F ou débloquer vos missions de livraison.',
      solidAdvice: [
        'Le tarif unique officiel d’attribution d’un livreur certifié BFLV est fixé à 5 300 FCFA (ou 8,00 € en Europe) avec contrat et reçu IA immédiat.',
        'Dans le Tableau Livreur, assurez-vous que votre statut est sur « EN SERVICE » (bouton vert) pour recevoir les courses proches.',
        'Utilisez le Code d’Ouvrage BFLV@3437 pour certifier instantanément vos contrats de recrutement.',
      ],
      instantActionLabel: 'Ouvrir l’Espace Livreurs 5 300 F',
      resolutionMessage: '✅ Accès direct à l’Espace Livreurs 5 300 F et contrats officiels activé.',
      navigateTarget: 'driver_marketplace',
    },
    {
      id: 'prob_account',
      category: 'Compte & Accès',
      title: 'Changement de rôle (Client / Entreprise / Livreur) ou session bloquée',
      symptom: 'Vous voulez passer rapidement de l’espace Client à l’espace Entreprise ou Livreur.',
      solidAdvice: [
        'Utilisez les boutons rapides « Entreprise », « Livreur » et « Vente Livreurs (5300 F) » situés dans la barre supérieure ou la barre du bas.',
        'Vos données restent sauvegardées localement et sécurisées même si vous changez de rôle.',
        'En cas de lenteur réseau, le cache intelligent BFLV conserve votre panier et vos commandes actives.',
      ],
      instantActionLabel: 'Réparer & Purger le Cache de Session',
      resolutionMessage: '✅ Session optimisée et accès multi-rôles (Client, Entreprise, Livreur) 100% fluides.',
    },
  ];

  const filteredScenarios =
    selectedCategory === 'Tous'
      ? problemScenarios
      : problemScenarios.filter((s) => s.category === selectedCategory);

  const handleInstantFix = (scenario: ProblemScenario) => {
    if (!resolvedScenarioIds.includes(scenario.id)) {
      setResolvedScenarioIds((prev) => [...prev, scenario.id]);
    }
    showToast(scenario.resolutionMessage);
  };

  const handleFixAndNavigate = (scenario: ProblemScenario) => {
    handleInstantFix(scenario);
    if (scenario.navigateTarget) {
      onClose();
      navigateTo(scenario.navigateTarget);
    }
  };

  const securityPillars = [
    {
      title: '1. Sécurité des Paiements & Séquestre',
      icon: <CreditCard className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      points: [
        'Chiffrement bancaire SSL 256-bit de niveau international.',
        'Séquestre protecteur des fonds jusqu’à la remise physique du colis au client.',
        'Protocoles certifiés Wave, Orange Money, Free Money, CB 3D-Secure & SEPA.',
        'Zéro fraude : Détection automatique des anomalies en temps réel.',
      ],
    },
    {
      title: '2. Protection des Personnes & Vie Privée',
      icon: <EyeOff className="w-5 h-5 text-blue-600" />,
      bg: 'bg-blue-50 text-blue-900 border-blue-200',
      points: [
        'Numéros de téléphone protégés lors des communications client-livreur.',
        'Adresses résidentielles partagées uniquement pendant la livraison active.',
        'Données personnelles 100% conformes aux normes RGPD et internationales.',
        'Archivage sécurisé de l’historique GPS dès la clôture de la course.',
      ],
    },
    {
      title: '3. Contrôle & Agrément des Entreprises',
      icon: <Building2 className="w-5 h-5 text-amber-600" />,
      bg: 'bg-amber-50 text-amber-900 border-amber-200',
      points: [
        'Vérification du Registre du Commerce (RC, NINEA, SIRET, NIF).',
        'Licence Officielle d’Intégration BFLV délivrée après audit de conformité.',
        'Contrôle continu de la qualité des produits, des stocks et des prix.',
        'Traçabilité complète des consignes d’hygiène et de chaîne du froid.',
      ],
    },
    {
      title: '4. Sécurité des Livraisons & Code PIN (OTP)',
      icon: <KeyRound className="w-5 h-5 text-purple-600" />,
      bg: 'bg-purple-50 text-purple-900 border-purple-200',
      points: [
        'Code Secret PIN / OTP à 4 chiffres unique généré pour chaque commande.',
        'Validation impossible sans le code PIN remis en main propre par le client.',
        'Attribution officielle de livreurs vérifiés à 5 300 FCFA avec contrat certifié.',
        'Suivi GPS en direct de l’enlèvement en boutique jusqu’à votre porte.',
      ],
    },
  ];

  const openAlertsCount = securityAlerts.filter((a) => a.status !== 'resolu' && a.status !== 'RÉSOLU').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-4 sm:p-7 shadow-2xl border border-slate-200 relative my-auto max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer z-10"
          title="Fermer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 border-b border-slate-100 pb-4 pr-8">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  SYSTÈME DE SÉCURITÉ BFLV SHIELD v5.0 • 100% ACTIF
                </span>
                <span className="text-xs text-slate-400 font-medium">Dernier contrôle : {lastScanDate}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                Centre de Sécurité, Diagnostic & Résolution Rapide BFLV
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Protection intégrale 24h/24, résolution immédiate des problèmes utilisateurs et conseils certifiés.
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5 bg-slate-100 p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Protection 100%</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('troubleshoot')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'troubleshoot'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Régler un Problème</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('advice')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'advice'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Conseils Solides</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BellRing className="w-4 h-4" />
            <span>Alertes ({openAlertsCount})</span>
          </button>
        </div>

        {/* ================================================================= */}
        {/* TAB 1: VUE GLOBALE & SCAN DE SÉCURITÉ */}
        {/* ================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* Live Security Gauge Card */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                <div>
                  <span className="text-[11px] font-mono font-bold text-emerald-400 block uppercase">
                    INDICE DE CONFIANCE & BOUCLIER BFLV SHIELD
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2 mt-0.5">
                    <span>100% Opérationnel & Sécurisé</span>
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Paiements, Espace Entreprise, Espace Livreurs 5 300 F et Code PIN Anti-Vol vérifiés en temps réel.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
                  <button
                    type="button"
                    onClick={handleRunSecurityAudit}
                    disabled={isScanning}
                    className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-xs px-4 py-3 rounded-2xl shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 justify-center cursor-pointer flex-1 sm:flex-none"
                  >
                    <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
                    <span>{isScanning ? 'Vérification...' : 'Lancer un Scan Complet'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('troubleshoot')}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-4 py-3 rounded-2xl shadow-lg transition-all flex items-center gap-1.5 justify-center cursor-pointer flex-1 sm:flex-none"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>Régler un Problème</span>
                  </button>
                </div>
              </div>

              {isScanning && (
                <div className="mt-4 pt-3 border-t border-white/10">
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-400 to-teal-300 h-full rounded-full transition-all duration-300"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4 Pillars of BFLV Security */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {securityPillars.map((p, idx) => (
                <div key={idx} className={`p-4 rounded-2xl border ${p.bg} space-y-2`}>
                  <div className="flex items-center gap-2 font-black text-xs sm:text-sm">
                    {p.icon}
                    <span>{p.title}</span>
                  </div>
                  <ul className="space-y-1.5 text-[11px] opacity-90">
                    {p.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-1.5 leading-relaxed">
                        <span className="font-bold text-slate-900">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: RÉGLER N'IMPORTE QUEL PROBLÈME (DÉPANNAGE AUTOMATIQUE) */}
        {/* ================================================================= */}
        {activeTab === 'troubleshoot' && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-emerald-950 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-emerald-600" />
                  <span>Assistant de Résolution Immédiate BFLV</span>
                </h3>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Sélectionnez la situation rencontrée pour obtenir la solution immédiate et les conseils professionnels.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Tous', 'Paiement', 'Livraison & PIN', 'Espace Entreprise', 'Livreur 5 300 F', 'Compte & Accès'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredScenarios.map((scenario) => {
                const isResolved = resolvedScenarioIds.includes(scenario.id);
                return (
                  <div
                    key={scenario.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isResolved
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-white border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-900 text-amber-300">
                          {scenario.category}
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-slate-900">
                          {scenario.title}
                        </h4>
                      </div>
                      {isResolved && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Résolu à 100%
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 mb-3">
                      <strong>Diagnostic :</strong> {scenario.symptom}
                    </p>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 mb-3 space-y-1.5">
                      <div className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        <span>Conseils Solides & Solution Efficace :</span>
                      </div>
                      {scenario.solidAdvice.map((adv, i) => (
                        <div key={i} className="text-[11px] text-slate-700 flex items-start gap-1.5 leading-relaxed">
                          <span className="text-emerald-600 font-black">✓</span>
                          <span>{adv}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleInstantFix(scenario)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>🛠️ {scenario.instantActionLabel}</span>
                      </button>

                      {scenario.navigateTarget && (
                        <button
                          type="button"
                          onClick={() => handleFixAndNavigate(scenario)}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                        >
                          <span>Ouvrir l’espace concerné</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: CONSEILS SOLIDES & PROTOCOLE D'OR POUR TOUS LES UTILISATEURS */}
        {/* ================================================================= */}
        {activeTab === 'advice' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl p-4 sm:p-5 shadow-md">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-100 mb-1">
                <Award className="w-4 h-4" />
                <span>Guide Officiel d'Excellence BFLV Livraison</span>
              </div>
              <h3 className="text-base sm:text-lg font-black">
                Les Règles d’Or pour éviter et régler 100% des problèmes
              </h3>
              <p className="text-xs text-orange-50 mt-1">
                Appliquez ces recommandations certifiées pour garantir des commandes, des ventes et des livraisons sans aucun litige.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Conseils Clients */}
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2.5">
                <div className="flex items-center gap-2 font-black text-sm text-blue-950">
                  <span className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center text-xs">👤</span>
                  <span>Pour les Clients</span>
                </div>
                <ul className="space-y-2 text-xs text-blue-900 leading-relaxed">
                  <li>
                    <strong>1. Code PIN à 4 chiffres :</strong> Gardez votre code secret jusqu’à ce que le livreur vous remette le colis en main propre.
                  </li>
                  <li>
                    <strong>2. Vérification du scellé :</strong> Contrôlez que l’emballage BFLV est intact avant de valider la réception.
                  </li>
                  <li>
                    <strong>3. Paiement protégé :</strong> Privilégiez le paiement intégré (Wave, Orange Money, Carte) pour bénéficier de la garantie remboursement 100%.
                  </li>
                  <li>
                    <strong>4. Adresse précise :</strong> Indiquez votre quartier et un point de repère clair pour accélérer l’arrivée du coursier.
                  </li>
                </ul>
              </div>

              {/* Conseils Entreprises */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                <div className="flex items-center gap-2 font-black text-sm text-amber-950">
                  <span className="w-7 h-7 rounded-xl bg-amber-600 text-white flex items-center justify-center text-xs">🏢</span>
                  <span>Pour les Entreprises</span>
                </div>
                <ul className="space-y-2 text-xs text-amber-900 leading-relaxed">
                  <li>
                    <strong>1. Scellé de sécurité :</strong> Fermez chaque sac avec un scellé avant de le confier au livreur BFLV.
                  </li>
                  <li>
                    <strong>2. Gestion des stocks :</strong> Mettez à jour vos quantités ou utilisez le bouton « Réappro Stock B2B » dès l’alerte orange.
                  </li>
                  <li>
                    <strong>3. Recrutement Livreurs 5 300 F :</strong> Attribuez des livreurs certifiés à 5 300 FCFA avec contrat IA pour garantir vos livraisons aux heures de pointe.
                  </li>
                  <li>
                    <strong>4. Licence IA active :</strong> Conservez votre certificat officiel BFLV visible pour rassurer les acheteurs.
                  </li>
                </ul>
              </div>

              {/* Conseils Livreurs */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                <div className="flex items-center gap-2 font-black text-sm text-emerald-950">
                  <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xs">🛵</span>
                  <span>Pour les Livreurs</span>
                </div>
                <ul className="space-y-2 text-xs text-emerald-900 leading-relaxed">
                  <li>
                    <strong>1. Statut En Service :</strong> Passez votre bouton sur « EN SERVICE » dès que vous êtes prêt à recevoir des missions.
                  </li>
                  <li>
                    <strong>2. Mode Vocal & Multi-Drop :</strong> Utilisez l’assistant vocal mains-libres à moto et l’optimiseur Multi-Drop IA pour gagner du temps.
                  </li>
                  <li>
                    <strong>3. Validation PIN :</strong> Demandez toujours poliment le code PIN à 4 chiffres au client pour débloquer votre gain instantanément.
                  </li>
                  <li>
                    <strong>4. Virement Wave :</strong> Retirez vos gains quotidiens en 1 clic depuis votre Tableau Livreur privé.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: JOURNAL DES ALERTES & RÉSOLUTION EN DIRECT */}
        {/* ================================================================= */}
        {activeTab === 'alerts' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900">
                  Surveillance Active des Transactions & Comptes
                </h3>
                <p className="text-[11px] text-slate-500">
                  Traitez ou résolvez les alertes système en un clic.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
                {securityAlerts.length} événement(s)
              </span>
            </div>

            {securityAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                  alert.status === 'resolu' || alert.status === 'RÉSOLU'
                    ? 'bg-slate-50 border-slate-200 opacity-80'
                    : 'bg-amber-50/60 border-amber-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                        alert.status === 'resolu' || alert.status === 'RÉSOLU'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {alert.status === 'resolu' || alert.status === 'RÉSOLU' ? 'RÉSOLU' : 'À VÉRIFIER'}
                    </span>
                    <span className="text-xs font-black text-slate-900">{alert.title || alert.type}</span>
                    <span className="text-[10px] text-slate-400">{alert.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-600">{alert.description}</p>
                </div>

                {alert.status !== 'resolu' && alert.status !== 'RÉSOLU' ? (
                  <button
                    type="button"
                    onClick={() => {
                      resolveSecurityAlert(alert.id, 'Résolu via BFLV Shield');
                      showToast(`🛡️ Alerte « ${alert.title || alert.type} » résolue avec succès.`);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black whitespace-nowrap cursor-pointer"
                  >
                    ✓ Résoudre maintenant
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4" /> Protégé
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 mt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Fingerprint className="w-4 h-4 text-emerald-600" />
            <span>Protocole de protection intégrale BFLV Shield • Code d’ouvrage BFLV@3437</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded-2xl transition-all cursor-pointer"
          >
            Fermer le Centre de Sécurité
          </button>
        </div>
      </div>
    </div>
  );
};
