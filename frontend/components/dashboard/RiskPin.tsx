'use client';

import React from 'react';
import { Location } from '@/lib/types';
import { MapPin } from 'lucide-react';

interface RiskPinProps {
  location: Location;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function RiskPin({ location, isSelected = false, onClick }: RiskPinProps) {
  const { metrics, name } = location;
  const { severity, score } = metrics;

  const getColorByUrgency = (sev: string) => {
    switch (sev) {
      case 'critical':
        return { bg: 'bg-red-500', border: 'border-red-400', shadow: 'shadow-red-500/50' };
      case 'high':
        return { bg: 'bg-orange-500', border: 'border-orange-400', shadow: 'shadow-orange-500/50' };
      case 'medium':
        return { bg: 'bg-yellow-500', border: 'border-yellow-400', shadow: 'shadow-yellow-500/50' };
      case 'low':
        return { bg: 'bg-green-500', border: 'border-green-400', shadow: 'shadow-green-500/50' };
      default:
        return { bg: 'bg-gray-500', border: 'border-gray-400', shadow: 'shadow-gray-500/50' };
    }
  };

  const colors = getColorByUrgency(severity);

  return (
    <div className="relative" onClick={onClick}>
      {/* Outer pulse ring */}
      {isSelected && (
        <div
          className={`
            absolute -inset-4 rounded-full border-2 border-white/30 opacity-75
            animate-pulse
          `}
        />
      )}

      {/* Main pin */}
      <div
        className={`
          w-10 h-10 rounded-full flex items-center justify-center
          cursor-pointer transition-all duration-300
          ${colors.bg} ${colors.border} border-2
          ${colors.shadow} shadow-lg
          hover:scale-110 hover:shadow-xl
          ${isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900' : ''}
        `}
      >
        <MapPin className="w-5 h-5 text-white drop-shadow-lg" />
      </div>

      {/* Tooltip on hover/select */}
      {isSelected && (
        <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-30">
          <div className="glass-panel p-2 rounded-lg whitespace-nowrap animate-in fade-in slide-in-from-left-2">
            <p className="text-xs font-semibold text-white">{name}</p>
            <p className="text-xs text-gray-300 mt-1">Risk: {Math.round(score)}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
