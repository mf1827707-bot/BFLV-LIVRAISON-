// Voice Assistant & Natural Language Voice Command Engine for BFLV
import { Enterprise, Product, Order } from '../types';
import { getLocalizedInstructions } from '../i18n/translations/instructionsTranslator';

export interface VoiceAssistantAction {
  type:
    | 'ADD_TO_CART'
    | 'NAVIGATE'
    | 'SEARCH'
    | 'FILTER_CATEGORY'
    | 'TRACK_ORDER'
    | 'GIFT_ORDER'
    | 'SCHEDULE_ORDER'
    | 'DRIVER_ACTION'
    | 'CALL_DESTINATAIRE'
    | 'SELLER_CONSIGNES'
    | 'SELLER_ORDERS'
    | 'SELLER_STOCK'
    | 'CALL_DRIVER'
    | 'UNLOCK_CODE'
    | 'INFO_ONLY';
  targetScreen?: string;
  payload?: any;
  speechReply: string;
  wolofReply?: string;
  actionSummary: string;
}

// Check if browser speech recognition is available
export const isSpeechRecognitionSupported = (): boolean => {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
};

// Check if speech synthesis is available
export const isSpeechSynthesisSupported = (): boolean => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

// Map language code to standard speech synthesis / recognition locale
export const getSpeechLocale = (langCode: string): string => {
  const code = (langCode || 'fr').toLowerCase().trim();
  const base = code.split('-')[0].split('_')[0];

  const speechMap: Record<string, string> = {
    fr: 'fr-FR',
    ci_fr: 'fr-FR',
    cm_fr: 'fr-FR',
    ga_fr: 'fr-FR',
    en: 'en-US',
    es: 'es-ES',
    ar: 'ar-SA',
    sa_ar: 'ar-SA',
    ary: 'ar-MA',
    dz_ar: 'ar-DZ',
    tn_ar: 'ar-TN',
    arz: 'ar-EG',
    de: 'de-DE',
    it: 'it-IT',
    pt: 'pt-PT',
    ao_pt: 'pt-PT',
    nl: 'nl-NL',
    ru: 'ru-RU',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    hi: 'hi-IN',
    bn: 'bn-BD',
    id: 'id-ID',
    vi: 'vi-VN',
    sw: 'sw-TZ',
    ha: 'ha-NG',
    wo: 'fr-SN', // Uses Wolof phonetics with French engine fallback
    bm: 'fr-FR',
    ff: 'fr-FR',
    ln: 'fr-FR',
    tw: 'en-GH',
    zu: 'en-ZA',
    am: 'am-ET',
    mg: 'fr-FR',
    rw: 'fr-FR',
    mos: 'fr-FR',
    ee: 'fr-FR',
    tr: 'tr-TR',
    el: 'el-GR',
    pl: 'pl-PL',
    sv: 'sv-SE',
    ro: 'ro-RO',
    uk: 'uk-UA',
    no: 'nb-NO',
    da: 'da-DK',
    fi: 'fi-FI',
    cs: 'cs-CZ',
    hu: 'hu-HU',
    fa: 'fa-IR',
    he: 'he-IL',
    th: 'th-TH',
  };

  return speechMap[code] || speechMap[base] || 'fr-FR';
};

