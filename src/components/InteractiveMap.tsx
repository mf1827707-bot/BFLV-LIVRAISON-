import React, { useState, useEffect } from 'react';
import { OrderStatus } from '../types';
import { Store, User, Bike, Navigation, MapPin } from 'lucide-react';

interface InteractiveMapProps {
  status: OrderStatus;
  enterpriseName: string;
  clientAddress: string;
  driverName?: string;
  estimatedTime?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  status,
  enterpriseName,
  clientAddress,
  driverName = 'Livreur BFLV',
  estimatedTime = '12 min',
}) => {
  // Compute driver position along the route based on status
  // 0 = at store, 1 = at client
  const getDriverProgress = () => {
    switch (status) {
      case 'recue':
      case 'preparee':
        return 0.05;
      case 'recuperee':
        return 0.2;
      case 'en_route':
        return 0.55;
      case 'proximite':
        return 0.85;
      case 'livree':
        return 1.0;
      case 'annulee':
        return 0.0;
      default:
        return 0.5;
    }
  };

  const progress = getDriverProgress();

  // SVG coordinates: Store (80, 160) -> Client (320, 60)
  const storePos = { x: 70, y: 160 };
  const clientPos = { x: 330, y: 70 };

  // Bezier curve control points
  // P0(70, 160) -> P1(160, 200) -> P2(240, 50) -> P3(330, 70)
  const getBezierPoint = (t: number) => {
    const p0 = storePos;
    const p1 = { x: 170, y: 190 };
    const p2 = { x: 230, y: 40 };
    const p3 = clientPos;

    const cx = 3 * (p1.x - p0.x);
    const bx = 3 * (p2.x - p1.x) - cx;
    const ax = p3.x - p0.x - cx - bx;

    const cy = 3 * (p1.y - p0.y);
    const by = 3 * (p2.y - p1.y) - cy;
    const ay = p3.y - p0.y - cy - by;

    const x = ax * Math.pow(t, 3) + bx * Math.pow(t, 2) + cx * t + p0.x;
    const y = ay * Math.pow(t, 3) + by * Math.pow(t, 2) + cy * t + p0.y;

    return { x, y };
  };

  const driverPos = getBezierPoint(progress);

  return (
    <div className="relative w-full h-72 sm:h-80 bg-slate-900 rounded-3xl overflow-hidden shadow-inner border border-slate-800">
      {/* Map Grid & Road Canvas */}
      <svg
        viewBox="0 0 400 240"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        {/* Map Background with stylised streets */}
        <rect width="400" height="240" fill="#0F172A" />
        <rect width="400" height="240" fill="url(#mapGrid)" />

        {/* City Streets Network */}
        <path
          d="M -20 100 L 420 120 M 120 -20 L 140 260 M 280 -20 L 260 260 M -20 190 L 420 180 M 50 30 L 350 220"
          stroke="#1E293B"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M -20 100 L 420 120 M 120 -20 L 140 260 M 280 -20 L 260 260 M -20 190 L 420 180 M 50 30 L 350 220"
          stroke="#334155"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Water area / Coastline hint (Dakar Corniche) */}
        <path
          d="M 0 210 Q 150 180, 200 240 L 0 240 Z"
          fill="#0369A1"
          opacity="0.25"
        />

        {/* Delivery Route Path */}
        <path
          d={`M ${storePos.x} ${storePos.y} C 170 190, 230 40, ${clientPos.x} ${clientPos.y}`}
          fill="none"
          stroke="#475569"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={`M ${storePos.x} ${storePos.y} C 170 190, 230 40, ${clientPos.x} ${clientPos.y}`}
          fill="none"
          stroke="url(#routeGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="6 6"
          className="animate-pulse"
        />

        {/* Store Pin */}
        <g transform={`translate(${storePos.x - 15}, ${storePos.y - 30})`}>
          <circle cx="15" cy="15" r="14" fill="#EA580C" />
          <circle cx="15" cy="15" r="6" fill="#FFFFFF" />
          <text
            x="15"
            y="38"
            fill="#FED7AA"
            fontSize="8"
            fontWeight="bold"
            textAnchor="middle"
          >
            {enterpriseName.split(' ')[0]}
          </text>
        </g>

        {/* Client Pin */}
        <g transform={`translate(${clientPos.x - 15}, ${clientPos.y - 30})`}>
          <circle cx="15" cy="15" r="14" fill="#3B82F6" />
          <circle cx="15" cy="15" r="6" fill="#FFFFFF" />
          <text
            x="15"
            y="38"
            fill="#BFDBFE"
            fontSize="8"
            fontWeight="bold"
            textAnchor="middle"
          >
            Destination
          </text>
        </g>

        {/* Live Moving Driver Courier */}
        {status !== 'livree' && status !== 'annulee' && (
          <g
            transform={`translate(${driverPos.x - 16}, ${driverPos.y - 16})`}
            className="transition-all duration-700 ease-out"
          >
            {/* Pulsing Radar Ring */}
            <circle cx="16" cy="16" r="22" fill="#F59E0B" opacity="0.25">
              <animate
                attributeName="r"
                values="16;26;16"
                dur="2s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.4;0;0.4"
                dur="2s"
                repeatCount="indefinite"
              />
            </circle>

            {/* Courier Badge */}
            <circle cx="16" cy="16" r="14" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* Courier icon */}
            <path
              d="M 11 16 L 16 11 L 21 16 M 16 12 L 16 21"
              stroke="#0F172A"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>

      {/* Floating Info Pill on Map */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 px-3 py-1.5 rounded-full text-white text-xs font-semibold flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>GPS Live BFLV</span>
          <span className="text-slate-400">|</span>
          <span className="text-amber-400 font-bold">~{estimatedTime}</span>
        </div>

        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 px-3 py-1.5 rounded-full text-slate-200 text-xs font-medium flex items-center gap-1.5 shadow-lg">
          <Bike className="w-3.5 h-3.5 text-orange-400" />
          <span className="truncate max-w-[110px]">{driverName}</span>
        </div>
      </div>

      {/* Live status badge bottom */}
      <div className="absolute bottom-3 left-3 right-3 bg-slate-950/85 backdrop-blur-md border border-slate-800 px-3.5 py-2 rounded-2xl flex items-center justify-between text-xs text-white">
        <div className="flex items-center gap-2 truncate">
          <Navigation className="w-4 h-4 text-orange-500 animate-spin" />
          <span className="font-bold text-amber-300">
            {status === 'recue' && 'En attente de préparation'}
            {status === 'preparee' && 'En cours de préparation au magasin'}
            {status === 'recuperee' && 'Colis récupéré par le livreur'}
            {status === 'en_route' && 'Livreur en route vers votre adresse'}
            {status === 'proximite' && 'Le livreur arrive à proximité (moins de 2 min)'}
            {status === 'livree' && 'Commande livrée avec succès !'}
          </span>
        </div>
      </div>
    </div>
  );
};
