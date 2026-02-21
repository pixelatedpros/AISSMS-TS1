'use client';

import React from 'react';

interface RiskThresholdSliderProps {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export default function RiskThresholdSlider({
  value = 50,
  onChange,
  min = 0,
  max = 100,
  label = 'Risk Threshold',
}: RiskThresholdSliderProps) {
  const getRiskColor = (v: number) => {
    if (v >= 75) return 'from-red-500 to-red-600';
    if (v >= 50) return 'from-orange-500 to-orange-600';
    if (v >= 25) return 'from-yellow-500 to-yellow-600';
    return 'from-green-500 to-green-600';
  };

  const getRiskLabel = (v: number) => {
    if (v >= 75) return 'Critical';
    if (v >= 50) return 'High';
    if (v >= 25) return 'Medium';
    return 'Low';
  };

  return (
    <div className="glass-panel px-4 py-3 rounded-lg w-full sm:w-64">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-white">{label}</label>
        <span
          className={`
            text-sm font-bold px-3 py-1 rounded
            bg-gradient-to-r ${getRiskColor(value)}
            text-white
          `}
        >
          {getRiskLabel(value)}
        </span>
      </div>

      <div className="space-y-2">
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange?.(Number(e.target.value))}
          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
          style={{
            background: `linear-gradient(to right, 
              var(--track-background) 0%, 
              var(--track-background) ${((value - min) / (max - min)) * 100}%, 
              rgba(255,255,255,0.1) ${((value - min) / (max - min)) * 100}%, 
              rgba(255,255,255,0.1) 100%)`,
            '--track-background': 'rgb(59, 130, 246)',
          } as React.CSSProperties}
        />

        <div className="flex justify-between text-xs text-gray-400 px-1">
          <span>{min}</span>
          <span>{value}</span>
          <span>{max}</span>
        </div>
      </div>
    </div>
  );
}
