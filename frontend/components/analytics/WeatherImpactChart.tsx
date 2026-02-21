'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { WeatherImpact } from '@/lib/types';

interface WeatherImpactChartProps {
  data: WeatherImpact[];
}

export default function WeatherImpactChart({ data }: WeatherImpactChartProps) {
  const chartData = data.map((item) => ({
    condition: item.condition,
    'Risk Increase': item.riskIncrease,
    Accidents: item.accidentCount,
  }));

  return (
    <div className="glass-panel p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4">Weather Impact</h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
        >
          <defs>
            <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F97316" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#F97316" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="colorAccidents" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis
            dataKey="condition"
            stroke="#9CA3AF"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
          />
          <YAxis
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#fff' }}
          />

          <Legend />

          <Bar
            dataKey="Risk Increase"
            fill="url(#colorRisk)"
            radius={[8, 8, 0, 0]}
            isAnimationActive={true}
          />
          <Bar
            dataKey="Accidents"
            fill="url(#colorAccidents)"
            radius={[8, 8, 0, 0]}
            isAnimationActive={true}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
