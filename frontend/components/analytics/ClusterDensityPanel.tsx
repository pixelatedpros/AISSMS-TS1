'use client';

import React from 'react';
import { ClusterData } from '@/lib/types';
import { TrendingUp } from 'lucide-react';

interface ClusterDensityPanelProps {
  data: ClusterData[];
}

export default function ClusterDensityPanel({ data }: ClusterDensityPanelProps) {
  const getRiskColor = (score: number) => {
    if (score >= 75) return { bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-400' };
    if (score >= 50) return { bg: 'bg-orange-500/20', border: 'border-orange-500/50', text: 'text-orange-400' };
    if (score >= 25) return { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-400' };
    return { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-400' };
  };

  return (
    <div className="glass-panel p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4">Risk Density Clusters</h3>

      <div className="space-y-3">
        {data.map((cluster, index) => {
          const colors = getRiskColor(cluster.riskScore);
          const densityPercent = (cluster.density / 100) * 100;

          return (
            <div
              key={`${cluster.area}-${index}`}
              className={`
                p-3 rounded-lg border transition-all duration-200
                ${colors.bg} ${colors.border}
                hover:bg-opacity-40
              `}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      #{cluster.rank}
                    </span>
                    <h4 className="text-sm font-semibold text-white truncate">
                      {cluster.area}
                    </h4>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={`text-sm font-bold ${colors.text}`}>
                    {Math.round(cluster.riskScore)}%
                  </div>
                </div>
              </div>

              {/* Density Bar */}
              <div className="space-y-1 mb-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Density</span>
                  <span className="text-gray-300">{cluster.density}%</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${colors.text.replace('text', 'bg')}`}
                    style={{ width: `${densityPercent}%` }}
                  />
                </div>
              </div>

              {/* Stats Row */}
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{cluster.accidentCount} accidents</span>
                <TrendingUp className="w-3 h-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
