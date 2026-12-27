// Push Notification Engine for BFLV Web Application
// Handles Browser Notification API, synthesized audio chimes, device vibration, and push dispatch

export type NotificationPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

// Check if browser native notifications are supported
export const isPushNotificationSupported = (): boolean => {
  return typeof window !== 'undefined' && 'Notification' in window;
};

// Get current permission status
export const getBrowserNotificationPermission = (): NotificationPermissionState => {
  if (!isPushNotificationSupported()) return 'unsupported';
  return window.Notification.permission as NotificationPermissionState;
};

// Request permission to send browser push notifications
export const requestBrowserNotificationPermission = async (): Promise<NotificationPermissionState> => {
  if (!isPushNotificationSupported()) return 'unsupported';

  try {
    const result = await window.Notification.requestPermission();
    return result as NotificationPermissionState;
  } catch (err) {
    console.warn('[PushNotificationEngine] Error requesting permission:', err);
    return window.Notification.permission as NotificationPermissionState;
  }
};

// Web Audio API Synthesized Audio Chime (no external MP3 asset dependency)
export const playPushNotificationSound = (
  type: 'delivery' | 'bflv_team' | 'order' | 'promo' | 'system' | 'default' = 'default'
): void => {
  try {
    if (typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'delivery') {
      // 3-tone ascending alert chime for delivery (pleasant notification)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(739.99, now + 0.09); // F#5
      osc.frequency.setValueAtTime(880.0, now + 0.18); // A5

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'bflv_team') {
      // Warm 2-tone melodic chime for incoming team message
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(987.77, now + 0.12); // B5

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.start(now);
      osc.stop(now + 0.5);
    } else {
      // Standard notification chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(880.0, now + 0.1); // A5

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.start(now);
      osc.stop(now + 0.35);
    }

    // Clean up audio context
    setTimeout(() => {
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    }, 700);
  } catch (e) {
    // Audio autostart may be blocked before first user click
    console.debug('[PushNotificationEngine] Audio chime muted or unavailable:', e);
  }
};

// Device Vibration (mobile browsers)
export const triggerDeviceVibration = (pattern: number[] = [100, 60, 100]): void => {
  try {
    if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Vibration ignored if unsupported
  }
};

// Dispatch a native browser system notification
export const sendBrowserPushNotification = (payload: {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  onClick?: () => void;
}): boolean => {
  if (!isPushNotificationSupported()) return false;
  if (window.Notification.permission !== 'granted') return false;

  try {
    const notif = new window.Notification(payload.title, {
      body: payload.body,
      icon: payload.icon || '/favicon.ico',
      badge: payload.badge || '/favicon.ico',
      tag: payload.tag || `bflv-notif-${Date.now()}`,
      data: payload.data,
      silent: false, // system handles chime or we play Web Audio chime
    });

    if (payload.onClick) {
      notif.onclick = (e) => {
        e.preventDefault();
        window.focus();
        payload.onClick?.();
        notif.close();
      };
    }

    return true;
  } catch (err) {
    console.warn('[PushNotificationEngine] Failed to dispatch browser notification:', err);
    return false;
  }
};

// Pre-built BFLV Team message presets for real-time customer care simulation
export const BFLV_TEAM_MESSAGE_TEMPLATES = [
  {
    senderName: 'Mamadou - Superviseur BFLV',
    avatar: '👨🏽‍💼',
    text: 'Bonjour ! Nous avons synchronisé votre commande avec le livreur le plus proche pour une livraison optimale.',
  },
  {
    senderName: 'Aminata - Conciergerie BFLV',
    avatar: '👩🏾‍💼',
    text: 'Information livraison : Le livreur a récupéré votre commande bien emballée. Il arrive chez vous dans environ 12 minutes.',
  },
  {
    senderName: 'Service Qualité BFLV',
    avatar: '🛡️',
    text: 'Vérification terminée : Vos produits frais et scellés respectent tous nos critères de conformité et chaîne de froid.',
  },
  {
    senderName: 'Centre Logistique BFLV',
    avatar: '🛵',
    text: 'Votre livreur est à moins de 300 mètres de votre adresse. Merci de vous préparer pour la remise en mains propres !',
  },
  {
    senderName: 'Support BFLV Express',
    avatar: '⚡',
    text: 'Besoin d’ajouter une précision d’étage ou d’interphone ? Répondez-nous directement ici en direct !',
  },
];
