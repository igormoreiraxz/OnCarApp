
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AppState, Driver, Location, UserRole } from '../types';

interface MapContainerProps {
  appState: AppState;
  userRole?: UserRole;
  isDriverOnline?: boolean;
  driver?: Driver;
  destination: Location | null;
  origin: Location;
  isDarkMode?: boolean;
  onRecenter?: () => void;
}

const MapContainer: React.FC<MapContainerProps> = ({ appState, userRole, isDriverOnline, driver, destination, origin, isDarkMode, onRecenter }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{
    origin?: L.Marker;
    destination?: L.Marker;
    driver?: L.Marker;
    route?: L.Polyline;
    demandZones?: L.LayerGroup;
  }>({});

  useEffect(() => {
    if (!mapContainerRef.current) return;
    const initialMap = L.map(mapContainerRef.current, {
      center: [origin.lat, origin.lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: false
    });
    mapRef.current = initialMap;
    markersRef.current.demandZones = L.layerGroup().addTo(initialMap);

    return () => {
      initialMap.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) mapRef.current?.removeLayer(layer);
    });
    const tileUrl = isDarkMode 
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(mapRef.current);
  }, [isDarkMode]);

  // Atualização de Marcadores e Localização
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const { origin: oldOrigin, destination: oldDest, driver: oldDriver, route: oldRoute } = markersRef.current;

    // Origem
    if (oldOrigin) {
      oldOrigin.setLatLng([origin.lat, origin.lng]);
    } else {
      const originIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-12 h-12 bg-blue-800/20 rounded-full animate-ping"></div>
            <div class="w-6 h-6 bg-blue-900 border-[3px] border-white dark:border-slate-900 rounded-full shadow-lg flex items-center justify-center">
              <div class="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      markersRef.current.origin = L.marker([origin.lat, origin.lng], { icon: originIcon }).addTo(map);
    }

    // Destino
    if (oldDest) map.removeLayer(oldDest);
    if (destination) {
      const destIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div class="flex flex-col items-center animate-bounce">
            <div class="bg-slate-950 text-white px-2 py-1 rounded-lg text-[8px] font-black mb-1 whitespace-nowrap shadow-xl">CHEGADA</div>
            <i class="fas fa-location-dot text-red-600 text-3xl drop-shadow-lg"></i>
          </div>
        `,
        iconSize: [100, 50],
        iconAnchor: [50, 45]
      });
      markersRef.current.destination = L.marker([destination.lat, destination.lng], { icon: destIcon }).addTo(map);
    }

    // Motorista (Live Update com transição suave via CSS se possível, ou reposicionamento)
    if (driver) {
      if (oldDriver) {
        // Movimento suave do marcador
        oldDriver.setLatLng([driver.location.lat, driver.location.lng]);
      } else {
        const driverIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div class="bg-white dark:bg-slate-800 p-2 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 rotate-[45deg] transition-all duration-1000 ease-linear">
              <i class="fas fa-car text-blue-800 text-sm"></i>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });
        markersRef.current.driver = L.marker([driver.location.lat, driver.location.lng], { icon: driverIcon }).addTo(map);
      }
    } else if (oldDriver) {
      map.removeLayer(oldDriver);
      markersRef.current.driver = undefined;
    }

    // Rota
    if (oldRoute) map.removeLayer(oldRoute);
    if (destination) {
      const routeCoords: L.LatLngExpression[] = [[origin.lat, origin.lng], [destination.lat, destination.lng]];
      markersRef.current.route = L.polyline(routeCoords, {
        color: isDarkMode ? '#1e40af' : '#172554',
        weight: 6,
        opacity: 0.7,
        dashArray: '10, 15'
      }).addTo(map);

      if (appState === AppState.SELECTING_RIDE) {
        const bounds = L.latLngBounds([origin.lat, origin.lng], [destination.lat, destination.lng]);
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 16 });
      }
    }
  }, [origin, destination, driver, isDarkMode, appState]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      <div className="absolute top-24 left-1/2 -translate-x-1/2 opacity-20 pointer-events-none select-none z-[40]">
        <div className="flex items-center gap-2">
          <i className="fas fa-map-location-dot text-2xl"></i>
          <span className="text-xl font-black uppercase tracking-[0.4em]">Live Sync Active</span>
        </div>
      </div>
      <button 
        onClick={(e) => { e.preventDefault(); onRecenter?.(); if (mapRef.current) mapRef.current.setView([origin.lat, origin.lng], 15, { animate: true }); }}
        className="absolute bottom-44 right-6 w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl flex items-center justify-center text-blue-800 dark:text-blue-400 z-[60] border border-slate-100 dark:border-slate-700 active:scale-90 transition-transform"
      >
        <i className="fas fa-location-crosshairs text-xl"></i>
      </button>

      <style>{`
        .leaflet-marker-icon {
          transition: transform 1s linear !important;
        }
      `}</style>
    </div>
  );
};

export default MapContainer;
