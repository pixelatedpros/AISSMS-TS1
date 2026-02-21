'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Zap } from 'lucide-react';

interface ActionsSectionProps {
  actions?: string[];
  title?: string;
}

export default function ActionsSection({
  actions = [
    'Activate additional traffic control personnel at Times Square',
    'Increase monitoring and enforcement during peak hours',
    'Deploy mobile weather warning systems',
    'Prepare emergency services for rapid response',
    'Implement adaptive speed management systems',
  ],
  title = 'Recommended Actions',
}: ActionsSectionProps) {
  const [completedActions, setCompletedActions] = useState<number[]>([]);

  const toggleAction = (index: number) => {
    setCompletedActions((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <div className="glass-panel p-6 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="w-5 h-5 text-yellow-400" />
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>

      <div className="space-y-2">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => toggleAction(index)}
            className={`
              w-full p-4 rounded-lg border transition-all duration-200
              text-left flex items-start gap-3 group
              ${
                completedActions.includes(index)
                  ? 'bg-green-500/10 border-green-500/30 opacity-60'
                  : 'bg-white/5 border-white/10 hover:bg-white/8 hover:border-white/20'
              }
            `}
          >
            <div
              className={`
                w-6 h-6 rounded-full border-2 flex-shrink-0 mt-0.5
                flex items-center justify-center transition-all duration-200
                ${
                  completedActions.includes(index)
                    ? 'bg-green-500 border-green-400'
                    : 'border-white/30 group-hover:border-white/50'
                }
              `}
            >
              {completedActions.includes(index) && (
                <CheckCircle2 className="w-4 h-4 text-white" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p
                className={`text-sm transition-all duration-200 ${
                  completedActions.includes(index)
                    ? 'text-gray-400 line-through'
                    : 'text-gray-300'
                }`}
              >
                {action}
              </p>
              {!completedActions.includes(index) && (
                <p className="text-xs text-gray-500 mt-1">Click to mark complete</p>
              )}
            </div>

            {completedActions.includes(index) && (
              <span className="text-xs text-green-400 font-semibold flex-shrink-0">Done</span>
            )}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-white">Action Progress</p>
          <p className="text-sm text-gray-400">
            {completedActions.length} of {actions.length}
          </p>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
            style={{ width: `${(completedActions.length / actions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Call to Action */}
      <button
        className="
          w-full mt-4 px-4 py-2 rounded-lg
          bg-blue-600/20 border border-blue-500/30
          text-blue-400 text-sm font-semibold
          hover:bg-blue-600/30 hover:border-blue-500/50
          transition-all duration-200
          flex items-center justify-center gap-2
        "
      >
        <Zap className="w-4 h-4" />
        <span>Activate Real-Time Monitoring</span>
      </button>
    </div>
  );
}