// Text-to-Speech playback helper with robust multi-engine voice matching
export const speakAssistantText = (
  text: string,
  langCode: string = 'fr',
  onEnd?: () => void
) => {
  if (!isSpeechSynthesisSupported()) {
    if (onEnd) onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel(); // stop any ongoing speech

    // Clean markdown bold or icons
    const cleanText = text
      .replace(/[*_#`~[\]]/g, '')
      .replace(/[\u{1F600}-\u{1F64F}|\u{1F300}-\u{1F5FF}|\u{1F680}-\u{1F6FF}|\u{1F1E0}-\u{1F1FF}]/gu, '')
      .trim();

    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    const targetLocale = getSpeechLocale(langCode);
    utterance.lang = targetLocale;

    const pickBestVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      const primaryCode = targetLocale.split('-')[0].toLowerCase();
      const fullCode = targetLocale.toLowerCase().replace('_', '-');

      // 1. Exact locale with high quality tag
      let best = voices.find(
        v =>
          v.lang.toLowerCase().replace('_', '-') === fullCode &&
          (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Premium') || v.name.includes('Siri'))
      );

      // 2. Exact locale any engine
      if (!best) {
        best = voices.find(v => v.lang.toLowerCase().replace('_', '-') === fullCode);
      }

      // 3. Language code prefix with high quality tag
      if (!best) {
        best = voices.find(
          v =>
            v.lang.toLowerCase().startsWith(primaryCode) &&
            (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Premium') || v.name.includes('Siri'))
        );
      }

      // 4. Any voice matching language code prefix
      if (!best) {
        best = voices.find(v => v.lang.toLowerCase().startsWith(primaryCode));
      }

      if (best) {
        utterance.voice = best;
      }
    };

    pickBestVoice();

    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };

    // Ensure audio playback triggers properly
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn('Speech synthesis error:', e);
    if (onEnd) onEnd();
  }
};

export const stopAssistantSpeech = () => {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }
  }
};

