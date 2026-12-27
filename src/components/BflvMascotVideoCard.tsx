import React, { useState, useEffect, useRef } from 'react';
import mascotImage from '../assets/images/bflv_chick_mascot_1790176998663.jpg';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  Zap,
  Check,
  Shield,
  Users,
  RotateCcw,
  Mic,
  Heart,
  ChevronRight,
  Radio,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface BflvMascotVideoCardProps {
  onRegisterClick?: () => void;
  onExploreClick?: () => void;
}

// Le texte officiel exact demandé par l'utilisateur
export const OFFICIAL_VOICE_OVER_TEXT =
  "BFLV Livraison est une plateforme qui connecte les clients, les commerces et les livreurs dans un même écosystème. Restaurants, boulangeries, épiceries, boutiques, magasins, produits alimentaires et bien plus encore : découvrez tout ce dont vous avez besoin sur une seule plateforme. Tout commence ici ! Cherchez. Choisissez. Commandez.";

export const BflvMascotVideoCard: React.FC<BflvMascotVideoCardProps> = ({
  onRegisterClick,
  onExploreClick,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isVoiceOverActive, setIsVoiceOverActive] = useState<boolean>(false);
  const [activeVoiceName, setActiveVoiceName] = useState<string>('Voix Masculine Pro (35 ans)');
  const [progress, setProgress] = useState<number>(0);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [showScriptDetails, setShowScriptDetails] = useState<boolean>(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize and select French male voice
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const selectMaleVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const frenchVoices = voices.filter(
        (v) => v.lang.startsWith('fr') || v.lang.includes('FR')
      );
      const maleVoice =
        frenchVoices.find((v) => {
          const n = v.name.toLowerCase();
          return (
            n.includes('thomas') ||
            n.includes('nicolas') ||
            n.includes('henri') ||
            n.includes('paul') ||
            n.includes('mathieu') ||
            n.includes('claude') ||
            n.includes('male') ||
            n.includes('homme')
          );
        }) ||
        frenchVoices.find((v) => v.name.toLowerCase().includes('google')) ||
        frenchVoices[0];

      if (maleVoice) {
        setActiveVoiceName(`${maleVoice.name} (35 ans)`);
      }
    };

    selectMaleVoice();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = selectMaleVoice;
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Soft ambient commercial chord for realistic broadcast feel
  const playCinematicAudioBed = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = audioContextRef.current || new AudioCtx();
      audioContextRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const freqs = [349.23, 440.0, 523.25, 659.25];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);

        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.25 + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 3.3);
      });
    } catch {
      // Audio bed fallback silent
    }
  };

  // Launch the 35-year-old French male voice-over
  const startVoiceOver = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    playCinematicAudioBed();

    const utterance = new SpeechSynthesisUtterance(OFFICIAL_VOICE_OVER_TEXT);
    utterance.lang = 'fr-FR';
    utterance.pitch = 0.94; // Deep, reassuring 35yo male tone
    utterance.rate = 0.96; // Articulate commercial delivery
    utterance.volume = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const frenchVoices = voices.filter(
      (v) => v.lang.startsWith('fr') || v.lang.includes('FR')
    );
    const maleCandidate =
      frenchVoices.find((v) => {
        const n = v.name.toLowerCase();
        return (
          n.includes('thomas') ||
          n.includes('nicolas') ||
          n.includes('henri') ||
          n.includes('paul') ||
          n.includes('mathieu') ||
          n.includes('claude') ||
          n.includes('male') ||
          n.includes('homme')
        );
      }) ||
      frenchVoices.find((v) => v.name.toLowerCase().includes('google')) ||
      frenchVoices[0];

    if (maleCandidate) {
      utterance.voice = maleCandidate;
      setActiveVoiceName(`${maleCandidate.name} (35 ans)`);
    }

    utterance.onstart = () => {
      setIsVoiceOverActive(true);
      setIsPlaying(true);
      setProgress(0);
    };

    utterance.onend = () => {
      setIsVoiceOverActive(false);
      setProgress(100);
    };

    utterance.onerror = () => {
      setIsVoiceOverActive(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopVoiceOver = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsVoiceOverActive(false);
  };

  const toggleVoiceOver = () => {
    if (isVoiceOverActive) {
      stopVoiceOver();
    } else {
      startVoiceOver();
    }
  };

  // Video progress bar timer
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (!isVoiceOverActive) return 0;
          return 100;
        }
        return prev + 0.65;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [isPlaying, isVoiceOverActive]);

  return (
    <div className="w-full max-w-4xl mx-auto my-4 px-2 sm:px-4">
      {/* Container avec bordure lumineuse et ombre douce */}
      <div className="relative rounded-3xl sm:rounded-[36px] p-2 sm:p-3.5 bg-gradient-to-b from-orange-400/25 via-amber-300/15 to-orange-500/20 shadow-2xl shadow-orange-500/20 border border-orange-200/80 backdrop-blur-md">
        
        {/* Barre d'en-tête épurée et moderne */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-950 rounded-2xl text-white text-xs mb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="font-black text-amber-400 tracking-wide text-[11px] uppercase flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-red-400" />
              <span>Vidéo BFLV Livraison</span>
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-bold text-slate-300">
              Voix Off Homme (35 ans)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-400">
              00:{Math.floor((progress / 100) * 18).toString().padStart(2, '0')} / 00:18
            </span>
            <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black uppercase">
              HD 4K
            </span>
          </div>
        </div>

        {/* CADRE VIDÉO : 100% LIBRE, AUCUN TEXTE QUI COUVRE LE POUSSIN ! */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={toggleVoiceOver}
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 aspect-[16/10] sm:aspect-[16/9] shadow-inner group cursor-pointer"
        >
          {/* IMAGE DE LA MASCOTTE POUSSIN : PLEIN ÉCRAN, NETTE, SANS AUCUN MASQUE DE TEXTE */}
          <div
            className={`w-full h-full transition-transform duration-1000 ease-out origin-center ${
              isPlaying ? 'scale-105' : 'scale-100'
            }`}
          >
            <img
              src={mascotImage || '/bflv_chick_mascot.jpg'}
              alt="Mascotte Poussin BFLV Livraison avec sac à dos"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover select-none"
            />
          </div>

          {/* Léger reflet lumineux cinématique en boucle (sans cacher l'image) */}
          {isPlaying && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_5s_infinite] pointer-events-none" />
          )}

          {/* Boutons discrets dans les angles supérieurs : Cœur et Son */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleVoiceOver();
              }}
              className={`p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
                isVoiceOverActive
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/50 animate-pulse'
                  : 'bg-black/40 hover:bg-black/70 text-white'
              }`}
              title={isVoiceOverActive ? 'Arrêter la voix off' : 'Écouter la voix off'}
            >
              {isVoiceOverActive ? (
                <Volume2 className="w-4 h-4 text-white" />
              ) : (
                <VolumeX className="w-4 h-4 text-amber-300" />
              )}
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsLiked(!isLiked);
              }}
              className={`p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
                isLiked
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                  : 'bg-black/40 hover:bg-black/70 text-white'
              }`}
              title="Aimer la mascotte"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Indicateur de lecture minimaliste translucide (uniquement au survol ou pause, JAMAIS de gros bloc de texte noir) */}
          {(!isVoiceOverActive && isHovered) && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-orange-600/80 text-white flex items-center justify-center shadow-xl backdrop-blur-xs border border-white/40">
                <Play className="w-6 h-6 sm:w-7 sm:h-7 translate-x-0.5" />
              </div>
            </div>
          )}

          {/* Timeline de progression discrète tout en bas */}
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-950/70 z-20">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 transition-all duration-150 relative"
              style={{ width: `${progress}%` }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md border-2 border-orange-500" />
            </div>
          </div>
        </div>

        {/* PANNEAU DE CONTRÔLE ET VOIX OFF PLACÉ PROPREMENT EN DESSOUS (NE COUVRE PLUS L'IMAGE !) */}
        <div className="mt-3 p-3 sm:p-4 bg-white rounded-2xl border border-orange-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* État de la voix off et animateur */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white flex-shrink-0 transition-all shadow-md ${
                isVoiceOverActive
                  ? 'bg-gradient-to-tr from-emerald-500 to-teal-500 shadow-emerald-500/30'
                  : 'bg-gradient-to-tr from-orange-500 to-amber-500 shadow-orange-500/30'
              }`}
            >
              <Mic className="w-5 h-5" />
            </div>

            <div className="text-left flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  Voix Off Homme (35 ans)
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase flex-shrink-0 ${
                    isVoiceOverActive
                      ? 'bg-emerald-100 text-emerald-700 animate-pulse'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isVoiceOverActive ? 'Parle en direct 🗣️' : 'Prête'}
                </span>
              </div>

              {/* Ondes sonores animées quand il parle */}
              {isVoiceOverActive ? (
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="flex items-center gap-0.5">
                    <span className="w-1 h-3 bg-orange-500 rounded-full animate-[pulse_0.4s_infinite]" />
                    <span className="w-1 h-5 bg-amber-500 rounded-full animate-[pulse_0.6s_infinite]" />
                    <span className="w-1 h-4 bg-yellow-500 rounded-full animate-[pulse_0.3s_infinite]" />
                    <span className="w-1 h-6 bg-orange-600 rounded-full animate-[pulse_0.5s_infinite]" />
                    <span className="w-1 h-3 bg-amber-600 rounded-full animate-[pulse_0.4s_infinite]" />
                  </div>
                  <span className="text-[11px] font-bold text-orange-600 truncate">
                    Narration en cours... Écoutez le poussin parler !
                  </span>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 truncate">
                  Cliquez sur le bouton pour écouter la présentation officielle BFLV
                </p>
              )}
            </div>
          </div>

          {/* Boutons d'action pour la voix */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
            <button
              onClick={toggleVoiceOver}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                isVoiceOverActive
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/30'
                  : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white shadow-orange-500/30'
              }`}
            >
              {isVoiceOverActive ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Arrêter la voix</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Écouter la Voix Off 🎙️</span>
                </>
              )}
            </button>

            <button
              onClick={startVoiceOver}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
              title="Recommencer depuis le début"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowScriptDetails(!showScriptDetails)}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Voir / Masquer le texte écrit"
            >
              <FileText className="w-4 h-4" />
              {showScriptDetails ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Script textuel dépliable discrètement EN DESSOUS (uniquement si l'utilisateur veut le lire, jamais sur l'image) */}
        {showScriptDetails && (
          <div className="mt-2.5 p-3.5 bg-slate-900 text-white rounded-2xl border border-slate-800 text-left animate-in fade-in slide-in-from-top-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                Texte prononcé par la voix off :
              </span>
              <span className="text-[10px] text-slate-400">Français (35 ans)</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed italic">
              « {OFFICIAL_VOICE_OVER_TEXT} »
            </p>
          </div>
        )}

        {/* Les 4 Piliers Officiels de la Marque */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-2xl border border-orange-200/80 shadow-xs flex items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="block text-[11px] font-black text-slate-800 uppercase tracking-tight">
                Rapide
              </span>
              <span className="block text-[9px] font-bold text-slate-400">
                20 à 45 min
              </span>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-2xl border border-amber-200/80 shadow-xs flex items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div className="text-left">
              <span className="block text-[11px] font-black text-slate-800 uppercase tracking-tight">
                Simple
              </span>
              <span className="block text-[9px] font-bold text-slate-400">
                En 3 clics
              </span>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-2xl border border-orange-200/80 shadow-xs flex items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="block text-[11px] font-black text-slate-800 uppercase tracking-tight">
                Fiable
              </span>
              <span className="block text-[9px] font-bold text-slate-400">
                Suivi GPS direct
              </span>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-2xl border border-orange-200/80 shadow-xs flex items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="block text-[11px] font-black text-slate-800 uppercase tracking-tight">
                Accessible
              </span>
              <span className="block text-[9px] font-bold text-slate-400">
                Partout au Sénégal
              </span>
            </div>
          </div>
        </div>

        {/* Slogan officiel en bas */}
        <div className="mt-2.5 text-center py-2 px-4 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 text-white rounded-xl text-xs font-black tracking-wide shadow-sm flex items-center justify-center gap-2">
          <span>BFLV Livraison</span>
          <span className="text-amber-300">•</span>
          <span className="text-amber-200 font-extrabold">Connecter. Commander. Livrer.</span>
        </div>
      </div>
    </div>
  );
};
