'use client';

import React from 'react';
import { Location } from '@/lib/types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface RiskScoreCardProps {
  location: Location;
  onClick?: () => void;
}

export default function RiskScoreCard({ location, onClick }: RiskScoreCardProps) {
  const { metrics, name, accidents } = location;
  const { score, severity, trendDirection } = metrics;

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'critical':
        return { text: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/30' };
      case 'high':
        return { text: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/30' };
      case 'medium':
        return { text: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' };
      case 'low':
        return { text: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/30' };
      default:
        return { text: 'text-gray-400', bg: 'bg-gray-400/10', border: 'border-gray-400/30' };
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-red-400" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-green-400" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-blue-400" />;
      default:
        return null;
    }
  };

  const colors = getSeverityColor(severity);

  return (
    <div
      onClick={onClick}
      className={`
        glow-border-${severity === 'critical' ? 'critical' : severity === 'high' ? 'high' : severity === 'medium' ? 'medium' : 'low'}
        p-4 rounded-lg cursor-pointer group
        transition-all duration-300 hover:bg-white/8
        risk-gradient-${severity === 'critical' ? 'critical' : severity === 'high' ? 'high' : severity === 'medium' ? 'medium' : 'low'}
      `}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-white truncate">{name}</h3>
            <p className="text-xs text-gray-400 mt-1">{accidents} accidents recorded</p>
          </div>
          <div className={`${colors.bg} ${colors.border} border px-2 py-1 rounded text-xs font-semibold ${colors.text}`}>
            {severity.charAt(0).toUpperCase() + severity.slice(1)}
          </div>
        </div>

        {/* Score Display */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="text-3xl font-bold text-white">{Math.round(score)}</div>
            <p className="text-xs text-gray-400 mt-1">Risk Score</p>
          </div>

          {/* Trend Indicator */}
          <div className="flex items-center gap-2 text-sm">
            {getTrendIcon(trendDirection)}
            <span className="text-gray-400 capitalize text-xs">{trendDirection}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              severity === 'critical'
                ? 'bg-red-500'
                : severity === 'high'
                  ? 'bg-orange-500'
                  : severity === 'medium'
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
            }`}
            style={{ width: `${score}%` }}
          />
        </div>

        {/* ML Probability */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">ML Prediction</span>
          <span className="text-blue-400 font-semibold">{Math.round(metrics.mlProbability)}%</span>
        </div>
      </div>
    </div>
  );
}
