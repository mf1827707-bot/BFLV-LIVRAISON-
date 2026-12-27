import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakAssistantText,
  stopAssistantSpeech,
  parseVoiceCommand,
  getSpeechLocale,
  VoiceAssistantAction,
} from '../utils/voiceAssistantEngine';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Send,
  X,
  Bot,
  User,
  ShoppingBag,
  Gift,
  Calendar,
  Navigation,
  PhoneCall,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Bike,
  Store,
  Radio,
  Globe,
  PackageCheck,
  ClipboardList,
  Boxes,
  PhoneForwarded,
  AlertCircle,
  Play,
  RotateCcw,
  ExternalLink,
  MessageSquare,
  HelpCircle,
  Check,
} from 'lucide-react';

interface VoiceAssistantModalProps {
  onClose: () => void;
  initialMode?: 'voice' | 'chat';
}

interface MessageItem {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  wolofText?: string;
  action?: VoiceAssistantAction;
  timestamp: Date;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  onClose,
  initialMode = 'voice',
}) => {
  const {
    enterprises,
    products,
    orders,
    currentUser,
    selectedCity,
    addToCart,
    navigateTo,
    setSelectedCategory,
    setSearchQuery,
    showToast,
  } = useApp();

  const { t, language, currentLanguage, setShowLanguageModal } = useI18n();

  // Role context: 'buyer' (acheteur), 'seller' (vendeur), 'driver' (livreur)
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'seller' | 'driver'>(
    currentUser?.role === 'entreprise'
      ? 'seller'
      : currentUser?.role === 'livreur'
      ? 'driver'
      : 'buyer'
  );

  const [selectedVoiceLanguage, setSelectedVoiceLanguage] = useState<string>(language || 'fr');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechFeedbackEnabled, setSpeechFeedbackEnabled] = useState(true);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [audioWaves, setAudioWaves] = useState<number[]>([25, 35, 45, 30, 20, 35, 50, 40, 25, 30, 40, 20]);
  const [showIframeMicBanner, setShowIframeMicBanner] = useState(false);
  const [isInIframe, setIsInIframe] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const simulatedWavesTimerRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Detect iframe on mount
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.self !== window.top) {
        setIsInIframe(true);
      }
    } catch (e) {
      setIsInIframe(true);
    }
  }, []);

  // Sync selected voice language with app language if changed
  useEffect(() => {
    if (language) {
      setSelectedVoiceLanguage(language);
    }
  }, [language]);

  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: `Bonjour ${currentUser?.name ? currentUser.name.split(' ')[0] : ''} ! Je suis l'**Assistant Vocal & IA BFLV**.

${
  selectedRole === 'seller'
    ? `🏬 **Mode Vendeur Actif** : Posez vos questions sur la préparation des commandes, consignes d'emballage, gestion de stock ou contact coursier.`
    : selectedRole === 'driver'
    ? `🛵 **Mode Livreur Actif** : Commandes vocales mains-libres, vérification du code PIN client et itinéraires hubs.`
    : `🛒 **Mode Acheteur Actif** : Commandez vos repas ou articles, suivez votre coursier en direct ou planifiez une livraison.`
}
Vous pouvez me parler au micro, choisir une commande rapide ou écrire directement.`,
      wolofText: `Nanga def ! Dama fi nekk ngir jappale la ci sa commande, sa boutique ak sa livraison BFLV ci wolof ak ci français. Waxal rek ma jappale la !`,
      timestamp: new Date(),
    },
  ]);

  // Clean audio processing
  const stopAudioProcessing = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (simulatedWavesTimerRef.current) {
      clearInterval(simulatedWavesTimerRef.current);
      simulatedWavesTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch (e) {
        // ignore
      }
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch (e) {
        // ignore
      }
      audioContextRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAssistantSpeech();
      stopAudioProcessing();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [stopAudioProcessing]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimTranscript]);

  // Start animated visualizer
  const startEqualizerAnimation = () => {
    if (simulatedWavesTimerRef.current) clearInterval(simulatedWavesTimerRef.current);
    simulatedWavesTimerRef.current = setInterval(() => {
      const newWaves = Array.from({ length: 12 }, () => Math.floor(Math.random() * 65) + 25);
      setAudioWaves(newWaves);
    }, 120);
  };

  // Real-time audio waveform analyzer when microphone is active
  const startAudioVisualizer = async (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) {
        startEqualizerAnimation();
        return;
      }

      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateWaves = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        const newBars: number[] = [];
        const step = Math.floor(bufferLength / 12) || 1;
        for (let i = 0; i < 12; i++) {
          const val = dataArray[i * step] || 0;
          const percent = Math.min(100, Math.max(15, Math.floor((val / 255) * 100)));
          newBars.push(percent);
        }
        setAudioWaves(newBars);
        animationFrameRef.current = requestAnimationFrame(updateWaves);
      };

      updateWaves();
    } catch (e) {
      startEqualizerAnimation();
    }
  };

  // Process user input (via voice or text)
  const handleProcessCommand = useCallback((userRawText: string) => {
    if (!userRawText.trim()) return;

    // 1. Add user message
    const userMsg: MessageItem = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userRawText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setTextInput('');
    setInterimTranscript('');

    // 2. Parse command via Voice Engine with active language and role context
    const actionResult = parseVoiceCommand(userRawText, {
      enterprises,
      products,
      orders,
      selectedCity,
      currentUserRole: selectedRole === 'seller' ? 'enterprise' : selectedRole === 'driver' ? 'driver' : 'client',
      activeLanguage: selectedVoiceLanguage,
    });

    // 3. Execute automatic actions seamlessly
    if (actionResult.type === 'ADD_TO_CART' && actionResult.payload?.product) {
      addToCart(actionResult.payload.product);
      showToast(`🛒 "${actionResult.payload.product.name}" ajouté au panier !`);
    } else if (actionResult.type === 'FILTER_CATEGORY' && actionResult.payload?.category) {
      setSelectedCategory(actionResult.payload.category);
    } else if (actionResult.type === 'SEARCH' && actionResult.payload?.query) {
      setSearchQuery(actionResult.payload.query);
    }

    // 4. Determine response text based on selected language
    const responseText =
      selectedVoiceLanguage === 'wo' && actionResult.wolofReply
        ? actionResult.wolofReply
        : actionResult.speechReply;

    // 5. Add AI reply
    const aiMsg: MessageItem = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: responseText,
      wolofText: actionResult.wolofReply,
      action: actionResult,
      timestamp: new Date(),
    };

    setTimeout(() => {
      setMessages((prev) => [...prev, aiMsg]);

      // 6. Speak out response if enabled
      if (speechFeedbackEnabled) {
        setIsSpeaking(true);
        speakAssistantText(responseText, selectedVoiceLanguage, () => {
          setIsSpeaking(false);
        });
      }
    }, 250);
  }, [
    enterprises,
    products,
    orders,
    selectedCity,
    selectedRole,
    selectedVoiceLanguage,
    addToCart,
    setSelectedCategory,
    setSearchQuery,
    showToast,
    speechFeedbackEnabled,
  ]);

  // Replay a message via voice
  const replayAudio = (text: string) => {
    stopAssistantSpeech();
    setIsSpeaking(true);
    speakAssistantText(text, selectedVoiceLanguage, () => {
      setIsSpeaking(false);
    });
  };

  // Open direct full-screen tab
  const openInNewTab = () => {
    try {
      window.open(window.location.href, '_blank');
    } catch (e) {
      // fallback
    }
  };

  // Start speech recognition with graceful iframe handling
  const startListening = async () => {
    setShowIframeMicBanner(false);
    stopAssistantSpeech();
    setIsSpeaking(false);
    setInterimTranscript('');

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    let recogLaunched = false;

    if (SpeechRecognition) {
      try {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch (e) {
            // ignore
          }
        }

        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = true;
        recog.maxAlternatives = 1;
        recog.lang = getSpeechLocale(selectedVoiceLanguage);

        let finalTranscript = '';

        recog.onstart = () => {
          setIsListening(true);
          recogLaunched = true;
          startEqualizerAnimation();
        };

        recog.onresult = (event: any) => {
          let currentInterim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const item = event.results[i];
            if (item.isFinal) {
              finalTranscript += item[0].transcript;
            } else {
              currentInterim += item[0].transcript;
            }
          }

          const currentText = (finalTranscript || currentInterim).trim();
          setInterimTranscript(currentText);
        };

        recog.onerror = (event: any) => {
          console.warn('SpeechRecognition error:', event.error);
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setShowIframeMicBanner(true);
          }
          setIsListening(false);
          stopAudioProcessing();
        };

        recog.onend = () => {
          setIsListening(false);
          stopAudioProcessing();
          setAudioWaves([25, 35, 45, 30, 20, 35, 50, 40, 25, 30, 40, 20]);

          if (finalTranscript.trim()) {
            handleProcessCommand(finalTranscript.trim());
          } else if (interimTranscript.trim()) {
            handleProcessCommand(interimTranscript.trim());
          }
        };

        recognitionRef.current = recog;
        recog.start();
      } catch (err: any) {
        console.warn('Recognition start error:', err);
        setShowIframeMicBanner(true);
      }
    } else {
      setShowIframeMicBanner(true);
    }

    // Also attempt getUserMedia for audio spectrum
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        startAudioVisualizer(stream);
        setIsListening(true);
      } catch (err: any) {
        console.warn('getUserMedia info:', err);
        if (isInIframe) {
          setShowIframeMicBanner(true);
        }
      }
    }
  };

  // Stop listening gracefully
  const stopListening = () => {
    setIsListening(false);
    stopAudioProcessing();
    setAudioWaves([25, 35, 45, 30, 20, 35, 50, 40, 25, 30, 40, 20]);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }

    if (interimTranscript.trim()) {
      const textToProcess = interimTranscript.trim();
      setInterimTranscript('');
      handleProcessCommand(textToProcess);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleQuickVoiceSample = (sample: string) => {
    stopAssistantSpeech();
    handleProcessCommand(sample);
  };

  const executeActionRedirect = (action?: VoiceAssistantAction) => {
    if (!action) return;
    if (action.targetScreen) {
      navigateTo(action.targetScreen as any);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-xl w-full h-[94vh] sm:h-[720px] flex flex-col overflow-hidden shadow-2xl text-white relative">
        
        {/* Glowing Ambient Gradient Header */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-amber-500 p-3.5 sm:p-4 text-white flex items-center justify-between shadow-lg relative overflow-hidden shrink-0">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center gap-2.5 sm:gap-3 relative z-10">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center backdrop-blur-md shadow-inner shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-200 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-sm sm:text-lg tracking-tight">
                  Assistant Vocal & IA BFLV
                </h2>
                <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-white/20 text-white px-2 py-0.5 rounded-full border border-white/30">
                  <Radio className="w-2.5 h-2.5 text-emerald-300 animate-ping" />
                  Live Voice
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-orange-100 font-medium">
                Vendeurs, acheteurs & livreurs connectés à l'IA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 relative z-10">
            {/* Open Standalone App Button */}
            <button
              onClick={openInNewTab}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Ouvrir dans un onglet autonome pour débloquer le micro à 100%"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Plein Écran</span>
            </button>

            {/* Audio Speech Synthesis Toggle */}
            <button
              onClick={() => {
                if (isSpeaking) stopAssistantSpeech();
                setSpeechFeedbackEnabled(!speechFeedbackEnabled);
              }}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                speechFeedbackEnabled
                  ? 'bg-white/20 border-white/40 text-white hover:bg-white/30'
                  : 'bg-black/20 border-white/10 text-white/60 hover:text-white'
              }`}
              title={speechFeedbackEnabled ? 'Voix activée' : 'Voix en sourdine'}
            >
              {speechFeedbackEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Close Modal */}
            <button
              onClick={() => {
                stopAssistantSpeech();
                stopListening();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-all text-white border border-white/30 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Role Switcher (Acheteur / Vendeur / Livreur) */}
        <div className="bg-slate-950/80 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-1.5 shrink-0">
          <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">Espace :</span>
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={() => {
                setSelectedRole('buyer');
                showToast("Mode Acheteur activé pour l'IA Vocale");
              }}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedRole === 'buyer'
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Acheteur</span>
            </button>
            <button
              onClick={() => {
                setSelectedRole('seller');
                showToast("Mode Vendeur & Boutique activé pour l'IA Vocale");
              }}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedRole === 'seller'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Vendeur</span>
            </button>
            <button
              onClick={() => {
                setSelectedRole('driver');
                showToast("Mode Livreur activé pour l'IA Vocale");
              }}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedRole === 'driver'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Bike className="w-3.5 h-3.5" />
              <span>Livreur</span>
            </button>
          </div>

          <button
            onClick={() => setShowLanguageModal(true)}
            className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 flex items-center gap-1 text-[11px] font-bold shrink-0 cursor-pointer"
            title="Changer la langue"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>{currentLanguage.flag}</span>
          </button>
        </div>

        {/* Live Audio Visualizer & Waveform Bar */}
        <div className="bg-slate-950 border-b border-slate-800/80 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 overflow-hidden">
            <div
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isListening
                  ? 'bg-rose-500 animate-ping'
                  : isSpeaking
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-emerald-400'
              }`}
            />
            <span className="text-xs font-bold text-slate-300 truncate">
              {isListening
                ? '🎙️ À l’écoute de votre voix (parlez maintenant)...'
                : isSpeaking
                ? "🔊 Réponse vocale de l'IA en cours..."
                : 'Micro IA prêt • Parlez ou appuyez sur une commande'}
            </span>
          </div>

          {/* Sound Wave Bars */}
          <div className="flex items-center gap-1 h-5 shrink-0">
            {audioWaves.map((height, idx) => (
              <div
                key={idx}
                className={`w-1 rounded-full transition-all duration-75 ${
                  isListening
                    ? 'bg-gradient-to-t from-rose-500 to-orange-400 shadow-xs shadow-rose-500/50'
                    : isSpeaking
                    ? 'bg-gradient-to-t from-amber-400 to-yellow-200'
                    : 'bg-slate-700'
                }`}
                style={{ height: `${Math.max(4, (height / 100) * 20)}px` }}
              />
            ))}
          </div>
        </div>

        {/* Browser / Iframe Permission Guidance Banner */}
        {(showIframeMicBanner || isInIframe) && (
          <div className="bg-gradient-to-r from-amber-950/90 to-orange-950/90 border-b border-amber-500/40 p-2.5 px-3.5 text-xs text-amber-100 flex items-center justify-between gap-3 shrink-0 shadow-inner">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-spin" />
              <span className="text-[11px] leading-tight">
                <strong>Conseil Micro Mobile</strong> : Pour parler librement sans restriction de navigateur, ouvrez l'appli en plein écran ou touchez une commande rapide ci-dessous !
              </span>
            </div>
            <button
              onClick={openInNewTab}
              className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black rounded-xl text-[11px] shrink-0 cursor-pointer shadow-md flex items-center gap-1"
            >
              <span>Débloquer le micro</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Main Conversation & Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                  msg.sender === 'ai'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                    : 'bg-slate-700 text-white'
                }`}
              >
                {msg.sender === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 space-y-2 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-orange-600 text-white rounded-tr-none'
                    : 'bg-slate-800/90 text-slate-100 border border-slate-700/60 rounded-tl-none shadow-lg'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* AI Action summary and CTA */}
                {msg.action && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{msg.action.actionSummary}</span>
                    </div>

                    {msg.action.targetScreen && (
                      <button
                        onClick={() => executeActionRedirect(msg.action)}
                        className="w-full py-2 px-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold rounded-lg flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer shadow-md"
                      >
                        <span>Accéder directement</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 border-t border-slate-700/40 text-[10px] text-slate-400">
                  {msg.sender === 'ai' ? (
                    <button
                      onClick={() => replayAudio(msg.text)}
                      className="hover:text-amber-300 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-2.5 h-2.5" />
                      <span>Réécouter la voix</span>
                    </button>
                  ) : (
                    <span />
                  )}
                  <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            </div>
          ))}

          {/* Interim Real-time Transcription feedback */}
          {interimTranscript && (
            <div className="flex items-start gap-3 flex-row-reverse animate-pulse">
              <div className="w-8 h-8 rounded-xl bg-orange-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
                <Mic className="w-4 h-4 animate-bounce" />
              </div>
              <div className="max-w-[80%] rounded-2xl p-3 bg-orange-950/70 border border-orange-500 text-orange-100 text-xs sm:text-sm font-medium">
                « {interimTranscript} »
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic Contextual Suggestion Chips based on Active Role */}
        <div className="p-2.5 bg-slate-950/90 border-t border-slate-800/80 overflow-x-auto scrollbar-none flex items-center gap-2 shrink-0">
          {selectedRole === 'buyer' && (
            <>
              <button
                onClick={() => handleQuickVoiceSample('Commande-moi un Thiéboudienne royal')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3 h-3 text-orange-400" />
                <span>« Commander Thiéboudienne »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Où est mon livreur ?')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3 h-3 text-blue-400" />
                <span>« Où est mon livreur ? »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Commander un cadeau surprise pour un proche')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Gift className="w-3 h-3 text-pink-400" />
                <span>« Commande Cadeau »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Programmer une livraison pour demain à 14h')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3 h-3 text-emerald-400" />
                <span>« Programmer livraison »</span>
              </button>
            </>
          )}

          {selectedRole === 'seller' && (
            <>
              <button
                onClick={() => handleQuickVoiceSample('Quelles sont les consignes de préparation et emballage ?')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <PackageCheck className="w-3 h-3 text-amber-400" />
                <span>« Consignes emballage »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Voir mes nouvelles commandes reçues')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ClipboardList className="w-3 h-3 text-blue-400" />
                <span>« Commandes reçues »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Gérer mon stock et ajouter un produit')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Boxes className="w-3 h-3 text-emerald-400" />
                <span>« Gérer stock boutique »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Appeler le coursier assigné')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneForwarded className="w-3 h-3 text-purple-400" />
                <span>« Joindre coursier »</span>
              </button>
            </>
          )}

          {selectedRole === 'driver' && (
            <>
              <button
                onClick={() => handleQuickVoiceSample('Valider la livraison et vérifier le code PIN client')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>« Valider Code PIN »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Appeler le client destinataire')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneCall className="w-3 h-3 text-blue-400" />
                <span>« Appeler le client »</span>
              </button>
              <button
                onClick={() => handleQuickVoiceSample('Où est le hub relais le plus proche ?')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3 h-3 text-orange-400" />
                <span>« Itinéraire Hub »</span>
              </button>
            </>
          )}
        </div>

        {/* Big Interactive Mic Button & Input Footer */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2 shrink-0">
          {/* Main Large Voice Activation Button */}
          <button
            onClick={toggleListening}
            className={`h-12 px-4 sm:px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg shrink-0 ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/40 ring-4 ring-rose-500/40 animate-pulse'
                : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white shadow-orange-600/30'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-5 h-5 animate-spin" />
                <span>Arrêter</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5 animate-pulse" />
                <span>Parler</span>
              </>
            )}
          </button>

          {/* Text Input Fallback */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleProcessCommand(textInput);
              }}
              placeholder={`Parlez au micro ou écrivez ici en ${currentLanguage.nativeName}...`}
              className="w-full pl-3.5 pr-10 py-3 rounded-2xl bg-slate-900 border border-slate-700/80 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
            />
            {textInput && (
              <button
                onClick={() => handleProcessCommand(textInput)}
                className="absolute right-2 top-2 p-1.5 rounded-xl bg-orange-600 text-white hover:bg-orange-700 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
