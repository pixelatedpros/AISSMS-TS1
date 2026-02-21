'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Location } from '@/lib/types';

// Important: Leaflet requires access to window. It CANNOT be Server Side Rendered (SSR).
const ClientMap = dynamic(() => import('./ClientMap'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center w-full h-full text-slate-400 animate-pulse bg-slate-800/50">
      Initializing Geospatial Map Engine...
    </div>
  )
});

interface MapContainerProps {
  locations: Location[];
  onLocationSelect?: (location: Location) => void;
}

export default function MapContainer({ locations, onLocationSelect }: MapContainerProps) {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  const handleLocationClick = (location: Location) => {
    setSelectedLocation(location.id);
    onLocationSelect?.(location);
  };

  return (
    <div className="glass-panel overflow-hidden h-[600px] relative border border-white/10 rounded-xl shadow-2xl">
      <ClientMap 
        locations={locations} 
        onLocationSelect={handleLocationClick} 
        selectedLocation={selectedLocation} 
      />

      {/* Map Legend */}
      <div className="absolute bottom-6 left-6 glass-panel p-4 rounded-xl max-w-xs z-[400] shadow-2xl border border-white/10 backdrop-blur-md">
        <h4 className="text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider border-b border-white/10 pb-2">Risk Severity Index</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
            <span className="text-sm font-medium text-slate-200">Critical Hotspot</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]"></div>
            <span className="text-sm font-medium text-slate-200">High Risk Zone</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.8)]"></div>
            <span className="text-sm font-medium text-slate-200">Medium Priority</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]"></div>
            <span className="text-sm font-medium text-slate-200">Low Threat Level</span>
          </div>
        </div>
      </div>
    </div>
  );
}
