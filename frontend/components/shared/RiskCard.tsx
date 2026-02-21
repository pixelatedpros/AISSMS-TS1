'use client';

import React from 'react';
import { RiskSeverity } from '@/lib/types';
import { AlertCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';

interface RiskCardProps {
  severity: RiskSeverity;
  score: number;
  title: string;
  value?: string | number;
  subtitle?: string;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const RiskCard = React.forwardRef<HTMLDivElement, RiskCardProps>(
  (
    {
      severity,
      score,
      title,
      value,
      subtitle,
      onClick,
      className = '',
      children,
    },
    ref
  ) => {
    const getSeverityConfig = (sev: RiskSeverity) => {
      const configs = {
        critical: {
          borderClass: 'glow-border-critical',
          bgClass: 'risk-gradient-critical',
          textClass: 'text-red-400',
          icon: AlertOctagon,
        },
        high: {
          borderClass: 'glow-border-high',
          bgClass: 'risk-gradient-high',
          textClass: 'text-orange-400',
          icon: AlertTriangle,
        },
        medium: {
          borderClass: 'glow-border-medium',
          bgClass: 'risk-gradient-medium',
          textClass: 'text-yellow-400',
          icon: AlertCircle,
        },
        low: {
          borderClass: 'glow-border-low',
          bgClass: 'risk-gradient-low',
          textClass: 'text-green-400',
          icon: Info,
        },
      };
      return configs[sev];
    };

    const config = getSeverityConfig(severity);
    const Icon = config.icon;

    return (
      <div
        ref={ref}
        onClick={onClick}
        className={`
          ${config.borderClass} ${config.bgClass}
          p-4 rounded-lg cursor-pointer
          transition-all duration-300 hover:bg-white/10
          ${onClick ? 'hover:scale-105' : ''}
          ${className}
        `}
      >
        <div className="flex items-start gap-3">
          <Icon className={`${config.textClass} w-5 h-5 mt-1 flex-shrink-0`} />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
            {subtitle && <p className="text-xs text-gray-400 mt-1 truncate">{subtitle}</p>}
            {value !== undefined && (
              <p className={`${config.textClass} text-lg font-bold mt-2`}>{value}</p>
            )}
          </div>
          {score !== undefined && (
            <div className="flex-shrink-0">
              <div className="text-right">
                <div className={`${config.textClass} text-2xl font-bold`}>{Math.round(score)}</div>
                <div className="text-xs text-gray-400">Risk %</div>
              </div>
            </div>
          )}
        </div>
        {children && <div className="mt-3">{children}</div>}
      </div>
    );
  }
);

RiskCard.displayName = 'RiskCard';

export default RiskCard;
