import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import {
  Sun,
  Moon,
  Globe,
  Crosshair,
  Compass,
  Maximize2,
  Minimize2,
  Sparkles,
  MapPin,
  CheckCircle,
  Navigation,
  Clock,
  ChevronRight,
  Store,
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { SmartSearchResult, calculateDistanceKm, formatDistance } from '../utils/smartSearchAndEta';
import { Product } from '../types';

export type SearchMapStyleMode = 'clair' | 'sombre' | 'realiste';

interface LiveSearchGpsMapProps {
  clientCoords: { lat: number; lng: number };
  clientAddressLabel?: string;
  results: SmartSearchResult[];
  searchQuery: string;
  searchMode: 'single_closest' | 'neighborhood_all' | 'category' | 'general';
  isSingleClosestIntent: boolean;
  currencySymbol: string;
  onSelectEnterprise: (enterpriseId: string) => void;
  onDirectOrder?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onSearchChange?: (query: string) => void;
}

// Category Icons & Color Mapping
const CATEGORY_MAP_STYLES: Record<string, { emoji: string; bg: string; border: string }> = {
  boulangerie: { emoji: '🥖', bg: '#d97706', border: '#b45309' },
  restaurant: { emoji: '🍽️', bg: '#ea580c', border: '#c2410c' },
  metaux_quincaillerie: { emoji: '🔨', bg: '#475569', border: '#334155' },
  epicerie: { emoji: '🛒', bg: '#059669', border: '#047857' },
  marche: { emoji: '🍎', bg: '#16a34a', border: '#15803d' },
  tech_materiel: { emoji: '📱', bg: '#2563eb', border: '#1d4ed8' },
  automobile_pieces: { emoji: '🚗', bg: '#7c3aed', border: '#6d28d9' },
  station_essence: { emoji: '⛽', bg: '#dc2626', border: '#b91c1c' },
  mode: { emoji: '👗', bg: '#db2777', border: '#be185d' },
  autre: { emoji: '🏪', bg: '#ea580c', border: '#c2410c' },
};

export const LiveSearchGpsMap: React.FC<LiveSearchGpsMapProps> = ({
  clientCoords,
  clientAddressLabel = 'Votre position GPS',
  results,
  searchQuery,
  searchMode,
  isSingleClosestIntent,
  currencySymbol,
  onSelectEnterprise,
  onDirectOrder,
  onAddToCart,
  onSearchChange,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);

  const [mapMode, setMapMode] = useState<SearchMapStyleMode>('clair');
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Single closest override toggle
  const [forceSingleClosest, setForceSingleClosest] = useState<boolean>(isSingleClosestIntent);
  const [selectedResultId, setSelectedResultId] = useState<string | null>(
    results.length > 0 ? results[0].enterprise.id : null
  );

  // Sync state when parent search intent changes
  useEffect(() => {
    setForceSingleClosest(isSingleClosestIntent);
    if (results.length > 0) {
      setSelectedResultId(results[0].enterprise.id);
    }
  }, [isSingleClosestIntent, results]);

  // Determine active displayed results (either single closest or all matching)
  const displayedResults = useMemo(() => {
    if (forceSingleClosest && results.length > 0) {
      return [results[0]];
    }
    return results;
  }, [forceSingleClosest, results]);

  const activeHighlightedResult = useMemo(() => {
    if (selectedResultId) {
      const found = results.find((r) => r.enterprise.id === selectedResultId);
      if (found) return found;
    }
    return results.length > 0 ? results[0] : null;
  }, [selectedResultId, results]);

  // Tile Providers
  const mapTileProviders: Record<SearchMapStyleMode, { url: string; attribution: string; maxZoom: number }> = {
    clair: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap contributors & BFLV Navigation',
      maxZoom: 19,
    },
    sombre: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; CartoDB Dark Matter & BFLV Maps',
      maxZoom: 19,
    },
    realiste: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri World Imagery Photorealistic Satellite',
      maxZoom: 19,
    },
  };

  // Initialize and update map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create map instance if not exists
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [clientCoords.lat, clientCoords.lng],
        zoom: 14,
        zoomControl: false,
      });

      const initialTile = L.tileLayer(mapTileProviders[mapMode].url, {
        attribution: mapTileProviders[mapMode].attribution,
        maxZoom: mapTileProviders[mapMode].maxZoom,
      }).addTo(map);

      tileLayerRef.current = initialTile;

      const layerGroup = L.layerGroup().addTo(map);
      markersLayerGroupRef.current = layerGroup;

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    if (!map) return;

    // Trigger invalidateSize to prevent grey tiles when tab switches
    setTimeout(() => {
      map.invalidateSize();
    }, 50);
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    // Update tile layer if changed
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      const newTile = L.tileLayer(mapTileProviders[mapMode].url, {
        attribution: mapTileProviders[mapMode].attribution,
        maxZoom: mapTileProviders[mapMode].maxZoom,
      }).addTo(map);
      tileLayerRef.current = newTile;
    }

    // Clear previous markers & polylines
    if (markersLayerGroupRef.current) {
      markersLayerGroupRef.current.clearLayers();
    }
    if (routePolylineRef.current) {
      map.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }

    const boundsPoints: L.LatLngExpression[] = [[clientCoords.lat, clientCoords.lng]];

    // 1. Add Client GPS Pin
    const clientDivIcon = L.divIcon({
      className: 'bflv-client-gps-pin',
      html: `
        <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 44px; height: 44px; background-color: rgba(59, 130, 246, 0.35); border-radius: 50%; animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #2563eb, #1d4ed8); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 16px; border: 3px solid white; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.5);">
            📍
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });

    const clientMarker = L.marker([clientCoords.lat, clientCoords.lng], { icon: clientDivIcon })
      .bindPopup(
        `<div style="font-family: sans-serif; padding: 4px; font-size: 12px; font-weight: bold; color: #1e293b;">
          📍 <strong>Votre position GPS</strong><br/>
          <span style="font-size: 11px; color: #64748b;">${clientAddressLabel}</span>
        </div>`
      );

    markersLayerGroupRef.current?.addLayer(clientMarker);

    // 2. Add Merchant Pins
    displayedResults.forEach((res, index) => {
      const ent = res.enterprise;
      const isClosest = index === 0 && results.length > 0;
      const isSelected = selectedResultId === ent.id;
      const style = CATEGORY_MAP_STYLES[ent.category] || CATEGORY_MAP_STYLES.autre;

      boundsPoints.push([ent.coordinates.lat, ent.coordinates.lng]);

      const pinSize = isClosest || isSelected ? 46 : 38;
      const merchantDivIcon = L.divIcon({
        className: `bflv-merchant-pin-${ent.id}`,
        html: `
          <div style="position: relative; cursor: pointer; transition: transform 0.2s ease;">
            ${
              isClosest
                ? `<div style="position: absolute; -top: 14px; left: 50%; transform: translateX(-50%); background: #ea580c; color: white; font-size: 9px; font-weight: 900; padding: 1px 6px; border-radius: 9999px; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.3); border: 1.5px solid white; z-index: 10;">
                    ⭐ PLUS PROCHE
                  </div>`
                : ''
            }
            <div style="
              width: ${pinSize}px;
              height: ${pinSize}px;
              background-color: ${isSelected ? '#f97316' : style.bg};
              border: 3px solid ${isSelected ? '#ffffff' : '#ffffff'};
              border-radius: 14px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: ${isClosest || isSelected ? '20px' : '17px'};
              color: white;
              box-shadow: 0 6px 16px rgba(0,0,0,0.35);
              transform: ${isSelected ? 'scale(1.15)' : 'scale(1)'};
            ">
              ${style.emoji}
            </div>
            <div style="
              position: absolute;
              bottom: -6px;
              left: 50%;
              transform: translateX(-50%);
              width: 0;
              height: 0;
              border-left: 6px solid transparent;
              border-right: 6px solid transparent;
              border-top: 6px solid ${isSelected ? '#f97316' : style.bg};
            "></div>
          </div>
        `,
        iconSize: [pinSize, pinSize + 8],
        iconAnchor: [pinSize / 2, pinSize + 8],
      });

      const merchantMarker = L.marker([ent.coordinates.lat, ent.coordinates.lng], { icon: merchantDivIcon });

      // Rich popup
      const popupHtml = `
        <div style="font-family: sans-serif; width: 230px; padding: 2px;">
          <div style="position: relative; height: 90px; border-radius: 10px; overflow: hidden; margin-bottom: 8px;">
            <img src="${ent.coverImage}" alt="${ent.name}" style="width: 100%; height: 100%; object-fit: cover;" />
            <div style="position: absolute; top: 6px; right: 6px; background: rgba(0,0,0,0.75); color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 6px;">
              ⚡ ${res.estimatedDeliveryMin}
            </div>
          </div>
          <div style="font-size: 13px; font-weight: 800; color: #0f172a; line-height: 1.2; margin-bottom: 4px;">
            ${ent.name}
          </div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">
            📍 ${ent.district} • <strong>${res.distanceFormatted}</strong>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; font-size: 11px;">
            <span style="color: #ea580c; font-weight: bold;">⭐ ${ent.rating} (${ent.reviewCount})</span>
            <span style="background: #ecfdf5; color: #065f46; font-weight: bold; padding: 1px 6px; border-radius: 4px; border: 1px solid #a7f3d0;">
              ${ent.isOpen ? 'Ouvert' : 'Fermé'}
            </span>
          </div>
          <button id="bflv-popup-btn-${ent.id}" style="
            width: 100%;
            background: #ea580c;
            color: white;
            border: none;
            padding: 7px 10px;
            border-radius: 10px;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
          ">
            Visiter la boutique & Commander ➔
          </button>
        </div>
      `;

      merchantMarker.bindPopup(popupHtml);

      merchantMarker.on('click', () => {
        setSelectedResultId(ent.id);
      });

      merchantMarker.on('popupopen', () => {
        const btn = document.getElementById(`bflv-popup-btn-${ent.id}`);
        if (btn) {
          btn.onclick = () => {
            onSelectEnterprise(ent.id);
          };
        }
      });

      markersLayerGroupRef.current?.addLayer(merchantMarker);
    });

    // 3. Draw Route Polyline from Client GPS to the Selected/Closest Merchant
    if (activeHighlightedResult) {
      const targetCoords = activeHighlightedResult.enterprise.coordinates;
      const polyline = L.polyline(
        [
          [clientCoords.lat, clientCoords.lng],
          [targetCoords.lat, targetCoords.lng],
        ],
        {
          color: '#f97316',
          weight: 4,
          dashArray: '8, 8',
          opacity: 0.85,
        }
      ).addTo(map);

      routePolylineRef.current = polyline;
    }

    // 4. Fit bounds to comfortably frame Client and Merchants
    if (boundsPoints.length > 1) {
      const bounds = L.latLngBounds(boundsPoints);
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
    } else {
      map.setView([clientCoords.lat, clientCoords.lng], 15);
    }
  }, [clientCoords, displayedResults, mapMode, selectedResultId, activeHighlightedResult, clientAddressLabel, onSelectEnterprise, results]);

  // Recenter on Client
  const handleRecenterClient = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([clientCoords.lat, clientCoords.lng], 15, { duration: 1 });
    }
  };

  // Recenter on Closest Merchant
  const handleRecenterClosest = () => {
    if (results.length > 0 && mapInstanceRef.current) {
      const closest = results[0].enterprise.coordinates;
      mapInstanceRef.current.flyTo([closest.lat, closest.lng], 16, { duration: 1 });
      setSelectedResultId(results[0].enterprise.id);
    }
  };

  // Fit all results
  const handleFitAll = () => {
    if (mapInstanceRef.current && results.length > 0) {
      const points: L.LatLngExpression[] = [
        [clientCoords.lat, clientCoords.lng],
        ...results.map((r) => [r.enterprise.coordinates.lat, r.enterprise.coordinates.lng] as L.LatLngExpression),
      ];
      mapInstanceRef.current.fitBounds(L.latLngBounds(points), { padding: [50, 50] });
    }
  };

  // Open external directions on Google Maps
  const handleOpenGoogleMapsRoute = (targetCoords: { lat: number; lng: number }) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${clientCoords.lat},${clientCoords.lng}&destination=${targetCoords.lat},${targetCoords.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden border-2 border-slate-200/90 shadow-xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none' : 'h-[440px] sm:h-[500px]'
      }`}
    >
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full bg-slate-900" />

      {/* TOP FLOATING HUD RIBBON */}
      <div className="absolute top-3 left-3 right-3 z-400 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Search Intent Title & Status Badge */}
        <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md text-white px-3.5 py-2 rounded-2xl border border-slate-700/80 shadow-lg flex items-center gap-2 max-w-full">
          <Sparkles className="w-4 h-4 text-orange-400 flex-shrink-0 animate-pulse" />
          <div className="text-xs">
            <div className="font-black text-slate-100 flex items-center gap-1.5 truncate">
              {forceSingleClosest ? (
                <>
                  <span className="text-orange-400">🎯 Mode « Plus proche » activé</span>
                  <span className="text-[10px] bg-orange-600/60 px-1.5 py-0.5 rounded text-white font-bold">1 résultat</span>
                </>
              ) : (
                <>
                  <span className="text-emerald-400">🏘️ Tous les commerces du quartier</span>
                  <span className="text-[10px] bg-emerald-600/60 px-1.5 py-0.5 rounded text-white font-bold">
                    {displayedResults.length} trouvés
                  </span>
                </>
              )}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {searchQuery ? `Recherche : « ${searchQuery} »` : 'Localisation GPS & Commerces agréés'}
            </div>
          </div>
        </div>

        {/* Action Controls & Map Style Selector */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/80 shadow-lg">
          {/* Toggle Single Closest vs All Neighborhood */}
          <button
            type="button"
            onClick={() => setForceSingleClosest(!forceSingleClosest)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer flex items-center gap-1 ${
              forceSingleClosest
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title="Basculer entre le plus proche uniquement et tous les commerces"
          >
            {forceSingleClosest ? '🎯 Le plus proche' : `🏘️ Tous (${results.length})`}
          </button>

          <div className="w-px h-5 bg-slate-700 mx-0.5" />

          {/* Map Layer Mode */}
          <button
            type="button"
            onClick={() => setMapMode('clair')}
            className={`p-1.5 rounded-xl text-xs font-bold transition-all ${
              mapMode === 'clair' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Carte Mode Clair"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMapMode('sombre')}
            className={`p-1.5 rounded-xl text-xs font-bold transition-all ${
              mapMode === 'sombre' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Carte Mode Sombre"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMapMode('realiste')}
            className={`p-1.5 rounded-xl text-xs font-bold transition-all ${
              mapMode === 'realiste' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Vue Satellite Photographique"
          >
            <Globe className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-5 bg-slate-700 mx-0.5" />

          {/* Recenter Client GPS */}
          <button
            type="button"
            onClick={handleRecenterClient}
            className="p-1.5 rounded-xl bg-slate-800 text-blue-400 hover:bg-blue-600 hover:text-white transition-colors"
            title="Centrer sur ma position GPS"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>

          {/* Fit All */}
          <button
            type="button"
            onClick={handleFitAll}
            className="p-1.5 rounded-xl bg-slate-800 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-colors"
            title="Voir tous les commerces"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
            title={isFullscreen ? 'Quitter plein écran' : 'Plein écran'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* BOTTOM FLOATING MERCHANT DETAIL CARD (HUD) */}
      {activeHighlightedResult && (
        <div className="absolute bottom-3 left-3 right-3 z-400 pointer-events-none">
          <div className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-slate-200/90 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 max-w-2xl mx-auto">
            {/* Merchant Info */}
            <div
              className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
              onClick={() => onSelectEnterprise(activeHighlightedResult.enterprise.id)}
            >
              <img
                src={activeHighlightedResult.enterprise.logo}
                alt={activeHighlightedResult.enterprise.name}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-xs flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-orange-100 text-orange-800 rounded-md">
                    {activeHighlightedResult.enterprise.categoryLabel || 'Commerce'}
                  </span>
                  <span className="text-xs text-slate-500 font-bold">
                    ⭐ {activeHighlightedResult.enterprise.rating}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {activeHighlightedResult.enterprise.name}
                </h4>
                <div className="text-[11px] text-slate-500 flex items-center gap-2">
                  <span className="font-black text-orange-600">
                    📍 {activeHighlightedResult.distanceFormatted}
                  </span>
                  <span>•</span>
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    ETA : {activeHighlightedResult.estimatedDeliveryMin}
                  </span>
                  <span>•</span>
                  <span className="text-slate-600">
                    {activeHighlightedResult.enterprise.district}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => handleOpenGoogleMapsRoute(activeHighlightedResult.enterprise.coordinates)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors"
                title="Ouvrir itinéraire sur Google Maps"
              >
                <Navigation className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Itinéraire</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectEnterprise(activeHighlightedResult.enterprise.id)}
                className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black shadow-md shadow-orange-500/25 flex items-center gap-1 transition-all cursor-pointer"
              >
                <span>Visiter la boutique</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
