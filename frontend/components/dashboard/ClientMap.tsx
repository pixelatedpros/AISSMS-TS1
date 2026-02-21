'use client';

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';
import { Location } from '@/lib/types';
import RiskPin from './RiskPin';

// Fix for default Leaflet markers in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  iconUrl: '/leaflet/marker-icon.png',
  shadowUrl: '/leaflet/marker-shadow.png',
});

// Component to handle heat map layer
function HeatmapLayer({ locations }: { locations: Location[] }) {
  const map = useMap();

  useEffect(() => {
    if (!map || locations.length === 0) return;

    // Filter valid locations and format for leaflet.heat
    const points: [number, number, number][] = locations
      .filter(l => l && typeof l.lat === 'number' && typeof l.lng === 'number')
      .map(l => {
        // intensity based on score (1-100)
        let intensity = 0.5;
        if (l.metrics?.score > 80) intensity = 1.0;
        else if (l.metrics?.score > 60) intensity = 0.8;
        
        return [l.lat, l.lng, intensity];
      });

    if (points.length === 0) return;

    const heatLayer = (L as any).heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 10,
      gradient: {
        0.4: 'green',
        0.6: 'yellow',
        0.8: 'orange',
        1.0: 'red'
      }
    }).addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, locations]);

  return null;
}

// Map Updater to auto-fit bounds
function MapBoundsUpdater({ bounds }: { bounds: L.LatLngBounds | null }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, bounds]);
  return null;
}

interface ClientMapProps {
  locations: Location[];
  onLocationSelect?: (location: Location) => void;
  selectedLocation?: string | null;
}

export default function ClientMap({ locations, onLocationSelect, selectedLocation }: ClientMapProps) {
  const validLocations = locations.filter(l => l && typeof l.lat === 'number' && typeof l.lng === 'number');
  
  // Calculate bounds
  let bounds: L.LatLngBounds | null = null;
  if (validLocations.length > 0) {
    const latLngs = validLocations.map(l => L.latLng(l.lat, l.lng));
    bounds = L.latLngBounds(latLngs);
  }

  // Define default center (Pune/India area)
  const defaultCenter: [number, number] = [18.5204, 73.8567];

  // Custom marker icon creation based on severity
  const getMarkerIcon = (severityLevel: string) => {
    let severityClass = 'map-marker-low';
    if (severityLevel === 'critical') severityClass = 'map-marker-critical';
    else if (severityLevel === 'high') severityClass = 'map-marker-high';
    else if (severityLevel === 'medium') severityClass = 'map-marker-medium';
    
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div class="map-marker ${severityClass}"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -10]
    });
  };

  return (
    <MapContainer 
      center={bounds ? bounds.getCenter() : defaultCenter} 
      zoom={11} 
      style={{ width: '100%', height: '100%' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      
      <MapBoundsUpdater bounds={bounds} />
      <HeatmapLayer locations={validLocations} />
      
      {validLocations.map((location) => (
        <Marker 
          key={location.id} 
          position={[location.lat, location.lng]}
          icon={getMarkerIcon(location.metrics?.severity || 'low')}
          eventHandlers={{
            click: () => onLocationSelect?.(location),
          }}
        >
          <Popup className="custom-popup">
            <div className="p-3 min-w-[150px]">
              <h3 className="font-bold text-sm text-white border-b border-white/10 pb-2 mb-2">{location.name}</h3>
              <div className="space-y-1">
                <p className="text-xs text-slate-300">Severity: <strong className="uppercase text-white">{location.metrics?.severity}</strong></p>
                <p className="text-xs text-slate-300">Risk Score: <strong className="text-white">{location.metrics?.score}</strong></p>
                <p className="text-xs text-slate-300">Accidents: <strong className="text-white">{location.accidents}</strong></p>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
