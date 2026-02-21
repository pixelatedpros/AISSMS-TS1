'use client';

import React from 'react';
import { InfrastructureMetrics } from '@/lib/types';
import { AlertTriangle } from 'lucide-react';

interface RiskBreakdownVizProps {
  metrics?: InfrastructureMetrics;
  overallScore?: number;
}

export default function RiskBreakdownViz({
  metrics = {
    lighting: 50,
    surfaceCondition: 50,
    junctionType: 50,
    speedLimit: 50,
    visibility: 50,
  },
  overallScore = 50,
}: RiskBreakdownVizProps) {
  const factors = [
    { label: 'Lighting', value: metrics.lighting, weight: 0.2 },
    { label: 'Surface', value: metrics.surfaceCondition, weight: 0.2 },
    { label: 'Junction', value: metrics.junctionType, weight: 0.2 },
    { label: 'Speed Limit', value: metrics.speedLimit, weight: 0.2 },
    { label: 'Visibility', value: metrics.visibility, weight: 0.2 },
  ];

  const getRiskColor = (score: number) => {
    if (score >= 75) return { bg: 'bg-green-500', text: 'text-green-400', label: 'Low Risk' };
    if (score >= 50) return { bg: 'bg-yellow-500', text: 'text-yellow-400', label: 'Medium Risk' };
    if (score >= 25) return { bg: 'bg-orange-500', text: 'text-orange-400', label: 'High Risk' };
    return { bg: 'bg-red-500', text: 'text-red-400', label: 'Critical Risk' };
  };

  const colors = getRiskColor(overallScore);
  const riskPercentage = 100 - overallScore;

  return (
    <div className="glass-panel p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-6">Risk Breakdown Analysis</h3>

      {/* Overall Risk Score */}
      <div className="mb-8 p-4 rounded-lg bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-5 h-5 ${colors.text}`} />
            <span className="text-sm font-semibold text-white">Overall Risk Score</span>
          </div>
          <div className={`text-3xl font-bold ${colors.text}`}>{Math.round(riskPercentage)}%</div>
        </div>

        <div className="space-y-2">
          <p className={`text-sm font-semibold ${colors.text}`}>{colors.label}</p>
          <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${colors.bg}`}
              style={{ width: `${riskPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Factor Breakdown */}
      <div className="space-y-4">
        <p className="text-xs text-gray-400 uppercase font-semibold">Factor Contribution</p>

        {factors.map((factor, index) => {
          const factorRisk = 100 - factor.value;
          const contribution = (factorRisk / 100) * factor.weight * 100;
          const factorColors = getRiskColor(factor.value);

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white">{factor.label}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${factorColors.text}`}>
                    {Math.round(factorRisk)}%
                  </span>
                  <span className="text-xs text-gray-400">
                    ({Math.round(contribution * 10) / 10}% impact)
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${factorColors.bg}`}
                    style={{ width: `${factorRisk}%` }}
                  />
                </div>
                <div className="w-12 text-right">
                  <span className="text-xs text-gray-400">{Math.round(factor.value)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Risk Assessment Summary */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <p className="text-xs text-gray-400 uppercase font-semibold mb-3">Assessment Summary</p>
        <div className="space-y-2 text-sm">
          {riskPercentage >= 75 && (
            <p className="text-red-400">
              <span className="font-semibold">Critical:</span> Immediate intervention required
            </p>
          )}
          {riskPercentage >= 50 && riskPercentage < 75 && (
            <p className="text-orange-400">
              <span className="font-semibold">High:</span> Priority improvements needed
            </p>
          )}
          {riskPercentage >= 25 && riskPercentage < 50 && (
            <p className="text-yellow-400">
              <span className="font-semibold">Medium:</span> Planned enhancements recommended
            </p>
          )}
          {riskPercentage < 25 && (
            <p className="text-green-400">
              <span className="font-semibold">Low:</span> Maintain current management
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
