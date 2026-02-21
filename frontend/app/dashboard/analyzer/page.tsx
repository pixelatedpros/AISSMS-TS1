'use client';

import React, { useState } from 'react';
import MainNav from '@/components/layout/MainNav';
import InfrastructureInputPanel from '@/components/analyzer/InfrastructureInputPanel';
import RiskBreakdownViz from '@/components/analyzer/RiskBreakdownViz';
import AIRecommendations from '@/components/analyzer/AIRecommendations';
import DataCard from '@/components/shared/DataCard';
import { InfrastructureMetrics } from '@/lib/types';
import { Activity, AlertTriangle, Zap } from 'lucide-react';
import { submitHybridAnalysis, fetchAIRecommendations } from '@/lib/api';

export default function AnalyzerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [metrics, setMetrics] = useState<InfrastructureMetrics>({
    lighting: 55,
    surfaceCondition: 62,
    junctionType: 65,
    speedLimit: 58,
    visibility: 60,
  });
  
  const [backendScore, setBackendScore] = useState<number | null>(null);
  const [aiReport, setAiReport] = useState<any>(null);

  const calculateRiskScore = (m: InfrastructureMetrics): number => {
    if (backendScore !== null) return backendScore; // return truth from server if fetched once
    const avg = (m.lighting + m.surfaceCondition + m.junctionType + m.speedLimit + m.visibility) / 5;
    return 100 - avg;
  };

  const handleAnalyze = async (newMetrics: InfrastructureMetrics) => {
    setIsLoading(true);
    setMetrics(newMetrics);
    
    // Call our Python FastAPI backend
    try {
      const result = await submitHybridAnalysis(newMetrics);
      if (result && result.status === 'success') {
        const hybridScore = result.data.hybrid_risk.final_risk_score;
        setBackendScore(hybridScore);

        // Fetch AI recommendation dynamically based on backend result
        const llmPayload = {
          ml_probability: result.data.hybrid_risk.components?.ml_probability_norm || 0,
          infrastructure_risk_score: result.data.hybrid_risk.components?.infrastructure_norm || 0,
          cluster_density_score: newMetrics.visibility, // dummy map
          breakdown: result.data.infra_breakdown || {},

          input_features: {} // Can leave empty, GPT uses the breakdown mostly
        };
        const llmResult = await fetchAIRecommendations(llmPayload);
        if (llmResult && llmResult.status === 'success') {
          setAiReport(llmResult.data);
        }
      }
    } catch (err) {
      console.error("Backend unavailable for analysis", err);
    } finally {
      setIsLoading(false);
    }
  };

  const riskScore = calculateRiskScore(metrics);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black">
      <MainNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Infrastructure Analyzer Engine</h1>
          <p className="text-blue-200/60 uppercase tracking-widest text-xs font-semibold">Evaluate static risk factors using mathematical baseline API</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <DataCard
            label={backendScore !== null ? "Backend Computed Risk Score" : "Simulated Risk Score"}
            value={Math.round(riskScore)}
            unit="%"
            trend={riskScore > 60 ? 'up' : riskScore < 40 ? 'down' : 'stable'}
            icon={<AlertTriangle className="w-6 h-6 text-orange-500" />}
          />
          <DataCard
            label="Infrastructure Health"
            value={Math.round(100 - riskScore)}
            unit="%"
            icon={<Activity className="w-6 h-6 text-green-500" />}
          />
          <DataCard
            label="Analysis Status"
            value={backendScore ? "Live API Connect" : "Standby"}
            icon={<Zap className="w-6 h-6 text-blue-500" />}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <InfrastructureInputPanel onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-2 space-y-8">
            {/* Risk Breakdown */}
            <RiskBreakdownViz metrics={metrics} overallScore={100 - riskScore} />

            {/* AI Recommendations */}
            <AIRecommendations report={aiReport} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
}
