import React from 'react';

interface BFLVLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const BFLVLogo: React.FC<BFLVLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const textMap = {
    sm: 'text-base font-black',
    md: 'text-xl font-black',
    lg: 'text-2xl font-black',
    xl: 'text-3xl font-black',
  };

  const subTextMap = {
    sm: 'text-[9px]',
    md: 'text-[11px]',
    lg: 'text-xs',
    xl: 'text-sm',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Visual Emblem */}
      <div className={`relative ${sizeMap[size]} flex items-center justify-center flex-shrink-0`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-md"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="bflvOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
            <linearGradient id="bflvBagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#78350F" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>

          {/* Background Rounded Shield */}
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="24"
            fill="url(#bflvOrangeGrad)"
          />

          {/* Curved Messenger Strap */}
          <path
            d="M 12 76 C 25 35, 75 35, 88 76"
            stroke="#FEF08A"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />

          {/* Stylized Chick/Bird 'B' silhouette */}
          <circle cx="36" cy="36" r="14" fill="#FFFFFF" />
          <path d="M 24 35 L 14 38 L 24 43 Z" fill="#F59E0B" />
          <circle cx="33" cy="33" r="2.5" fill="#0F172A" />
          <circle cx="34" cy="32" r="0.9" fill="#FFFFFF" />

          {/* Delivery Bag Body */}
          <rect
            x="32"
            y="45"
            width="36"
            height="34"
            rx="7"
            fill="url(#bflvBagGrad)"
          />
          {/* Bag Handle */}
          <path
            d="M 42 45 C 42 39, 58 39, 58 45"
            stroke="#FEF08A"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Bag Clasp / Package detail */}
          <rect x="46" y="56" width="8" height="10" rx="2" fill="#F59E0B" />
          <line x1="32" y1="60" x2="68" y2="60" stroke="#9A3412" strokeWidth="2" />

          {/* Paper Airplane (Speed & Express symbol) */}
          <path
            d="M 68 20 L 86 28 L 74 36 L 73 29 Z"
            fill="#FFFFFF"
            filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.15))"
          />
          <path d="M 74 36 L 73 29 L 86 28 Z" fill="#E2E8F0" />

          {/* Star Accent (Quality & Excellence) */}
          <polygon
            points="78,10 80,14 84,15 81,18 82,22 78,20 74,22 75,18 72,15 76,14"
            fill="#FDE047"
          />
        </svg>

        {/* Pulse Indicator */}
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 border-2 border-white"></span>
        </span>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex flex-col leading-none">
          <div className={`tracking-tight flex items-baseline gap-1 text-slate-900 ${textMap[size]}`}>
            <span className="text-orange-600 font-black">BFLV</span>
            <span className="text-slate-900 font-bold">LIVRAISON</span>
          </div>
          <span className={`text-slate-500 font-semibold tracking-wide uppercase ${subTextMap[size]}`}>
            Plateforme Officielle
          </span>
        </div>
      )}
    </div>
  );
};
