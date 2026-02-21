'use client';

import React, { useState } from 'react';
import { Download, FileText, Check } from 'lucide-react';

interface ReportDownloaderProps {
  insights?: string[];
}

export default function ReportDownloader({
  insights = ['Times Square Peak Hour Analysis', 'Weather Impact Assessment', 'Infrastructure Risk Evaluation'],
}: ReportDownloaderProps) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState<string[]>([]);

  const handleDownload = (reportName: string) => {
    setDownloading(reportName);
    // Simulate download
    setTimeout(() => {
      setDownloading(null);
      setDownloaded((prev) => [...prev, reportName]);
    }, 1000);
  };

  return (
    <div className="glass-panel p-6 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">AI Reports</h3>
      </div>

      <p className="text-sm text-gray-400 mb-4">
        Download detailed analysis reports with AI-generated insights
      </p>

      <div className="space-y-2 mb-6">
        {[
          { name: 'Executive Summary', description: 'Key findings and recommendations' },
          { name: 'Detailed Analysis', description: 'Full technical report with data visualizations' },
          { name: 'Action Plan', description: 'Prioritized implementation roadmap' },
        ].map((report) => (
          <button
            key={report.name}
            onClick={() => handleDownload(report.name)}
            disabled={downloading === report.name}
            className={`
              w-full p-3 rounded-lg border transition-all duration-200
              text-left flex items-center gap-3
              ${
                downloaded.includes(report.name)
                  ? 'bg-green-500/10 border-green-500/30'
                  : 'bg-white/5 border-white/10 hover:bg-white/8'
              }
              disabled:opacity-50
            `}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{report.name}</p>
              <p className="text-xs text-gray-400 mt-1">{report.description}</p>
            </div>

            {downloaded.includes(report.name) ? (
              <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
            ) : (
              <Download
                className={`w-5 h-5 flex-shrink-0 transition-all ${
                  downloading === report.name
                    ? 'animate-spin text-blue-400'
                    : 'text-gray-400 group-hover:text-white'
                }`}
              />
            )}
          </button>
        ))}
      </div>

      {/* Last Generated */}
      <div className="pt-4 border-t border-white/10">
        <p className="text-xs text-gray-400 mb-2">Last Generated</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-white">January 22, 2024</span>
          <span className="text-xs text-gray-500">2 hours ago</span>
        </div>
      </div>

      {/* Regenerate Button */}
      <button
        className="
          w-full mt-4 px-4 py-2 rounded-lg
          bg-blue-600/20 border border-blue-500/30
          text-blue-400 text-sm font-semibold
          hover:bg-blue-600/30 hover:border-blue-500/50
          transition-all duration-200
        "
      >
        Regenerate All Reports
      </button>
    </div>
  );
}
