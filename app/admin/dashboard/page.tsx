'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Database, FileText, Activity, Users, Radio, ServerCrash, CheckCircle2 } from 'lucide-react';

interface Forecast {
  id?: string;
  season?: string;
  region?: string;
  created_at?: string;
  user_id?: string;
  [key: string]: unknown;
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [pipelineStats, setPipelineStats] = useState({ totalSignals: 0, lastRun: null as string | null });

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase
        .from('forecasts')
        .select('*')
        .order('created_at', { ascending: false });
        
      const { count: metricsCount } = await supabase
        .from('trend_metrics')
        .select('*', { count: 'exact', head: true });

      const { data: latestMetric } = await supabase
        .from('trend_metrics')
        .select('extracted_at')
        .order('extracted_at', { ascending: false })
        .limit(1);

      if (error) {
        console.error("Supabase Error:", error);
        setForecasts([]);
      } else if (data) {
        setForecasts(data);
      }

      setPipelineStats({
        totalSignals: metricsCount || 0,
        lastRun: latestMetric?.[0]?.extracted_at || null
      });
    } catch (err) {
      console.error("Fetch failed:", err);
      setForecasts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Avoid hydration exact mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return (
      <div className="flex-1 flex justify-center flex-col items-center min-h-screen bg-[#0D0D0D]">
        <div className="w-8 h-8 border-4 border-[#2A2A2A] border-t-[#C5A267] rounded-full animate-spin mb-4"></div>
        <p className="text-[#C5A267] text-[10px] uppercase tracking-[0.2em] font-bold">Initializing Command Center...</p>
      </div>
    );
  }

  const totalForecasts = forecasts.length;
  const uniqueUsers = new Set(forecasts.map(f => f.user_id)).size;
  const thisMonthForecasts = forecasts.filter(f => {
    if (!f.created_at) return false;
    const d = new Date(f.created_at as string);
    return d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear();
  }).length;

  return (
    <div className="min-h-screen bg-[#0D0D0D] pb-20">
      <div className="bg-[#141414] border-b border-[#2A2A2A] pb-32">
        <header className="py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <div>
              <h2 className="text-[10px] uppercase tracking-[0.4em] text-[#C5A267] font-bold mb-1">Observation Deck</h2>
              <h1 className="text-3xl font-serif text-[#E0D8D0]">System Admin</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 border border-[#C5A267]/30 text-[#C5A267]">
                <Radio className="w-3 h-3" />
                Data Stream
              </div>
            </div>
          </div>
        </header>
      </div>

      <main className="-mt-32">
        <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          
          <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50 mb-4">Pipeline Health</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50">Database Signals</h3>
                <Database className="w-4 h-4 text-[#C5A267]" />
              </div>
              <div className="flex items-end gap-3">
                <p className="text-4xl font-serif text-[#E0D8D0]">{pipelineStats.totalSignals}</p>
                <p className="text-xs text-[#E0D8D0]/50 mb-1">Total Keywords Indexed</p>
              </div>
            </div>

            <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50">Scraper Status</h3>
                {pipelineStats.lastRun ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                ) : (
                  <ServerCrash className="w-4 h-4 text-red-500" />
                )}
              </div>
              <div>
                <p className="text-xl font-serif text-[#E0D8D0] truncate">
                  {pipelineStats.lastRun ? new Date(pipelineStats.lastRun).toLocaleString() : 'No Data Found'}
                </p>
                <p className="text-xs text-[#E0D8D0]/50 mt-1">Last Successful Extraction</p>
              </div>
            </div>
          </div>

          <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50 mb-4">Platform Usage</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50">Total Forecasts</h3>
                <Database className="w-4 h-4 text-[#C5A267]" />
              </div>
              <p className="text-4xl font-serif text-[#E0D8D0]">{totalForecasts}</p>
            </div>
            
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50">Active Users</h3>
                <Users className="w-4 h-4 text-[#C5A267]" />
              </div>
              <p className="text-4xl font-serif text-[#E0D8D0]">{uniqueUsers}</p>
            </div>

            <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50">Generated This Month</h3>
                <Activity className="w-4 h-4 text-[#C5A267]" />
              </div>
              <p className="text-4xl font-serif text-[#E0D8D0]">{thisMonthForecasts}</p>
            </div>
          </div>

          <div className="bg-[#1A1A1A] border border-[#2A2A2A]">
            <div className="px-6 py-5 border-b border-[#2A2A2A] flex justify-between items-center">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]/50">Incoming Data Stream</h3>
            </div>
            
            {forecasts.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-[#E0D8D0]/30" />
                <h3 className="mt-2 text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]">No Activity</h3>
                <p className="mt-1 text-sm text-[#E0D8D0]/60">Waiting for incoming forecasts...</p>
              </div>
            ) : (
              <ul role="list" className="divide-y divide-[#2A2A2A] max-h-[600px] overflow-y-auto">
                {forecasts.map((item, index) => (
                  <li 
                    key={item.id || index} 
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-x-6 py-5 px-6 hover:bg-[#141414] transition-colors animate-in fade-in slide-in-from-top-4 duration-500"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-x-3">
                        <p className="text-sm font-semibold leading-6 text-[#E0D8D0]">{item.season || 'Unknown Season'}</p>
                        <p className="border border-[#C5A267]/30 bg-[#C5A267]/10 whitespace-nowrap px-1.5 py-0.5 text-[10px] uppercase tracking-widest font-bold text-[#C5A267]">
                          {item.region || 'Unknown Region'}
                        </p>
                      </div>
                      <div className="mt-1 flex items-center gap-x-2 text-xs leading-5 text-[#E0D8D0]/50">
                        <p className="whitespace-nowrap font-mono text-[10px]">
                          {item.created_at ? new Date(item.created_at).toLocaleString() : 'Just now'}
                        </p>
                        <svg viewBox="0 0 2 2" className="h-0.5 w-0.5 fill-current opacity-50">
                          <circle cx={1} cy={1} r={1} />
                        </svg>
                        <p className="truncate uppercase tracking-widest text-[9px] font-mono">User ID: {item.user_id ? item.user_id.slice(0, 8) : 'Unknown'}...</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
