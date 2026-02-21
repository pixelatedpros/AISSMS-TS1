'use client';

import React, { useState, useEffect } from 'react';
import MainNav from '@/components/layout/MainNav';
import { useAuth } from '@/components/auth/AuthProvider';
import { fetchAllReports } from '@/lib/api';
import { FileText, Map, AlertTriangle, CheckCircle, Clock, Loader2 } from 'lucide-react';

export default function AdminReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const data = await fetchAllReports(token);
        setReports(data.reverse());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.role === 'ADMIN') loadReports();
  }, [user]);

  const updateStatus = async (id: number, status: string) => {
    const token = localStorage.getItem('access_token');
    try {
      await fetch(`http://localhost:8000/api/v1/reports/admin/${id}/status?status=${status}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setReports(reports.map(r => r.id === id ? { ...r, status } : r));
    } catch (e) {
      console.error(e);
    }
  };

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200">
        <MainNav />
        <div className="flex items-center justify-center h-[80vh]">
          <p className="text-slate-400">Command Clearance Required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200">
      <MainNav />
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <FileText className="w-8 h-8 text-blue-500" /> Civil Report Queue
            </h1>
            <p className="text-blue-200/60 uppercase tracking-widest text-xs font-semibold">Active community infrastructure hazard reports</p>
          </div>
          <div className="flex gap-2">
             <div className="px-4 py-2 glass-panel rounded-lg text-sm text-yellow-400 font-bold border-yellow-500/20">{reports.filter(r=>r.status === 'PENDING').length} PENDING</div>
             <div className="px-4 py-2 glass-panel rounded-lg text-sm text-green-400 font-bold border-green-500/20">{reports.filter(r=>r.status === 'RESOLVED').length} RESOLVED</div>
          </div>
        </div>

        {loading ? (
           <div className="flex justify-center p-12">
             <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
           </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reports.length === 0 ? (
               <div className="p-8 text-center text-slate-500 glass-panel rounded-2xl">No reports logged in system.</div>
            ) : reports.map((report) => (
              <div key={report.id} className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-white">{report.issue_type}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                      report.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400' :
                      report.status === 'APPROVED' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {report.status}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed">{report.description}</p>
                  
                  <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                     <span className="flex items-center gap-1"><Map className="w-3 h-3"/> {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}</span>
                     <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {new Date(report.created_at).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                   {report.status !== 'APPROVED' && report.status !== 'RESOLVED' && (
                     <button onClick={() => updateStatus(report.id, 'APPROVED')} className="flex-1 md:flex-none px-4 py-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-400 rounded-lg text-xs font-bold transition-all flex justify-center items-center gap-2">
                       <CheckCircle className="w-4 h-4"/> Approve
                     </button>
                   )}
                   {report.status !== 'RESOLVED' && (
                     <button onClick={() => updateStatus(report.id, 'RESOLVED')} className="flex-1 md:flex-none px-4 py-2 bg-green-600/20 hover:bg-green-600/40 border border-green-500/30 text-green-400 rounded-lg text-xs font-bold transition-all flex justify-center items-center gap-2">
                       <CheckCircle className="w-4 h-4"/> Resolve
                     </button>
                   )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
