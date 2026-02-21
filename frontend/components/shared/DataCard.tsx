'use client';

import React from 'react';

interface DataCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  className?: string;
  children?: React.ReactNode;
}

const DataCard = React.forwardRef<HTMLDivElement, DataCardProps>(
  ({ label, value, unit, icon, trend, className = '', children }, ref) => {
    const getTrendColor = (t?: string) => {
      switch (t) {
        case 'up':
          return 'text-red-400';
        case 'down':
          return 'text-green-400';
        case 'stable':
          return 'text-blue-400';
        default:
          return 'text-gray-400';
      }
    };

    const getTrendSymbol = (t?: string) => {
      switch (t) {
        case 'up':
          return '↑';
        case 'down':
          return '↓';
        case 'stable':
          return '→';
        default:
          return '';
      }
    };

    return (
      <div ref={ref} className={`data-card ${className}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-bold text-white">{value}</span>
              {unit && <span className="text-sm text-gray-400">{unit}</span>}
            </div>
          </div>
          {icon && <div className="text-gray-500 w-8 h-8 flex-shrink-0">{icon}</div>}
        </div>

        {trend && (
          <div className={`text-xs font-semibold mt-3 ${getTrendColor(trend)}`}>
            <span className="mr-1">{getTrendSymbol(trend)}</span>
            {trend === 'up' && 'Increasing'}
            {trend === 'down' && 'Decreasing'}
            {trend === 'stable' && 'Stable'}
          </div>
        )}

        {children && <div className="mt-3">{children}</div>}
      </div>
    );
  }
);

DataCard.displayName = 'DataCard';

export default DataCard;