// Natural language parser for Voice Commands with multilingual AI parsing
export const parseVoiceCommand = (
  transcript: string,
  context: {
    enterprises: Enterprise[];
    products: Product[];
    orders: Order[];
    selectedCity: string;
    currentUserRole?: string;
    activeLanguage?: string;
  }
): VoiceAssistantAction => {
  const lower = transcript.toLowerCase().trim();
  const lang = (context.activeLanguage || 'fr').toLowerCase().split('-')[0];
  const inst = getLocalizedInstructions(lang);

  // 1. Wolof phrases detection
  if (
    lower.includes('dama beugue') ||
    lower.includes('dama beug') ||
    lower.includes('beug na') ||
    lower.includes('tiébou') ||
    lower.includes('thiebou') ||
    lower.includes('bolou') ||
    lower.includes('sama commande') ||
    lower.includes('naka la') ||
    lower.includes('jënd') ||
    lower.includes('amoul')
  ) {
    if (lower.includes('commande') || lower.includes('thieb') || lower.includes('tiéb')) {
      const matchProduct = context.products.find(p => p.name.toLowerCase().includes('thiéb') || p.name.toLowerCase().includes('thieb'));
      return {
        type: matchProduct ? 'ADD_TO_CART' : 'SEARCH',
        payload: matchProduct ? { product: matchProduct } : { query: 'Thiéboudienne' },
        speechReply: `Wax nga dëgg ! Thiéboudienne Penda Mbaye Royal bi tek nagn ko ci sa panier. Ñi ngi koy waajal !`,
        wolofReply: `Jërajëf ! Dama tek Thiéboudienne bi ci panier bi. Mën nga ko fay ci Wave walla Orange Money.`,
        actionSummary: matchProduct ? `Plat "${matchProduct.name}" ajouté au panier via commande Wolof` : `Recherche de plats sénégalais lancée`,
      };
    }

    if (lower.includes('sama commande') || lower.includes('naka la') || lower.includes('livreur')) {
      const activeOrder = context.orders.find(o => o.status !== 'livree' && o.status !== 'annulee') || context.orders[0];
      return {
        type: 'TRACK_ORDER',
        targetScreen: 'order_tracking',
        speechReply: `Sa commande BFLV mi ngi ci yoon. Livreur bi ñëw na ci sa kër ci ay simili yu néew !`,
        wolofReply: `Livreur bi mi ngi ci yoon, yaw rek lañuy xaar ngir jox la sa colis ak sa code PIN.`,
        actionSummary: `Suivi en direct de la commande active #${activeOrder?.id || 'BFLV-824190'}`,
      };
    }
  }

  // 2. Order Tracking (Suivi colis, où est mon livreur)
  if (
    lower.includes('où est mon livreur') ||
    lower.includes('ou est mon livreur') ||
    lower.includes('suivre ma commande') ||
    lower.includes('suivi de commande') ||
    lower.includes('position livreur') ||
    lower.includes('tracking') ||
    lower.includes('where is my driver') ||
    lower.includes('track my order') ||
    lower.includes('ayna talab') ||
    lower.includes('bflv-824190')
  ) {
    const activeOrder = context.orders.find(o => o.status !== 'livree' && o.status !== 'annulee') || context.orders[0];
    const driverName = activeOrder?.driverName || 'Moussa Diop';
    const eta = activeOrder?.estimatedDeliveryTime ? `${activeOrder.estimatedDeliveryTime}` : '8 minutes';
    
    return {
      type: 'TRACK_ORDER',
      targetScreen: 'order_tracking',
      speechReply: `Votre commande #${activeOrder?.id || 'BFLV-824190'} est prise en charge par notre coursier ${driverName}. Arrivée estimée dans environ ${eta}. Consigne : ${inst.deliveryOtpInstructions}`,
      actionSummary: `Affichage du suivi GPS en direct de la commande #${activeOrder?.id || 'BFLV-824190'}`,
    };
  }

  // 3. Gift Order (Envoyer un cadeau, commander pour un proche)
  if (
    lower.includes('cadeau') ||
    lower.includes('offrir') ||
    lower.includes('surprise') ||
    lower.includes('pour ma maman') ||
    lower.includes('pour un ami') ||
    lower.includes('pour ma femme') ||
    lower.includes('gift')
  ) {
    return {
      type: 'GIFT_ORDER',
      targetScreen: 'cart',
      speechReply: `Excellente idée ! L'option **Commande Cadeau BFLV** permet de masquer les prix sur la facture, d'ajouter un mot doux et de notifier discrètement le destinataire par SMS/WhatsApp. Je vous ouvre le panier en mode Cadeau.`,
      actionSummary: `Configuration du mode Commande Cadeau & Surprise BFLV`,
    };
  }

  // 4. Scheduled Order (Programmer livraison, date et heure)
  if (
    lower.includes('programmer') ||
    lower.includes('planifier') ||
    lower.includes('demain à') ||
    lower.includes('vendredi') ||
    lower.includes('ce soir') ||
    lower.includes('anniversaire') ||
    lower.includes('schedule')
  ) {
    return {
      type: 'SCHEDULE_ORDER',
      targetScreen: 'cart',
      speechReply: `Très bien ! Vous pouvez programmer l'heure exacte de livraison sur BFLV. Votre commande sera préparée et livrée pile à l'heure convenue avec notre flotte prioritaire.`,
      actionSummary: `Activation de la livraison programmée et créneau horaire`,
    };
  }

  // 5. Product Orders (Ajouter un produit précis au panier)
  if (
    lower.includes('commande') ||
    lower.includes('acheter') ||
    lower.includes('ajoute') ||
    lower.includes('mets dans le panier') ||
    lower.includes('veux') ||
    lower.includes('order') ||
    lower.includes('buy')
  ) {
    // Search within products
    let matchProduct = context.products.find(p => lower.includes(p.name.toLowerCase()));
    
    // Category or general terms matching
    if (!matchProduct) {
      if (lower.includes('pain') || lower.includes('baguette') || lower.includes('croissant')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('boulangerie') || p.name.toLowerCase().includes('baguette') || p.name.toLowerCase().includes('pain'));
      } else if (lower.includes('pizza') || lower.includes('burger') || lower.includes('chawarma') || lower.includes('yassa')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('restaurant') || p.category?.toLowerCase().includes('alimentation') || p.name.toLowerCase().includes('pizza') || p.name.toLowerCase().includes('yassa'));
      } else if (lower.includes('ciment') || lower.includes('peinture') || lower.includes('marteau') || lower.includes('fer')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('quincaillerie') || p.name.toLowerCase().includes('ciment'));
      } else if (lower.includes('telephone') || lower.includes('iphone') || lower.includes('ordinateur') || lower.includes('samsung')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('tech') || p.name.toLowerCase().includes('smartphone') || p.name.toLowerCase().includes('iphone'));
      } else if (lower.includes('huile') || lower.includes('pneu') || lower.includes('batterie')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('auto') || p.name.toLowerCase().includes('huile'));
      } else if (lower.includes('vache') || lower.includes('boeuf') || lower.includes('bœuf') || lower.includes('mouton') || lower.includes('chevre') || lower.includes('chèvre') || lower.includes('poulet') || lower.includes('poussin')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('vivant') || p.category?.toLowerCase().includes('animaux') || p.name.toLowerCase().includes('bœuf') || p.name.toLowerCase().includes('boeuf') || p.name.toLowerCase().includes('mouton') || p.name.toLowerCase().includes('vache') || p.name.toLowerCase().includes('poulet'));
      } else if (lower.includes('arbre') || lower.includes('manguier') || lower.includes('citronnier') || lower.includes('pommier') || lower.includes('fleur') || lower.includes('pot') || lower.includes('plante')) {
        matchProduct = context.products.find(p => p.category?.toLowerCase().includes('pot') || p.category?.toLowerCase().includes('arbre') || p.category?.toLowerCase().includes('fleur') || p.name.toLowerCase().includes('manguier') || p.name.toLowerCase().includes('citronnier') || p.name.toLowerCase().includes('pommier'));
      }
    }

    if (matchProduct) {
      return {
        type: 'ADD_TO_CART',
        payload: { product: matchProduct },
        speechReply: `J'ai ajouté « ${matchProduct.name} » (${matchProduct.price.toLocaleString()} FCFA) à votre panier. Vous pouvez finaliser ou continuer vos achats.`,
        actionSummary: `Produit "${matchProduct.name}" ajouté avec succès au panier`,
      };
    }
  }

  // 6. Navigation to specific areas (Cart, Wallet, BFLV+, Profile, Tracking)
  if (lower.includes('panier') || lower.includes('cart') || lower.includes('mon panier')) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'cart',
      speechReply: `Voici votre panier BFLV. Vous pouvez vérifier vos articles, appliquer un code promo ou valider la livraison.`,
      actionSummary: `Ouverture de l'écran Panier`,
    };
  }

  if (lower.includes('portefeuille') || lower.includes('solde') || lower.includes('wallet') || lower.includes('bflv pay') || lower.includes('wave') || lower.includes('orange money')) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'wallet',
      speechReply: `Je vous ouvre votre portefeuille BFLV Pay avec vos soldes et recharges mobiles sécurisées.`,
      actionSummary: `Ouverture du Portefeuille BFLV Pay`,
    };
  }

  if (lower.includes('bflv+') || lower.includes('bflv plus') || lower.includes('abonnement')) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'bflv_plus',
      speechReply: `Accès au Pass BFLV+ : bénéficiez de livraisons gratuites illimitées et de cashbacks prioritaires.`,
      actionSummary: `Ouverture de l'offre BFLV+`,
    };
  }

  if (lower.includes('réseau') || lower.includes('reseau') || lower.includes('hub logistique') || lower.includes('carte')) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'logistics_network',
      speechReply: `Voici la cartographie en direct des hubs logistiques, stations relais et points relais BFLV.`,
      actionSummary: `Ouverture du Réseau Logistique BFLV`,
    };
  }

  // 7. Merchant & Seller Space Commands (Vendeurs & Commerçants)
  if (
    lower.includes('consigne') ||
    lower.includes('emballage') ||
    lower.includes('consignes de préparation') ||
    lower.includes('comment emballer') ||
    lower.includes('préparation vendeur') ||
    lower.includes('packaging')
  ) {
    return {
      type: 'SELLER_CONSIGNES',
      targetScreen: 'enterprise_space',
      speechReply: `Consignes Vendeur BFLV : ${inst.packagingDefault} Emballez soigneusement, apposez le bordereau BFLV et confirmez la mise à disposition dès que le colis est scellé.`,
      wolofReply: `Ndax am nga xam-xam ci waajal commande bi ? Teeyal sa colis bu baax, def ko ci emballage bu pro te xaar livreur bi mu ñëw jël ko.`,
      actionSummary: `Affichage des consignes de préparation et d'emballage vendeur`,
    };
  }

  if (
    lower.includes('commandes reçues') ||
    lower.includes('mes commandes vendeur') ||
    lower.includes('commandes en attente') ||
    lower.includes('nouvelle commande') ||
    lower.includes('valider la commande')
  ) {
    return {
      type: 'SELLER_ORDERS',
      targetScreen: 'enterprise_space',
      speechReply: `Voici la liste de vos commandes clients actives sur BFLV. Vous pouvez accepter la commande, notifier le temps de préparation et suivre le coursier assigné.`,
      wolofReply: `Seetal sa commandes yi ñu la jox ci BFLV. Mën nga ko nangu walla nga waajal ko léegi léegi.`,
      actionSummary: `Accès au tableau de bord des commandes vendeurs`,
    };
  }

  if (
    lower.includes('stock') ||
    lower.includes('mes produits') ||
    lower.includes('ajouter un produit') ||
    lower.includes('inventaire') ||
    lower.includes('catalogue') ||
    lower.includes('prix produit')
  ) {
    return {
      type: 'SELLER_STOCK',
      targetScreen: 'enterprise_add_products',
      speechReply: `Je vous ouvre l'interface de gestion de catalogue. Vous pouvez ajouter un nouveau produit avec photo, modifier vos stocks en temps réel et ajuster vos tarifs.`,
      actionSummary: `Accès à la gestion des produits et stocks boutique`,
    };
  }

  if (
    lower.includes('appeler le livreur') ||
    lower.includes('contacter le coursier') ||
    lower.includes('joindre le coursier') ||
    lower.includes('où est le coursier') ||
    lower.includes('appeler coursier')
  ) {
    return {
      type: 'CALL_DRIVER',
      targetScreen: 'order_tracking',
      speechReply: `Mise en relation directe et sécurisée avec le coursier BFLV assigné à votre commande. Le coursier est en route vers votre boutique.`,
      actionSummary: `Mise en relation téléphonique / chat avec le livreur assigné`,
    };
  }

  if (
    lower.includes('espace vendeur') ||
    lower.includes('espace commerçant') ||
    lower.includes('espace entreprise') ||
    lower.includes('merchant space') ||
    lower.includes('boutique') ||
    lower.includes('mon magasin')
  ) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'enterprise_space',
      speechReply: `Je vous dirige vers l'Espace Entreprise & Commerce pour gérer vos produits, stocks, consignes d'emballage et commandes.`,
      actionSummary: `Accès à l'Espace Commerce & Entreprise`,
    };
  }

  if (
    lower.includes('espace livreur') ||
    lower.includes('mode livreur') ||
    lower.includes('cockpit coursier') ||
    lower.includes('driver space')
  ) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'driver_space',
      speechReply: `Je vous bascule sur le cockpit Livreur Professionnel avec mode mains-libres et validation PIN.`,
      actionSummary: `Accès à l'Espace Livreur Professionnel`,
    };
  }

  // 8. Driver Hands-Free Voice Commands
  if (
    lower.includes('appeler le client') ||
    lower.includes('contacter destinataire') ||
    lower.includes('joindre destinataire') ||
    lower.includes('appelle le destinataire')
  ) {
    return {
      type: 'CALL_DESTINATAIRE',
      speechReply: `Numérotation sécurisée en cours avec le destinataire de la commande... Restez prudent sur la route.`,
      actionSummary: `Appel mains-libres du destinataire déclenché`,
    };
  }

  if (
    lower.includes('valider livraison') ||
    lower.includes('confirmer remise') ||
    lower.includes('colis livré') ||
    lower.includes('code pin') ||
    lower.includes('otp')
  ) {
    return {
      type: 'DRIVER_ACTION',
      speechReply: `Validation de la livraison : ${inst.deliveryOtpInstructions}. Assurez-vous d'avoir vérifié le code PIN sécurisé avant de clôturer la course.`,
      actionSummary: `Vérification du code PIN et clôture de course sécurisée`,
    };
  }

  // 9. Secret Work Code & Sponsor Voice Prompt
  if (
    lower.includes('code secret') ||
    lower.includes('code d\'ouvrage') ||
    lower.includes('3437') ||
    lower.includes('sponsor') ||
    lower.includes('ouvrage')
  ) {
    return {
      type: 'NAVIGATE',
      targetScreen: 'sponsor_hub',
      speechReply: `Le code d'ouvrage maître BFLV@3437 et les codes affiliés sont gérés dans le Hub Sponsor BFLV. Je vous y emmène immédiatement.`,
      actionSummary: `Accès au Hub Sponsor & Codes d'Ouvrage`,
    };
  }

  // 10. Arabic natural language matches
  if (
    lower.includes('طلب') ||
    lower.includes('مطعم') ||
    lower.includes('توصيل') ||
    lower.includes('أين السائق') ||
    lower.includes('اين السائق') ||
    lower.includes('طعام') ||
    lower.includes('شراء')
  ) {
    if (lower.includes('سائق') || lower.includes('تتبع') || lower.includes('أين')) {
      return {
        type: 'TRACK_ORDER',
        targetScreen: 'order_tracking',
        speechReply: `طلبك قيد التوصيل الآن مع سائق BFLV. يمكنك تتبع المسار مباشرة على الخريطة.`,
        actionSummary: `تتبع الطلب والسائق عبر الخريطة المباشرة`,
      };
    }

    return {
      type: 'NAVIGATE',
      targetScreen: 'cart',
      speechReply: `تم استقبال طلبك بنجاح. نوفر لك خدمة التوصيل السريع عبر شبكة BFLV في كافة المدن والمناطق.`,
      actionSummary: `عرض السلة وتأكيد الطلب باللغة العربية`,
    };
  }

  // 11. Japanese natural language matches (日本語 🇯🇵)
  if (
    lower.includes('注文') ||
    lower.includes('配達') ||
    lower.includes('追跡') ||
    lower.includes('ドライバー') ||
    lower.includes('カート') ||
    lower.includes('パン') ||
    lower.includes('店舗') ||
    lower.includes('お店') ||
    lang === 'ja'
  ) {
    if (lower.includes('追跡') || lower.includes('ドライバー') || lower.includes('どこ')) {
      return {
        type: 'TRACK_ORDER',
        targetScreen: 'order_tracking',
        speechReply: `ご注文の配送状況をお調べしました。現在BFLV専任ドライバーがリアルタイムでお届け先へ向かっています。`,
        actionSummary: `リアルタイムGPS注文追跡を表示`,
      };
    }

    if (lower.includes('カート') || lower.includes('支払') || lower.includes('決済')) {
      return {
        type: 'NAVIGATE',
        targetScreen: 'cart',
        speechReply: `ショッピングカートをご案内します。送料無料特典やプロモコードもご利用いただけます。`,
        actionSummary: `カート画面へ移動`,
      };
    }

    if (lower.includes('店舗') || lower.includes('加盟店') || lower.includes('出品')) {
      return {
        type: 'NAVIGATE',
        targetScreen: 'enterprise_space',
        speechReply: `加盟店・出店企業ダッシュボードへご案内します。商品の在庫管理や注文の受付を行えます。`,
        actionSummary: `加盟店スペースへ移動`,
      };
    }
  }

  // 12. Chinese natural language matches (中文 🇨🇳)
  if (
    lower.includes('订单') ||
    lower.includes('外卖') ||
    lower.includes('配送') ||
    lower.includes('骑手') ||
    lower.includes('购物车') ||
    lower.includes('追踪') ||
    lower.includes('商家') ||
    lower.includes('买') ||
    lang === 'zh'
  ) {
    if (lower.includes('追踪') || lower.includes('骑手') || lower.includes('到哪')) {
      return {
        type: 'TRACK_ORDER',
        targetScreen: 'order_tracking',
        speechReply: `正在为您查询订单。BFLV专属认证骑手正在为您急速配送，请留意收货。`,
        actionSummary: `打开实时GPS订单追踪`,
      };
    }

    if (lower.includes('购物车') || lower.includes('结账') || lower.includes('付款')) {
      return {
        type: 'NAVIGATE',
        targetScreen: 'cart',
        speechReply: `已为您打开购物车，您可以核对商品并选择快速支付方式。`,
        actionSummary: `进入购物车与结账页面`,
      };
    }

    if (lower.includes('商家') || lower.includes('店铺') || lower.includes('备货')) {
      return {
        type: 'NAVIGATE',
        targetScreen: 'enterprise_space',
        speechReply: `为您跳转至商家与企业管理后台，可实时管理商品与调度骑手。`,
        actionSummary: `进入企业管理后台`,
      };
    }
  }

  // 13. Korean natural language matches (한국어 🇰🇷)
  if (
    lower.includes('주문') ||
    lower.includes('배달') ||
    lower.includes('배송') ||
    lower.includes('라이더') ||
    lower.includes('장바구니') ||
    lower.includes('추적') ||
    lower.includes('매장') ||
    lang === 'ko'
  ) {
    if (lower.includes('추적') || lower.includes('라이더') || lower.includes('어디')) {
      return {
        type: 'TRACK_ORDER',
        targetScreen: 'order_tracking',
        speechReply: `주문 배송 상태를 확인했습니다. BFLV 전담 라이더가 안전하게 배송 중입니다.`,
        actionSummary: `실시간 GPS 배송 추적 화면으로 이동`,
      };
    }

    if (lower.includes('장바구니') || lower.includes('결제')) {
      return {
        type: 'NAVIGATE',
        targetScreen: 'cart',
        speechReply: `장바구니로 이동합니다. 주문 내역을 확인하고 결제를 진행하세요.`,
        actionSummary: `장바구니 화면으로 이동`,
      };
    }

    if (lower.includes('매장') || lower.includes('가맹점') || lower.includes('판매자')) {
      return {
        type: 'NAVIGATE',
        targetScreen: 'enterprise_space',
        speechReply: `가맹점 및 입점기업 관리자 공간으로 이동합니다.`,
        actionSummary: `가맹점 관리자 공간으로 이동`,
      };
    }
  }

  // 14. Generic intelligent search fallback
  const genericReply = lang === 'ja'
    ? `「${transcript}」のご要望を承りました。BFLVで検索を実行します。`
    : lang === 'zh'
    ? `已收到您的指令：“${transcript}”，正在为您进行全平台智能检索！`
    : lang === 'ko'
    ? `요청하신 "${transcript}" 내용을 확인했습니다. 스마트 검색을 실행합니다.`
    : `J'ai bien compris votre demande : « ${transcript} ». Je lance la recherche intelligente sur BFLV à ${context.selectedCity} !`;

  return {
    type: 'SEARCH',
    payload: { query: transcript },
    speechReply: genericReply,
    actionSummary: `Recherche vocale intelligente : "${transcript}"`,
  };
};

