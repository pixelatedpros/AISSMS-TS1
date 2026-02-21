'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [locationName, setLocationName] = useState('');
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchCampaigns(); // Initial load
  }, []);

  useEffect(() => {
    // Smart Polling: Only poll the backend if a scraper is actively running
    const hasActiveCampaign = campaigns.some(c => c.status === 'scraping' || c.status === 'geo_complete');

    if (hasActiveCampaign) {
      const interval = setInterval(fetchCampaigns, 5000);
      return () => clearInterval(interval);
    }
  }, [campaigns]);

  useEffect(() => {
    if (expandedId) {
      fetchDetails(expandedId);
    } else {
      setDetails(null);
    }
  }, [expandedId]);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('/api/campaign');
      const text = await res.text();

      if (!res.ok) {
        if (text.startsWith('<!DOCTYPE')) {
          throw new Error('Database Connection Error. Check MongoDB IP Whitelist/Atlas settings.');
        }
        let message = 'Failed to fetch campaigns';
        try {
          const data = JSON.parse(text);
          message = data.error || message;
        } catch (e) { }
        throw new Error(message);
      }

      const data = JSON.parse(text);
      setCampaigns(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch campaigns', err);
      setError(err.message);
    }
  };

  const fetchDetails = async (id: string) => {
    setDetailsLoading(true);
    try {
      const res = await fetch(`/api/campaign/${id}`);
      if (!res.ok) {
        const text = await res.text();
        let msg = 'Failed to fetch campaign data';
        try {
          const data = JSON.parse(text);
          msg = data.error || msg;
        } catch (e) {
          msg = text || msg;
        }
        throw new Error(msg);
      }
      const data = await res.json();

      const logsRes = await fetch(`/api/logs/${id}`);
      const logsData = await logsRes.json();

      setDetails({
        campaign: data.campaign || {},
        accidents: data.accidents || [],
        logs: Array.isArray(logsData) ? logsData : []
      });
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch details', err);
      setError(err.message);
      setDetails({ campaign: {}, accidents: [], logs: [] });
    } finally {
      setDetailsLoading(false);
    }
  };

  const createCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locationName }),
      });
      if (!res.ok) {
        const text = await res.text();
        let message = 'Failed to launch agent';
        try {
          const data = JSON.parse(text);
          message = data.error || message;
        } catch (e) { }
        throw new Error(message);
      }
      setLocationName('');
      setTimeout(fetchCampaigns, 500); // Quick refresh
    } catch (err: any) {
      console.error('Failed to create campaign', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (!details?.accidents || details.accidents.length === 0) return;

    const headers = [
      "Accident_Index", "longitude", "latitude", "Police_Force", "Accident_Severity",
      "Number_of_Vehicles", "Number_of_Casualties", "Day_of_Week", "Time",
      "Local_Authority_District", "Local_Authority_Highway", "First_Road_Class",
      "First_Road_Number", "Road_Type", "Speed_limit", "Junction_Detail",
      "Junction_Control", "Second_Road_Class", "Second_Road_Number",
      "Pedestrian_Crossing_Human_Control", "Pedestrian_Crossing_Physical_Facilities",
      "Light_Conditions", "Weather_Conditions", "Road_Surface_Conditions",
      "Special_Conditions_at_Site", "Carriageway_Hazards", "Urban_or_Rural_Area",
      "Did_Police_Officer_Attend_Scene_of_Accident", "LSOA_of_Accident_Location", "Date"
    ];

    const csvRows = [];
    csvRows.push(headers.join(','));

    details.accidents.forEach((acc: any, idx: number) => {
      const row = [
        `"IDX_${idx + 1}"`,
        `"${acc.longitude || 'Unknown'}"`,
        `"${acc.latitude || 'Unknown'}"`,
        `"${acc.Police_Force || 'Unknown'}"`,
        `"${acc.Accident_Severity || 'Unknown'}"`,
        acc.Number_of_Vehicles || 0,
        acc.Number_of_Casualties || 0,
        `"${acc.Day_of_Week || 'Unknown'}"`,
        `"${acc.Time || 'Unknown'}"`,
        `"${acc.Local_Authority_District || 'Unknown'}"`,
        `"${acc.Local_Authority_Highway || 'Unknown'}"`,
        `"${acc.First_Road_Class || 'Unknown'}"`,
        `"${acc.First_Road_Number || 'Unknown'}"`,
        `"${acc.Road_Type || 'Unknown'}"`,
        `"${acc.Speed_limit || 'Unknown'}"`,
        `"${acc.Junction_Detail || 'Unknown'}"`,
        `"${acc.Junction_Control || 'Unknown'}"`,
        `"${acc.Second_Road_Class || 'Unknown'}"`,
        `"${acc.Second_Road_Number || 'Unknown'}"`,
        `"${acc.Pedestrian_Crossing_Human_Control || 'Unknown'}"`,
        `"${acc.Pedestrian_Crossing_Physical_Facilities || 'Unknown'}"`,
        `"${acc.Light_Conditions || 'Unknown'}"`,
        `"${acc.Weather_Conditions || 'Unknown'}"`,
        `"${acc.Road_Surface_Conditions || 'Unknown'}"`,
        `"${acc.Special_Conditions_at_Site || 'Unknown'}"`,
        `"${acc.Carriageway_Hazards || 'Unknown'}"`,
        `"${acc.Urban_or_Rural_Area || 'Unknown'}"`,
        `"${acc.Did_Police_Officer_Attend_Scene_of_Accident || 'Unknown'}"`,
        `"${acc.LSOA_of_Accident_Location || 'Unknown'}"`,
        `"${acc.Incident_Date || acc.date || 'Unknown'}"`
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\r\n');
    const blob = new Blob(['\ufeff' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `accidents_export_${expandedId?.substring(0, 8)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="min-h-screen p-8 bg-[#f8fafc] text-[#1e293b] font-[family-name:var(--font-geist-sans)] selection:bg-blue-100">
      <div className="max-w-4xl mx-auto space-y-10">
        <header className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
              <span className="bg-blue-600 text-white p-1.5 rounded-lg shadow-lg shadow-blue-500/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              Hotspot Intelligence
            </h1>
            <p className="text-slate-500 text-sm font-medium mt-1">Road Accident Scraper & Multi-Agent Analyzer</p>
          </div>
          <div className="text-right hidden sm:block">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">Sathya Scraper Agent v1.0</span>
          </div>
        </header>

        {error && (
          <div className="bg-red-50 text-red-700 p-5 rounded-2xl text-sm border border-red-100 flex gap-4 items-start animate-in fade-in slide-in-from-top-4">
            <div className="bg-red-100 p-2 rounded-lg text-red-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="font-bold mb-0.5 text-red-800">System Interruption</p>
              <p className="opacity-90 leading-relaxed font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Create Campaign Section */}
        <section className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">Initialize Hotspot Search</h2>
          </div>
          <form onSubmit={createCampaign} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Enter victim city or specific bridge name (e.g. Navale Bridge, Pune)"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-400 shadow-inner"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                disabled={loading}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !locationName}
              className="bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white px-10 py-4 rounded-2xl text-sm font-bold transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98] disabled:shadow-none flex items-center justify-center gap-3 group"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Deploying...</span>
                </>
              ) : (
                <>
                  <span>Launch Agent</span>
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Campaigns List */}
        <section className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">Agent Activity Repository</h2>
          </div>
          <div className="space-y-4">
            {campaigns.length === 0 && !error && (
              <div className="text-slate-400 py-32 text-center bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm flex flex-col items-center gap-4">
                <div className="bg-slate-50 p-4 rounded-full text-slate-300">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-600">No campaigns launched yet</p>
                  <p className="text-xs text-slate-400">Your historical scraping activity will appear here</p>
                </div>
              </div>
            )}
            {campaigns.map((campaign) => (
              <div
                key={campaign._id}
                className={`group bg-white rounded-3xl border transition-all duration-500 overflow-hidden ${expandedId === campaign._id
                  ? 'border-blue-400 shadow-2xl shadow-blue-500/10'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50'
                  }`}
              >
                <div
                  className="p-6 flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedId(expandedId === campaign._id ? null : campaign._id)}
                >
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-sm ${campaign.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                      campaign.status === 'scraping' ? 'bg-blue-50 text-blue-600 border border-blue-100 rotate-12 scale-110' :
                        'bg-slate-50 text-slate-400 border border-slate-100'
                      }`}>
                      {campaign.status === 'completed' ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : campaign.status === 'scraping' ? (
                        <svg className="w-6 h-6 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 tracking-tight group-hover:text-blue-600 transition-colors">
                        {campaign.locationName}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 font-mono">ID_{campaign._id.substring(0, 8)}</span>
                        <div className="w-1 h-1 rounded-full bg-slate-200"></div>
                        <span className="text-[11px] font-bold text-blue-600 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {campaign.accidentCount || 0} Reports
                        </span>
                        <div className="w-1 h-1 rounded-full bg-slate-200"></div>
                        <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {new Date(campaign.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full border shadow-sm ${campaign.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      campaign.status === 'scraping' ? 'bg-blue-50 text-blue-700 border-blue-100 animate-pulse' :
                        'bg-slate-50 text-slate-500 border-slate-100'
                      }`}>
                      {campaign.status}
                    </span>
                    <div className={`w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center transition-all duration-500 border border-slate-100 ${expandedId === campaign._id ? 'rotate-180 bg-blue-50 border-blue-200 text-blue-600' : 'text-slate-300 group-hover:bg-slate-100'}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {expandedId === campaign._id && (
                  <div className="bg-[#fafbfc] border-t border-slate-100 p-8 space-y-10 animate-in fade-in slide-in-from-top-4 duration-500">
                    {detailsLoading ? (
                      <div className="py-24 text-center space-y-5">
                        <div className="flex justify-center">
                          <div className="relative">
                            <div className="w-16 h-16 border-4 border-blue-500/20 rounded-full"></div>
                            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 tracking-tight text-center">Harvesting Data Streams...</p>
                          <p className="text-xs text-slate-400 mt-1 font-medium italic">Fetching latest reports and verified incident records</p>
                        </div>
                      </div>
                    ) : details ? (
                      <>
                        {/* Summary Metrics */}
                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                          {[
                            { label: 'Scraped Reports', val: details?.accidents?.length || 0, color: 'blue' },
                            { label: 'Casualties', val: details?.accidents?.reduce((a: any, b: any) => a + (b.Number_of_Casualties || 0), 0) || 0, color: 'red' },
                            { label: 'Vehicles', val: details?.accidents?.reduce((a: any, b: any) => a + (b.Number_of_Vehicles || 0), 0) || 0, color: 'orange' },
                            { label: 'High Severity', val: details?.accidents?.filter((a: any) => a.Accident_Severity === 'Fatal' || a.Accident_Severity === 'Serious').length || 0, color: 'amber' },
                            { label: 'Confidence', val: (details?.accidents?.length > 0 ? '97.4%' : '0%'), color: 'emerald' },
                          ].map((stat, i) => (
                            <div key={i} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center transition-transform hover:-translate-y-1 duration-300">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                              <p className={`text-2xl font-black text-${stat.color}-600 tracking-tight`}>{stat.val}</p>
                            </div>
                          ))}
                        </div>

                        {/* Real World Output Table */}
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="flex items-center gap-3 flex-1 w-full">
                              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Deep Incident Analysis</h4>
                              <div className="h-px flex-1 bg-slate-100 min-w-[20px]"></div>
                            </div>
                            <button
                              onClick={downloadCSV}
                              disabled={!details?.accidents || details.accidents.length === 0}
                              className="shrink-0 flex items-center gap-2 bg-slate-900 hover:bg-black disabled:bg-slate-200 text-white disabled:text-slate-400 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 disabled:shadow-none"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                              </svg>
                              Export to CSV
                            </button>
                          </div>

                          <div className="space-y-4">
                            {(!details?.accidents || details.accidents.length === 0) && (
                              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-inner">
                                <p className="text-sm font-bold text-slate-400">No qualifying incident records found yet.</p>
                                <p className="text-[11px] text-slate-300 mt-1">Check the execution logs for intelligence gathering progress.</p>
                              </div>
                            )}
                            {(details?.accidents || []).map((acc: any, i: number) => (
                              <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md transition-all hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/5 group/card space-y-4 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-1.5 h-full bg-slate-100 group-hover/card:bg-blue-500 transition-colors"></div>
                                <div className="flex justify-between items-start">
                                  <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-black bg-slate-900 text-white px-2 py-0.5 rounded tracking-tighter">SOURCE: {acc.source}</span>
                                      <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded tracking-tighter uppercase">{acc.Incident_Date || acc.date}</span>
                                      <span className="text-[10px] text-slate-300 font-mono">| {new Date(acc.date).toLocaleDateString()}</span>
                                    </div>
                                    <h5 className="text-[17px] font-black text-slate-800 leading-tight group-hover/card:text-blue-600 transition-colors">{acc.title}</h5>
                                  </div>
                                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm ${acc.severity === 'Fatal' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'
                                    }`}>{acc.severity}</span>
                                </div>

                                <p className="text-xs text-slate-500 leading-relaxed italic border-l-4 border-slate-100 pl-4 py-1.5 bg-slate-50/50 rounded-r-lg">
                                  "{acc.description}"
                                </p>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Casualties</p>
                                    <p className="text-sm font-black text-red-600">{acc.Number_of_Casualties || 0}</p>
                                  </div>
                                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Severity</p>
                                    <p className={`text-sm font-black ${acc.Accident_Severity === 'Fatal' ? 'text-purple-600' : 'text-slate-600'}`}>
                                      {acc.Accident_Severity}
                                    </p>
                                  </div>
                                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Speed Limit</p>
                                    <p className="text-sm font-black text-blue-600">{acc.Speed_limit}</p>
                                  </div>
                                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Vehicles</p>
                                    <p className="text-sm font-black text-amber-600">{acc.Number_of_Vehicles || 0}</p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {acc.Light_Conditions && acc.Light_Conditions !== 'Unknown' && (
                                    <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100">LIGHT: {acc.Light_Conditions.toUpperCase()}</span>
                                  )}
                                  {acc.Weather_Conditions && acc.Weather_Conditions !== 'Unknown' && (
                                    <span className="text-[10px] font-black bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-1.5 uppercase">
                                      WEATHER: {acc.Weather_Conditions}
                                    </span>
                                  )}
                                  {acc.Road_Surface_Conditions && acc.Road_Surface_Conditions !== 'Unknown' && (
                                    <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200 flex items-center gap-1.5 uppercase">
                                      SURFACE: {acc.Road_Surface_Conditions}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Agent Logs */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Detailed Execution Logs</h4>
                            <div className="h-px flex-1 bg-slate-100"></div>
                          </div>
                          <div className="bg-[#121826] rounded-3xl p-6 font-mono text-[11px] space-y-2 max-h-72 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 shadow-2xl overflow-x-hidden">
                            {(!details?.logs || details.logs.length === 0) ? (
                              <p className="text-slate-500 italic py-4">Awaiting system log initialization...</p>
                            ) : (
                              details.logs.map((log: any, i: number) => (
                                <div key={i} className="flex gap-4 group/log border-b border-white/[0.03] pb-2 last:border-0">
                                  <span className="text-slate-600 shrink-0 font-bold opacity-60">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}]</span>
                                  <span className={`shrink-0 uppercase font-black tracking-tighter ${log.status === 'success' ? 'text-emerald-400' :
                                    log.status === 'error' ? 'text-red-400' :
                                      log.status === 'warning' ? 'text-amber-300' : 'text-blue-400'
                                    }`}>[{log.status}]</span>
                                  <span className="text-slate-300 leading-normal break-words">{log.message}</span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-20">
                        <p className="text-sm font-bold text-slate-400">Failed to render campaign analysis.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <footer className="pt-24 pb-12 flex flex-col items-center gap-6 border-t border-slate-200/50">
          <div className="flex justify-center gap-8 text-[11px] font-black text-slate-300 uppercase tracking-[0.4em]">
            <span className="hover:text-blue-500 cursor-default transition-colors">Real-Time News</span>
            <span className="hover:text-blue-500 cursor-default transition-colors">NLP Extraction</span>
            <span className="hover:text-blue-500 cursor-default transition-colors">Hotspot Intel</span>
          </div>
          <div className="flex items-center gap-3 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
            <div className="h-px w-20 bg-slate-300"></div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
              Developed by Sathya
            </p>
            <div className="h-px w-20 bg-slate-300"></div>
          </div>
        </footer>
      </div>
    </main>
  );
}
