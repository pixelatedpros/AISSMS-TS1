'use client';

import React from 'react';
import { Lightbulb, CheckCircle, ShieldAlert, FileText, Loader2 } from 'lucide-react';

interface AIRecommendationsProps {
  report: {
    explanation?: string;
    infrastructure_suggestions?: string[];
    government_actions?: string[];
    summary_report?: string;
  } | null;
  isLoading?: boolean;
}

export default function AIRecommendations({ report, isLoading }: AIRecommendationsProps) {
  if (isLoading) {
    return (
      <div className="glass-panel p-6 rounded-lg flex flex-col items-center justify-center min-h-64">
        <Loader2 className="w-10 h-10 text-yellow-500 animate-spin mb-4" />
        <p className="text-gray-300">Generating LLM Assessment...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="glass-panel p-6 rounded-lg flex items-center justify-center min-h-64">
        <p className="text-gray-500">Run analysis to generate OpenAI insights.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-yellow-400" />
        <h3 className="text-lg font-semibold text-white">AI-Powered Recommendations</h3>
      </div>

      {/* Explanation */}
      {report.explanation && (
        <div className="p-4 mb-6 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm text-blue-200 leading-relaxed font-medium">
          <FileText className="inline w-4 h-4 mr-2 mb-1" />
          {report.explanation}
        </div>
      )}

      {/* Infrastructure Suggestions */}
      {report.infrastructure_suggestions && report.infrastructure_suggestions.length > 0 && (
        <div className="mb-6">
          <p className="text-xs text-gray-400 uppercase font-semibold mb-3">Infrastructure Focus</p>
          <div className="space-y-3">
            {report.infrastructure_suggestions.map((rec, index) => (
              <div
                key={index}
                className="p-3 rounded-lg border border-white/10 bg-white/5 hover:bg-white/8 transition-all duration-200 flex gap-3"
              >
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-300 leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Priority Actions */}
      {report.government_actions && report.government_actions.length > 0 && (
        <div className="pt-6 border-t border-white/10">
          <p className="text-xs text-red-400 uppercase font-semibold mb-3 flex items-center gap-1">
            <ShieldAlert className="w-4 h-4" /> Government Action Directives
          </p>
          <div className="space-y-2">
            {report.government_actions.map((action, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm"
              >
                <span className="font-medium text-red-100">{action}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confidence Note */}
      {report.summary_report && (
        <div className="mt-6 pt-4 border-t border-white/5 text-center">
          <p className="text-xs text-gray-500 italic">
            "{report.summary_report}"
          </p>
        </div>
      )}
    </div>
  );
}
