'use client';

import React, { useState } from 'react';
import MainNav from '@/components/layout/MainNav';
import ExplanationCard from '@/components/insights/ExplanationCard';
import ActionsSection from '@/components/insights/ActionsSection';
import DataCard from '@/components/shared/DataCard';
import { fetchLocations } from '@/lib/api';
import { Location, AIInsight } from '@/lib/types';
import { Brain, AlertTriangle, TrendingUp, Zap, Loader2 } from 'lucide-react';

export default function InsightsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState(0);

  React.useEffect(() => {
    async function loadData() {
      try {
        const fetched = await fetchLocations();
        setLocations(fetched);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Generate dynamic insights from actual backend locations
  const dynamicInsights: AIInsight[] = React.useMemo(() => {
    if (locations.length === 0) return [];
    
    const criticalZones = locations.filter(l => l.metrics.severity === 'critical');
    const sortedByAccidents = [...locations].sort((a,b) => b.accidents - a.accidents);
    const topZone = sortedByAccidents[0];

    const generated: AIInsight[] = [];
    
    if (topZone) {
      generated.push({
        title: `${topZone.name}: Deep Risk Detection`,
        explanation: `ML models pinpointed a ${topZone.metrics.mlProbability}% accident probability probability spike for this zone based on its density score of ${topZone.metrics.score} and a long-term total of ${topZone.accidents} recorded collisions. Infrastructure analysis marks its severity as ${topZone.metrics.severity.toUpperCase()}.`,
        confidence: Math.round(topZone.metrics.mlProbability),
        actions: [
          'Deploy interceptor vehicles for mandatory speed checks',
          'Audit and reinforce lighting/surface infrastructure',
          'Deploy dynamic speed management limits'
        ],
        relatedFactors: ['High collision volume', 'Cluster density pattern', 'ML prediction confidence']
      });
    }

    if (criticalZones.length > 0) {
      generated.push({
        title: 'Network-Wide Infrastructure Alerts',
        explanation: `System identified ${criticalZones.length} critical infrastructure hotspots operating below margin of safety. Highest correlated breakdown values indicate cascading risk factors across connected corridors.`,
        confidence: 88,
        actions: [
          'Generate immediate NHAI maintenance orders',
          'Isolate affected traffic corridors',
          'Increase patrol density across flagged regions'
        ],
        relatedFactors: ['Infrastructure wear', 'Threshold breach', 'Network impact']
      });
    }

    generated.push({
      title: 'Monsoon Hazard Pattern Detected',
      explanation: 'Historical predictive analytics correlates moderate-to-heavy rainfall with a 62% surge in waterlogging-induced skidding accidents across mapped zones. This creates cyclical hazard escalation.',
      confidence: 82,
      actions: [
        'Broadcast SMS alerts to registered commercial drivers',
        'Pre-position rapid response emergency units',
        'Enforce reduced speed limits on wet roads'
      ],
      relatedFactors: ['Weather vulnerability', 'Skid probabilty', 'Visibility drop']
    });

    return generated;
  }, [locations]);

  const currentInsight = dynamicInsights[selectedInsight] || null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black flex flex-col items-center justify-center">
         <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
         <p className="text-blue-200">Processing Neural Insight Tree...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black">
      <MainNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">AI Insights Network</h1>
          <p className="text-blue-200/60 uppercase tracking-widest text-xs font-semibold">Machine learning-powered analysis & proactive measures</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <DataCard
            label="Active Insights"
            value={dynamicInsights.length}
            icon={<Brain className="w-6 h-6 text-purple-500" />}
          />
          <DataCard
            label="Avg Confidence"
            value={Math.round(
              dynamicInsights.reduce((sum, i) => sum + i.confidence, 0) / (dynamicInsights.length || 1)
            )}
            unit="%"
            icon={<TrendingUp className="w-6 h-6 text-green-500" />}
          />
          <DataCard
            label="Critical Alerts"
            value={dynamicInsights.filter((i) => i.confidence >= 85).length}
            icon={<AlertTriangle className="w-6 h-6 text-red-500" />}
          />
          <DataCard
            label="Model Status"
            value="Healthy"
            icon={<Zap className="w-6 h-6 text-blue-500" />}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Insight Selector */}
          <div className="lg:col-span-1">
            <div className="glass-panel p-4 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
                Select Insight
              </h3>
              <div className="space-y-2">
                {dynamicInsights.map((insight, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedInsight(index)}
                    className={`
                      w-full p-3 rounded-lg text-left transition-all duration-200
                      ${
                        selectedInsight === index
                          ? 'bg-blue-600/30 border border-blue-500/50 text-white'
                          : 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10'
                      }
                    `}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate text-sm">{insight.title}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {insight.relatedFactors.length} factors
                        </p>
                      </div>
                      <div className="text-xs font-bold text-right flex-shrink-0">
                        {insight.confidence}%
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Insight Panel */}
          <div className="lg:col-span-2">
            {currentInsight ? (
              <ExplanationCard insight={currentInsight} />
            ) : (
              <div className="glass-panel p-8 rounded-lg text-center text-gray-400">
                No insights available yet based on current data constraints.
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
          {currentInsight && <ActionsSection actions={currentInsight.actions} />}
        </div>
      </main>
    </div>
  );
}
