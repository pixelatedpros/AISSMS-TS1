'use client';

import React, { useState } from 'react';
import MainNav from '@/components/layout/MainNav';
import { useAuth } from '@/components/auth/AuthProvider';
import { submitReport } from '@/lib/api';
import { FileText, MapPin, Send, Loader2, CheckCircle2 } from 'lucide-react';

export default function SubmitReportPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    issue_type: 'Potholes',
    description: '',
    latitude: 18.5204,
    longitude: 73.8567,
  });

  const getGeoLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData(prev => ({ ...prev, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('access_token');
    if (!token) return;

    try {
      await submitReport(token, formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
      setFormData(prev => ({ ...prev, description: '' }));
    } catch (err) {
      alert("Failed to deliver payload.");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'USER') {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200">
        <MainNav />
        <div className="flex items-center justify-center h-[80vh]">
          <p className="text-slate-400">Civilian Clearance Required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200">
      <MainNav />
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <FileText className="w-8 h-8 text-purple-500" /> Hazard Report Terminal
          </h1>
          <p className="text-purple-200/60 uppercase tracking-widest text-xs font-semibold">Crowdsourced Infrastructure Safety Network</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400">
            <CheckCircle2 className="w-6 h-6" />
            <p className="font-medium">Hazard report successfully transmitted to Command.</p>
          </div>
        )}

        <div className="glass-panel p-8 rounded-2xl border border-white/10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Category Identification</label>
                  <select 
                    value={formData.issue_type}
                    onChange={(e) => setFormData(p => ({ ...p, issue_type: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="Poor Lighting">Poor Lighting</option>
                    <option value="Potholes">Potholes / Surface Damage</option>
                    <option value="Stray Animals">Stray Animals Interruption</option>
                    <option value="No Traffic Signals">Missing Traffic Signals</option>
                    <option value="Road Curvature Risk">Blind Curve / Curvature Risk</option>
                    <option value="Water Logging">Severe Water Logging</option>
                    <option value="Other">Unclassified Hazard</option>
                  </select>
               </div>

               <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Geolocation Matrix</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={`${formData.latitude}, ${formData.longitude}`} 
                      disabled
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-400 cursor-not-allowed"
                    />
                    <button type="button" onClick={getGeoLocation} className="px-4 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 text-purple-400 rounded-xl transition-all flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </button>
                  </div>
               </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Incident Assessment Log</label>
              <textarea 
                rows={5}
                required
                value={formData.description}
                onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-slate-600"
                placeholder="Describe the hazard and potential risk to public safety..."
              ></textarea>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              Transmit Report
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
