'use client';

import React, { useState, useEffect } from 'react';
import MainNav from '@/components/layout/MainNav';
import MapContainer from '@/components/dashboard/MapContainer';
import RiskScoreCard from '@/components/dashboard/RiskScoreCard';
import SeverityGauge from '@/components/dashboard/SeverityGauge';
import DataCard from '@/components/shared/DataCard';
import { Location, DashboardMetrics } from '@/lib/types';
import { fetchLocations, fetchDashboardMetrics } from '@/lib/api';
import { AlertTriangle, TrendingUp, Users, Activity, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [sortBy, setSortBy] = useState<'risk' | 'accidents'>('risk');

  useEffect(() => {
    async function loadData() {
      try {
        const fetchedLocations = await fetchLocations();
        const fetchedMetrics = await fetchDashboardMetrics(fetchedLocations);
        setLocations(fetchedLocations);
        setMetrics(fetchedMetrics);
        if (fetchedLocations.length > 0) {
          setSelectedLocation(fetchedLocations[0]);
        }
      } catch (e) {
        console.error("Error loading dashboard data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <p className="text-blue-200">Initializing Risk Intelligence Engine...</p>
      </div>
    );
  }

  const sortedLocations = [...locations].sort((a, b) => {
    if (sortBy === 'risk') {
      return b.metrics.score - a.metrics.score;
    }
    return b.accidents - a.accidents;
  });

  const criticalZones = locations.filter((l) => l.metrics.severity === 'critical');
  const avgRiskScore =
    locations.reduce((sum, l) => sum + l.metrics.score, 0) / (locations.length || 1);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-black">
      <MainNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            Regional Operations Command Center
          </h1>
          <p className="text-blue-200/60 uppercase tracking-widest text-xs font-semibold">Real-time road safety monitoring and risk assessment network</p>
        </div>

        {/* Dynamic Safety Alert Banner */}
        <div className="mb-8 bg-gradient-to-r from-red-600/20 to-orange-600/20 border border-red-500/30 rounded-xl p-4 flex items-start sm:items-center gap-4">
          <div className="p-2 bg-red-500/20 rounded-full shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Active Alert: High Risk Zone Detected In Your Proximity</h3>
            <p className="text-xs text-red-200/80 mt-1 font-medium">System telemetry identifies multiple critical infrastructure hazards within 50km radius. Exercise extreme caution during monsoon hours.</p>
          </div>
        </div>

        {/* KPI Cards */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <DataCard
              label="Risk Locations"
              value={metrics.totalRiskLocations}
              trend="stable"
              icon={<Users className="w-6 h-6" />}
            />
            <DataCard
              label="Critical Zones"
              value={criticalZones.length}
              trend="up"
              icon={<AlertTriangle className="w-6 h-6 text-red-500" />}
            />
            <DataCard
              label="Average Risk"
              value={Math.round(avgRiskScore)}
              unit="%"
              icon={<TrendingUp className="w-6 h-6 text-orange-500" />}
            />
            <DataCard
              label="Predicted Today"
              value={metrics.predictedAccidentsToday}
              unit="accidents"
              icon={<Activity className="w-6 h-6" />}
            />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white mb-4">Risk Distribution Map</h2>
            </div>
            <MapContainer locations={locations} onLocationSelect={setSelectedLocation} />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Selected Location Detail */}
            {selectedLocation && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
                  Selected Location
                </h3>
                <div className="glass-panel p-4 rounded-lg space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold text-white">{selectedLocation.name}</h4>
                    <p className="text-xs text-gray-400 mt-1">{selectedLocation.district}</p>
                  </div>

                  {/* Severity Gauge */}
                  <div className="flex justify-center py-2">
                    <SeverityGauge
                      value={selectedLocation.metrics.score}
                      severity={selectedLocation.metrics.severity.toUpperCase()}
                      size="sm"
                    />
                  </div>

                  {/* Details */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-400">Accidents (Historical)</span>
                      <span className="text-sm font-semibold text-white">{selectedLocation.accidents}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-400">ML Probability</span>
                      <span className="text-sm font-semibold text-blue-400">
                        {Math.round(selectedLocation.metrics.mlProbability)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-400">Last Updated</span>
                      <span suppressHydrationWarning className="text-xs text-gray-300 font-mono bg-white/5 px-2 py-0.5 rounded">
                        {new Date(selectedLocation.lastUpdated).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Top Risk Locations */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase">
                  Top Risk Areas
                </h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'risk' | 'accidents')}
                  className="text-xs bg-white/5 border border-white/10 text-gray-300 rounded px-2 py-1 hover:bg-white/10 transition-colors"
                >
                  <option value="risk">By Risk</option>
                  <option value="accidents">By Accidents</option>
                </select>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {sortedLocations.slice(0, 5).map((location, index) => (
                  <div
                    key={location.id}
                    onClick={() => setSelectedLocation(location)}
                    className="cursor-pointer transition-all"
                  >
                    <RiskScoreCard location={location} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
