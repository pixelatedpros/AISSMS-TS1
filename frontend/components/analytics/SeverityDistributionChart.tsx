'use client';

import React from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import { SeverityDistribution } from '@/lib/types';

interface SeverityDistributionChartProps {
  data: SeverityDistribution[];
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#FBBF24',
  low: '#22C55E',
};

export default function SeverityDistributionChart({
  data,
}: SeverityDistributionChartProps) {
  const chartData = data.map((item) => ({
    name: item.severity.charAt(0).toUpperCase() + item.severity.slice(1),
    value: item.count,
    percentage: item.percentage,
  }));

  return (
    <div className="glass-panel p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4">Severity Distribution</h3>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percentage }) => `${name} ${percentage}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            isAnimationActive={true}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={SEVERITY_COLORS[entry.severity]}
                opacity={0.8}
              />
            ))}
          </Pie>

          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
            }}
            formatter={(value) => [`${value} incidents`, 'Count']}
            labelStyle={{ color: '#fff' }}
          />

          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
