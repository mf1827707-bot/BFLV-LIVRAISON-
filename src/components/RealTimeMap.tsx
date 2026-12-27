import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Sun,
  Moon,
  Globe,
  Crosshair,
  Compass,
  Maximize2,
  Minimize2,
  ExternalLink,
  Sparkles,
  MapPin,
  CheckCircle,
  Navigation,
  Gauge,
  Clock,
  Bike,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import { calculateDistanceKm, formatDistance } from '../utils/smartSearchAndEta';

export type MapStyleMode = 'clair' | 'sombre' | 'realiste';

interface RealTimeMapProps {
  orderNumber?: string;
  vendorName: string;
  vendorCoords: { lat: number; lng: number };
  clientCoords: { lat: number; lng: number };
  driverCoords: { lat: number; lng: number };
  status: string;
  driverName?: string;
  driverVehicle?: string;
  estimatedMinutes?: string;
}

export const RealTimeMap: React.FC<RealTimeMapProps> = ({
  orderNumber = 'BFLV-894210',
  vendorName,
  vendorCoords,
  clientCoords,
  driverCoords,
  status,
  driverName = 'Ibrahima Diagne (Livreur Agréé BFLV)',
  driverVehicle = 'Moto Express Yamaha 125cc',
  estimatedMinutes = '12-18 min',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  const [currentDriverPos, setCurrentDriverPos] = useState(driverCoords);
  const [progressRatio, setProgressRatio] = useState(0.25); // 0 (vendor) to 1 (client)
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2 | 4>(1);
  const [mapMode, setMapMode] = useState<MapStyleMode>('clair');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Dynamic Distance & Live ETA calculation
  const remainingDistanceKm = calculateDistanceKm(
    currentDriverPos.lat,
    currentDriverPos.lng,
    clientCoords.lat,
    clientCoords.lng
  );
  const formattedRemainingDistance = formatDistance(remainingDistanceKm);
  const liveRemainingMinutes = Math.max(1, Math.round((remainingDistanceKm / 24) * 60) + 2);

  // 3 Essential Clean Map Modes (Clair, Sombre, Réaliste / Satellite)
  const mapTileProviders: Record<MapStyleMode, { url: string; attribution: string; maxZoom: number }> = {
    clair: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap & BFLV Maps',
      maxZoom: 19,
    },
    sombre: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; CartoDB Dark Matter & BFLV Navigation',
      maxZoom: 19,
    },
    realiste: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri World Imagery Photorealistic Satellite',
      maxZoom: 19,
    },
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [driverCoords.lat, driverCoords.lng],
        zoom: 14,
        zoomControl: false,
      });

      // Initial Tile Layer
      const initialTile = L.tileLayer(mapTileProviders[mapMode].url, {
        attribution: mapTileProviders[mapMode].attribution,
        maxZoom: mapTileProviders[mapMode].maxZoom,
      }).addTo(map);

      tileLayerRef.current = initialTile;

      // Clean Store / Vendor Pin
      const vendorIcon = L.divIcon({
        className: 'clean-vendor-marker',
        html: `
          <div style="background-color: #ea580c; color: white; width: 36px; height: 36px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 2.5px solid white; box-shadow: 0 4px 12px rgba(234, 88, 12, 0.45);">
            🏪
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      // Clean Client Delivery Address Pin
      const clientIcon = L.divIcon({
        className: 'clean-client-marker',
        html: `
          <div style="background-color: #059669; color: white; width: 36px; height: 36px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 2.5px solid white; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.45);">
            📍
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      // Clean Driver Pin with Live Pulse
      const driverIcon = L.divIcon({
        className: 'clean-driver-marker',
        html: `
          <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 44px; height: 44px; background-color: rgba(249, 115, 22, 0.35); border-radius: 50%; animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="background: #ea580c; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 17px; border: 2.5px solid white; box-shadow: 0 4px 16px rgba(234, 88, 12, 0.6); position: relative; z-index: 2;">
              🛵
            </div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      // Add Markers
      L.marker([vendorCoords.lat, vendorCoords.lng], { icon: vendorIcon })
        .addTo(map)
        .bindPopup(`<strong>Point de Départ :</strong> ${vendorName}`);

      L.marker([clientCoords.lat, clientCoords.lng], { icon: clientIcon })
        .addTo(map)
        .bindPopup(`<strong>Destination Client :</strong> Adresse de livraison`);

      const dMarker = L.marker([driverCoords.lat, driverCoords.lng], { icon: driverIcon })
        .addTo(map)
        .bindPopup(`<strong>Livreur BFLV :</strong> ${driverName}<br/><em>${driverVehicle}</em>`);

      driverMarkerRef.current = dMarker;

      // Realistic Route Line
      const routeCoordinates: [number, number][] = [
        [vendorCoords.lat, vendorCoords.lng],
        [
          vendorCoords.lat + (clientCoords.lat - vendorCoords.lat) * 0.25,
          vendorCoords.lng + (clientCoords.lng - vendorCoords.lng) * 0.22,
        ],
        [
          vendorCoords.lat + (clientCoords.lat - vendorCoords.lat) * 0.55,
          vendorCoords.lng + (clientCoords.lng - vendorCoords.lng) * 0.5,
        ],
        [
          vendorCoords.lat + (clientCoords.lat - vendorCoords.lat) * 0.8,
          vendorCoords.lng + (clientCoords.lng - vendorCoords.lng) * 0.85,
        ],
        [clientCoords.lat, clientCoords.lng],
      ];

      const poly = L.polyline(routeCoordinates, {
        color: '#ea580c',
        weight: 5,
        opacity: 0.9,
        dashArray: '8, 6',
      }).addTo(map);

      polylineRef.current = poly;
      mapInstanceRef.current = map;

      // Auto-fit bounds on initial load
      map.fitBounds([
        [vendorCoords.lat, vendorCoords.lng],
        [clientCoords.lat, clientCoords.lng],
      ], { padding: [35, 35] });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Switch between the 3 map modes: Clair, Sombre, Réaliste
  const handleSelectMode = (mode: MapStyleMode) => {
    setMapMode(mode);

    if (mapInstanceRef.current && tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
      const newTile = L.tileLayer(mapTileProviders[mode].url, {
        attribution: mapTileProviders[mode].attribution,
        maxZoom: mapTileProviders[mode].maxZoom,
      }).addTo(mapInstanceRef.current);
      tileLayerRef.current = newTile;
    }
  };

  // Smooth live position update with real route progression
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgressRatio((prev) => {
        const next = prev + 0.02 * speedMultiplier;
        const boundedRatio = next > 0.96 ? 0.96 : next;

        // Interpolate position between vendor and client
        const newLat = vendorCoords.lat + (clientCoords.lat - vendorCoords.lat) * boundedRatio + (Math.sin(boundedRatio * Math.PI * 4) * 0.0008);
        const newLng = vendorCoords.lng + (clientCoords.lng - vendorCoords.lng) * boundedRatio + (Math.cos(boundedRatio * Math.PI * 4) * 0.0008);

        const newPos = { lat: newLat, lng: newLng };
        setCurrentDriverPos(newPos);

        if (driverMarkerRef.current) {
          driverMarkerRef.current.setLatLng([newLat, newLng]);
        }

        return boundedRatio;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, [isPlaying, speedMultiplier, vendorCoords, clientCoords]);

  // Center on Driver
  const handleCenterDriver = () => {
    if (mapInstanceRef.current && currentDriverPos) {
      mapInstanceRef.current.setView([currentDriverPos.lat, currentDriverPos.lng], 16, {
        animate: true,
      });
    }
  };

  // Fit Route
  const handleFitRoute = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds([
        [vendorCoords.lat, vendorCoords.lng],
        [clientCoords.lat, clientCoords.lng],
      ], { padding: [40, 40] });
    }
  };

  // Reset driver simulation
  const handleResetSimulation = () => {
    setProgressRatio(0.1);
    const startLat = vendorCoords.lat + (clientCoords.lat - vendorCoords.lat) * 0.1;
    const startLng = vendorCoords.lng + (clientCoords.lng - vendorCoords.lng) * 0.1;
    setCurrentDriverPos({ lat: startLat, lng: startLng });
    if (driverMarkerRef.current) {
      driverMarkerRef.current.setLatLng([startLat, startLng]);
    }
  };

  // Google Maps external link
  const openInGoogleMaps = () => {
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${vendorCoords.lat},${vendorCoords.lng}&destination=${clientCoords.lat},${clientCoords.lng}&travelmode=driving`;
    window.open(googleMapsUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden shadow-xl border transition-all ${
        mapMode === 'sombre'
          ? 'border-slate-800 bg-slate-950'
          : 'border-slate-200/90 bg-slate-100'
      } ${isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen' : 'h-80 sm:h-96'}`}
    >
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Bar: 3 Clean Mode Selectors & Simulation Controls */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* The 3 Clean Map Modes */}
        <div className="bg-white/95 backdrop-blur-md p-1 rounded-2xl shadow-lg border border-slate-200/90 flex items-center gap-1 pointer-events-auto">
          <button
            onClick={() => handleSelectMode('clair')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              mapMode === 'clair'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Clair</span>
          </button>

          <button
            onClick={() => handleSelectMode('sombre')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              mapMode === 'sombre'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-blue-400" />
            <span>Sombre</span>
          </button>

          <button
            onClick={() => handleSelectMode('realiste')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              mapMode === 'realiste'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-emerald-300" />
            <span>Satellite</span>
          </button>
        </div>

        {/* Live Simulation Controls */}
        <div className="bg-white/95 backdrop-blur-md px-2 py-1 rounded-2xl shadow-lg border border-slate-200/90 flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 text-slate-700 hover:text-orange-600 rounded-lg hover:bg-slate-100 transition-colors"
            title={isPlaying ? 'Mettre en pause le déplacement' : 'Reprendre le déplacement'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
          </button>

          <button
            onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1))}
            className="px-2 py-0.5 text-[10px] font-black bg-orange-100 text-orange-800 rounded-lg"
            title="Accélérer la simulation"
          >
            {speedMultiplier}x
          </button>

          <button
            onClick={handleResetSimulation}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            title="Recommencer le trajet"
          >
            <RotateCcw className="w-3 h-3" />
          </button>

          <button
            onClick={openInGoogleMaps}
            title="Ouvrir l'itinéraire complet sur Google Maps"
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors ml-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Quitter plein écran' : 'Mode plein écran'}
            className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Right Controls: Center Driver, Fit Route, Zoom */}
      <div className="absolute right-3 top-16 z-10 flex flex-col gap-1.5 pointer-events-auto">
        <button
          onClick={handleCenterDriver}
          title="Centrer sur le livreur"
          className="w-9 h-9 bg-white/95 hover:bg-white text-orange-600 rounded-xl shadow-md border border-slate-200/90 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Crosshair className="w-4 h-4" />
        </button>

        <button
          onClick={handleFitRoute}
          title="Vue complète du trajet"
          className="w-9 h-9 bg-white/95 hover:bg-white text-slate-700 rounded-xl shadow-md border border-slate-200/90 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Compass className="w-4 h-4 text-slate-600" />
        </button>

        <button
          onClick={() => mapInstanceRef.current?.zoomIn()}
          title="Zoom avant"
          className="w-9 h-9 bg-white/95 hover:bg-white text-slate-800 font-black text-sm rounded-xl shadow-md border border-slate-200/90 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          +
        </button>

        <button
          onClick={() => mapInstanceRef.current?.zoomOut()}
          title="Zoom arrière"
          className="w-9 h-9 bg-white/95 hover:bg-white text-slate-800 font-black text-sm rounded-xl shadow-md border border-slate-200/90 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          −
        </button>
      </div>

      {/* Real-time Dynamic Telemetry Overlay (Distance restante & Temps estimé d'arrivée) */}
      <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none">
        <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-3 shadow-2xl border border-slate-700/80 flex flex-wrap items-center justify-between gap-3 pointer-events-auto max-w-xl mx-auto">
          {/* Left: Driver Telemetry */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-md">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                  Livreur en déplacement live
                </span>
              </div>
              <span className="text-xs font-black text-white block truncate max-w-[170px] sm:max-w-xs">
                {driverName}
              </span>
              <span className="text-[10px] text-slate-400 block truncate">
                {driverVehicle}
              </span>
            </div>
          </div>

          {/* Right: Real-time Distance & ETA */}
          <div className="flex items-center gap-3">
            <div className="text-right bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700">
              <span className="text-[9px] text-slate-400 font-extrabold block uppercase tracking-wider flex items-center justify-end gap-1">
                <MapPin className="w-2.5 h-2.5 text-orange-400" />
                Distance Restante
              </span>
              <span className="text-xs font-black text-orange-300">
                {formattedRemainingDistance}
              </span>
            </div>

            <div className="text-right bg-orange-600/90 px-3 py-1 rounded-xl shadow-xs">
              <span className="text-[9px] text-orange-100 font-extrabold block uppercase tracking-wider flex items-center justify-end gap-1">
                <Clock className="w-2.5 h-2.5 text-white" />
                Arrivée dans
              </span>
              <span className="text-xs font-black text-white">
                ~{liveRemainingMinutes} min
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

