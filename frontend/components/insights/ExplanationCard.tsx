'use client';

import React from 'react';
import { AIInsight } from '@/lib/types';
import { Brain, TrendingUp } from 'lucide-react';

interface ExplanationCardProps {
  insight: AIInsight;
}

export default function ExplanationCard({ insight }: ExplanationCardProps) {
  const getConfidenceColor = (conf: number) => {
    if (conf >= 90) return { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-400' };
    if (conf >= 75) return { bg: 'bg-blue-500/20', border: 'border-blue-500/50', text: 'text-blue-400' };
    if (conf >= 60) return { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-400' };
    return { bg: 'bg-orange-500/20', border: 'border-orange-500/50', text: 'text-orange-400' };
  };

  const colors = getConfidenceColor(insight.confidence);

  return (
    <div className={`glass-panel p-6 rounded-lg border ${colors.border} ${colors.bg}`}>
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <Brain className={`w-6 h-6 ${colors.text} flex-shrink-0 mt-1`} />
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-white">{insight.title}</h3>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${colors.text.replace('text', 'bg')}`}
                style={{ width: `${insight.confidence}%` }}
              />
            </div>
            <span className={`text-sm font-bold ${colors.text}`}>{insight.confidence}%</span>
          </div>
        </div>
      </div>

      {/* Explanation */}
      <div className="mb-6 p-4 rounded-lg bg-white/5 border border-white/10">
        <p className="text-sm text-gray-300 leading-relaxed">{insight.explanation}</p>
      </div>

      {/* Related Factors */}
      <div className="mb-6">
        <p className="text-xs text-gray-400 uppercase font-semibold mb-3">Contributing Factors</p>
        <div className="flex flex-wrap gap-2">
          {insight.relatedFactors.map((factor, i) => (
            <span
              key={i}
              className={`
                text-xs px-3 py-1 rounded-full
                ${colors.bg} ${colors.border} border
                text-gray-300
              `}
            >
              {factor}
            </span>
          ))}
        </div>
      </div>

      {/* Trend Indicator */}
      <div className="flex items-center gap-2 text-sm text-blue-400 font-semibold">
        <TrendingUp className="w-4 h-4" />
        <span>High-confidence prediction</span>
      </div>
    </div>
  );
}
