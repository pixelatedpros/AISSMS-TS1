'use client';

import React, { useState } from 'react';
import { InfrastructureMetrics } from '@/lib/types';
import { Zap, MapPin, Loader2 } from 'lucide-react';
import { fetchGeoAnalysis } from '@/lib/api';

interface InfrastructureInputPanelProps {
  onAnalyze?: (metrics: InfrastructureMetrics) => void;
  isLoading?: boolean;
}

export default function InfrastructureInputPanel({
  onAnalyze,
  isLoading = false,
}: InfrastructureInputPanelProps) {
  const [locationName, setLocationName] = useState('');
  const [isFetchingGeo, setIsFetchingGeo] = useState(false);
  const [geoError, setGeoError] = useState('');

  const [metrics, setMetrics] = useState<InfrastructureMetrics>({
    lighting: 50,
    surfaceCondition: 50,
    junctionType: 50,
    speedLimit: 50,
    visibility: 50,
  });

  const handleChange = (key: keyof InfrastructureMetrics, value: number) => {
    setMetrics((prev) => ({ ...prev, [key]: value }));
  };

  const handleAnalyze = () => {
    onAnalyze?.(metrics);
  };

  const handleGeoFetch = async () => {
    if (!locationName.trim()) {
      setGeoError('Please enter a location name');
      return;
    }
    setGeoError('');
    setIsFetchingGeo(true);

    try {
      const response = await fetchGeoAnalysis(locationName);
      if (response && response.status === 'success') {
        const geoData = response.data;
        // Map geo data back to our UI sliders mechanically
        setMetrics({
          lighting: Math.min(100, Math.max(0, (geoData.lighting_risk_estimate || 0.5) * 100)),
          surfaceCondition: Math.min(100, Math.max(0, (geoData.slope_score || 0.5) * 100)), // mapped to surface for demo
          junctionType: Math.min(100, Math.max(0, (geoData.junction_risk || 0.5) * 100)),
          speedLimit: Math.min(100, Math.max(0, (geoData.curvature_score || 0.5) * 100)),   // mapped to speed for demo
          visibility: Math.min(100, Math.max(0, (geoData.temporal_risk_score || 0.5) * 100))
        });
      } else {
        setGeoError(response?.detail || 'Failed to fetch geospatial data from Overpass / API');
      }
    } catch (e) {
      setGeoError('Network connection failed');
    } finally {
      setIsFetchingGeo(false);
    }
  };

  const getSliderColor = (value: number) => {
    if (value >= 75) return 'accent-green-500';
    if (value >= 50) return 'accent-yellow-500';
    if (value >= 25) return 'accent-orange-500';
    return 'accent-red-500';
  };

  const sliderFields: Array<{
    key: keyof InfrastructureMetrics;
    label: string;
    description: string;
  }> = [
    { key: 'lighting', label: 'Lighting Conditions', description: 'Quality of road lighting' },
    {
      key: 'surfaceCondition',
      label: 'Surface Condition',
      description: 'Road pavement and wear level',
    },
    { key: 'junctionType', label: 'Junction Type', description: 'Complexity of intersection' },
    { key: 'speedLimit', label: 'Speed Limit', description: 'Posted speed restrictions' },
    { key: 'visibility', label: 'Visibility', description: 'Environmental visibility' },
  ];

  return (
    <div className="glass-panel p-6 rounded-lg">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-2">Live OSM Geo-Sync</h3>
        <p className="text-sm text-gray-400 mb-3">Sync parameters instantly with real-world infrastructure data</p>
        
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="e.g. Navale Bridge, Pune" 
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button 
              onClick={handleGeoFetch}
              disabled={isFetchingGeo}
              className="px-4 py-2 bg-purple-600/80 hover:bg-purple-600 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 min-w-[120px]"
            >
              {isFetchingGeo ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              {isFetchingGeo ? 'Syncing...' : 'Fetch OSM'}
            </button>
          </div>
          {geoError && <p className="text-red-400 text-xs">{geoError}</p>}
        </div>
      </div>

      <div className="w-full h-px bg-white/10 my-6"></div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-2">Infrastructure Parameters</h3>
      </div>

      <div className="space-y-6">
        {sliderFields.map(({ key, label, description }) => (
          <div key={key}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <label className="text-sm font-semibold text-white block">{label}</label>
                <p className="text-xs text-gray-400 mt-1">{description}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-2xl font-bold text-blue-400">{Math.round(metrics[key])}</div>
                <div className="text-xs text-gray-400">/ 100</div>
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={metrics[key]}
              onChange={(e) => handleChange(key, Number(e.target.value))}
              className={`
                w-full h-2 rounded-lg appearance-none cursor-pointer mt-3
                ${getSliderColor(metrics[key])}
              `}
              style={{
                background: `linear-gradient(to right, 
                  rgb(239, 68, 68) 0%,
                  rgb(249, 115, 22) 25%,
                  rgb(251, 191, 36) 50%,
                  rgb(34, 197, 94) 100%)`,
              }}
            />

            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Good</span>
            </div>
          </div>
        ))}
      </div>

      {/* Analyze Button */}
      <button
        onClick={handleAnalyze}
        disabled={isLoading}
        className="
          w-full mt-8 px-4 py-3 rounded-lg
          bg-gradient-to-r from-blue-600 to-blue-700
          text-white font-semibold
          hover:from-blue-700 hover:to-blue-800
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200
          flex items-center justify-center gap-2
        "
      >
        <Zap className="w-5 h-5" />
        <span>{isLoading ? 'Analyzing...' : 'Analyze Risk Factors'}</span>
      </button>
    </div>
  );
}
