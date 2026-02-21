'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Activity, Map, Cpu } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 overflow-hidden relative">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-purple-600/10 rounded-full blur-[100px] mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]" />
      </div>

      <nav className="relative z-10 border-b border-white/10 bg-slate-950/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 border border-white/10">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-lg tracking-wide leading-tight">MoRTH Safety Command</h1>
              <p className="text-[10px] text-blue-400 font-semibold tracking-widest uppercase">National Highway Authority</p>
            </div>
          </div>
          <div>
            <Link 
              href="/dashboard"
              className="px-6 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition text-sm font-semibold flex items-center gap-2 text-white"
            >
              Access Command Center
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Live MVP System Active
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-100 via-indigo-100 to-slate-300 mb-8 whitespace-pre-line tracking-tight leading-tight">
            Preventing Tragedies With{'\n'}AI-Driven Risk Intelligence
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            A state-of-the-art hackathon MVP leveraging OpenStreetMap geo-analysis, Machine Learning, and DBSCAN clustering to predict and neutralize road accident hotspots before they occur.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/dashboard"
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-1 transition-all flex items-center gap-3 w-full sm:w-auto justify-center"
            >
              Launch Dashboard <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              href="/dashboard/analyzer"
              className="px-8 py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold transition-all flex items-center gap-3 w-full sm:w-auto justify-center"
            >
              Test OSM Analyzer
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32">
          {[
            {
              icon: <Map className="w-6 h-6 text-blue-400" />,
              title: "DBSCAN Clustering",
              description: "Identifies statistically significant crash clusters in geospatial data ignoring ambient noise."
            },
            {
              icon: <Cpu className="w-6 h-6 text-purple-400" />,
              title: "Hybrid AI Engine",
              description: "Combines Random Forest tree heuristics with mathematical infrastructure weight modeling."
            },
            {
              icon: <Activity className="w-6 h-6 text-green-400" />,
              title: "Live Express/OSM",
              description: "Connects stateless Express APIs directly into Overpass telemetry for real-time intersection stats."
            }
          ].map((feature, idx) => (
            <div key={idx} className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