/**
 * Speaks an authentic welcome announcement in the user's selected native language
 */
export const announceLanguageSwitch = (langCode: string) => {
  const rawCode = (langCode || 'fr').toLowerCase().trim();
  const code = rawCode.split('-')[0].split('_')[0];
  
  const announcements: Record<string, string> = {
    // East Asia
    ja: 'BFLVへようこそ。言語を日本語に切り替えました。すべてのメニューと案内を日本語でご利用いただけます。',
    zh: '欢迎使用BFLV即时配送平台。已为您切换为简体中文，平台所有功能与指引已同步生效。',
    ko: 'BFLV 딜리버리에 오신 것을 환영합니다. 한국어로 변경되었습니다. 모든 기능과 안내를 한국어로 제공합니다.',
    
    // Europe & Americas
    fr: 'Bienvenue sur BFLV. La langue a été mise à jour en français.',
    en: 'Welcome to BFLV Delivery. Language successfully set to English.',
    es: 'Bienvenido a BFLV Delivery. El idioma se ha configurado en español.',
    pt: 'Bem-vindo ao BFLV Entregas. O idioma foi atualizado para português.',
    de: 'Willkommen bei BFLV. Die Sprache wurde auf Deutsch eingestellt.',
    it: 'Benvenuto su BFLV Consegne. La lingua è stata impostata in italiano.',
    nl: 'Welkom bij BFLV Bezorging. De taal is succesvol ingesteld op het Nederlands.',
    ru: 'Добро пожаловать в BFLV Доставка. Язык успешно переключен на русский.',
    tr: 'BFLV Teslimat\'a hoş geldiniz. Dil başarıyla Türkçe olarak ayarlandı.',
    el: 'Καλώς ήρθατε στο BFLV Delivery. Η γλώσσα άλλαξε στα ελληνικά.',
    fi: 'Tervetuloa BFLV Toimitukseen. Kieleksi on valittu suomi.',
    cs: 'Vítejte v BFLV Doručení. Jazyk byl úspěšně nastaven na češtinu.',
    hu: 'Üdvözöljük a BFLV Kiszállításban. A nyelv sikeresen magyarra lett állítva.',
    ro: 'Bine ați venit la BFLV Livrare. Limba a fost setată în română.',
    pl: 'Witamy w BFLV Dostawa. Język został pomyślnie zmieniony na polski.',
    sv: 'Välkommen till BFLV Leverans. Språket har ändrats till svenska.',
    uk: 'Ласкаво просимо до BFLV Доставка. Мову успішно змінено на українську.',
    no: 'Velkommen til BFLV Levering. Språket er endret til norsk.',
    da: 'Velkommen til BFLV Levering. Sproget er indstillet til dansk.',

    // Asia & Middle East
    ar: 'مرحبًا بكم في منصة BFLV للتوصيل. تم تعيين اللغة العربية بنجاح.',
    hi: 'BFLV डिलीवरी में आपका स्वागत है। भाषा सफलतापूर्वक हिंदी में सेट कर दी गई है।',
    bn: 'BFLV ডেলিভারিতে স্বাগতম। ভাষা সফলভাবে বাংলায় সেট করা হয়েছে।',
    id: 'Selamat datang di BFLV Delivery. Bahasa berhasil diubah ke Bahasa Indonesia.',
    vi: 'Chào mừng bạn đến với BFLV Delivery. Ngôn ngữ đã được chuyển sang Tiếng Việt.',
    fa: 'به سامانه BFLV خوش آمدید. زبان به فارسی تغییر یافت.',
    he: 'ברוכים הבאים למשלוחי BFLV. השפה עודכנה בהצלחה.',
    th: 'ยินดีต้อนรับสู่ BFLV Delivery ภาษาได้เปลี่ยนเป็นภาษาไทยเรียบร้อยแล้ว',

    // Africa & Partner Dialects
    wo: 'Dalal ak jàmm ci BFLV. Denc nañu làkku Wolof bu baax.',
    sw: 'Karibu BFLV. Lugha imewekwa kuwa Kiswahili.',
    ha: 'Barka da zuwa BFLV. An saita yaren zuwa Hausa.',
    bm: 'I bisimila BFLV Delivery la. Bamanankan dencna.',
    ff: 'Bismilla mon e BFLV Neldal. Ɗemngal waylaama e Fulfulde.',
    ln: 'Boyei bolamu na BFLV Delivery. Monɔkɔ ebongwani na Lingála.',
    tw: 'Akwaaba to BFLV Delivery. Yɛasesa kasa no akɔ Twi mu.',
    zu: 'Siyakwamukela ku-BFLV Delivery. Ulimi selushintshiwe lwaba isiZulu.',
    am: 'ወደ BFLV እንኳን በደህና መጡ። ቋንቋው ወደ አማርኛ ተቀይሯል።',
    mg: 'Tongasoa eto amin\'ny BFLV. Voasafidy ny teny Malagasy.',
    rw: 'Murakaza neza kuri BFLV. Ururimi rwahinduwe mu Kinyarwanda.',
    mos: 'Ne y waongo BFLV nengẽ. Gomde lebgna Mooré.',
    ee: 'Woezɔ yi BFLV gbo. Gbe trɔ va Eʋegbe me.',
  };

  const textToSpeak = announcements[code] || announcements[rawCode] || announcements['fr'];
  speakAssistantText(textToSpeak, langCode);
};
