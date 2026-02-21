'use client';

import React from 'react';

interface SeverityGaugeProps {
  value: number; // 0-100
  severity: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function SeverityGauge({
  value,
  severity,
  label = 'Current Risk',
  size = 'md',
}: SeverityGaugeProps) {
  const getSeverityColor = (score: number) => {
    if (score >= 75) return '#EF4444';
    if (score >= 50) return '#F97316';
    if (score >= 25) return '#FBBF24';
    return '#22C55E';
  };

  const getSizeConfig = (s: string) => {
    switch (s) {
      case 'sm':
        return { radius: 45, strokeWidth: 6, size: 100 };
      case 'lg':
        return { radius: 65, strokeWidth: 8, size: 150 };
      default:
        return { radius: 55, strokeWidth: 7, size: 130 };
    }
  };

  const config = getSizeConfig(size);
  const circumference = 2 * Math.PI * config.radius;
  const offset = circumference - (value / 100) * circumference;
  const color = getSeverityColor(value);

  return (
    <div className="flex flex-col items-center justify-center">
      <div style={{ width: config.size, height: config.size }}>
        <svg width={config.size} height={config.size} viewBox={`0 0 ${config.size} ${config.size}`}>
          {/* Background circle */}
          <circle
            cx={config.size / 2}
            cy={config.size / 2}
            r={config.radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={config.strokeWidth}
          />

          {/* Progress circle */}
          <circle
            cx={config.size / 2}
            cy={config.size / 2}
            r={config.radius}
            fill="none"
            stroke={color}
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.5s ease',
              filter: `drop-shadow(0 0 8px ${color})`,
            }}
            transform={`rotate(-90 ${config.size / 2} ${config.size / 2})`}
          />

          {/* Center text */}
          <text
            x={config.size / 2}
            y={config.size / 2 - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-2xl font-bold fill-white"
            style={{ fontSize: size === 'lg' ? 32 : size === 'sm' ? 20 : 28 }}
          >
            {Math.round(value)}
          </text>
          <text
            x={config.size / 2}
            y={config.size / 2 + 14}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-gray-400 text-xs"
            style={{ fontSize: 12 }}
          >
            {severity}
          </text>
        </svg>
      </div>

      {label && (
        <div className="text-center mt-3">
          <p className="text-sm text-gray-400">{label}</p>
        </div>
      )}
    </div>
  );
}
