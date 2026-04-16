'use client';

import React from 'react';
import { Shield, Clock, Cloud, Wind, Eye } from 'lucide-react';

type ViewMode = 'overview' | 'investigate' | 'drone' | 'review' | 'briefing';

interface HeaderProps {
  currentTime: string;
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
  stats: {
    totalEvents: number;
    clusters: number;
    investigated: number;
    reviewed: number;
    escalated: number;
  };
  weather: {
    conditions: string;
    temp_c: number;
    windSpeed_kmh: number;
    windGust_kmh: number;
    visibility_km: number;
  };
}

export default function Header({ currentTime, viewMode, onViewChange, stats, weather }: HeaderProps) {
  const navItems: { mode: ViewMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'overview', label: 'Overview', icon: <Eye size={14} /> },
    { mode: 'investigate', label: 'Investigate', icon: <Shield size={14} /> },
    { mode: 'drone', label: 'Drone Ops', icon: <span className="text-xs">&#x1F6E9;&#xFE0F;</span> },
    { mode: 'review', label: 'Review', icon: <span className="text-xs">&#x2705;</span> },
    { mode: 'briefing', label: 'Briefing', icon: <span className="text-xs">&#x1F4CB;</span> },
  ];

  return (
    <header className="h-16 bg-[#111827] border-b border-[#1e3a5f] flex items-center justify-between px-4 flex-shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Shield size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">6:10 Assistant</h1>
            <p className="text-[10px] text-slate-500 leading-none mt-0.5">Ridgeway Site Intelligence</p>
          </div>
        </div>

        <div className="h-8 w-px bg-[#1e3a5f]" />

        <nav className="flex items-center gap-1">
          {navItems.map(item => (
            <button
              key={item.mode}
              onClick={() => onViewChange(item.mode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === item.mode
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-[#1a2332]'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {/* Weather */}
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Cloud size={12} />
            {weather.temp_c}°C
          </span>
          <span className="flex items-center gap-1">
            <Wind size={12} />
            {weather.windSpeed_kmh} km/h
          </span>
          <span className="text-slate-600">|</span>
          <span>{weather.conditions}</span>
        </div>

        <div className="h-8 w-px bg-[#1e3a5f]" />

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500">{stats.totalEvents} events</span>
          <span className="text-slate-500">{stats.clusters} clusters</span>
          {stats.escalated > 0 && (
            <span className="text-red-400 font-medium">{stats.escalated} escalated</span>
          )}
        </div>

        <div className="h-8 w-px bg-[#1e3a5f]" />

        {/* Time */}
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-blue-400" />
          <div>
            <span className="text-sm font-bold text-white">{currentTime}</span>
            <span className="text-[10px] text-slate-500 ml-1">IST</span>
          </div>
        </div>

        {/* Maya avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
          M
        </div>
      </div>
    </header>
  );
}
