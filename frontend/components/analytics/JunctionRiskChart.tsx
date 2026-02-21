'use client';

import React from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { JunctionRisk } from '@/lib/types';

interface JunctionRiskChartProps {
  data: JunctionRisk[];
}

export default function JunctionRiskChart({ data }: JunctionRiskChartProps) {
  const chartData = data.map((item) => ({
    x: item.accidentCount,
    y: item.riskScore,
    name: item.name,
    issues: item.infrastructureIssues.length,
  }));

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 75) return '#EF4444';
    if (riskScore >= 50) return '#F97316';
    if (riskScore >= 25) return '#FBBF24';
    return '#22C55E';
  };

  return (
    <div className="glass-panel p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4">Junction Risk Analysis</h3>

      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis
            type="number"
            dataKey="x"
            name="Accidents"
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Risk Score"
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
          />

          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#fff' }}
            content={({ active, payload }) => {
              if (active && payload && payload[0]) {
                const data = payload[0].payload;
                return (
                  <div className="p-2 space-y-1">
                    <p className="text-white font-semibold">{data.name}</p>
                    <p className="text-xs text-gray-300">
                      Accidents: {data.x}
                    </p>
                    <p className="text-xs text-gray-300">
                      Risk Score: {data.y}
                    </p>
                    <p className="text-xs text-gray-300">
                      Issues: {data.issues}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />

          <Scatter
            name="Junctions"
            data={chartData}
            fill="#8884d8"
            isAnimationActive={true}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getRiskColor(entry.y)}
                opacity={0.8}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
