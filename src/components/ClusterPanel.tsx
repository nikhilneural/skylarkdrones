'use client';

import React from 'react';
import type { IncidentCluster } from '@/data/overnight-events';
import type { AgentInvestigation } from '@/lib/mcp-tools';
import { ChevronRight, AlertTriangle, CheckCircle, Search, XCircle } from 'lucide-react';

interface ReviewDecision {
  clusterId: string;
  decision: 'approved' | 'escalated' | 'dismissed';
  note: string;
  timestamp: string;
}

interface ClusterPanelProps {
  clusters: IncidentCluster[];
  selectedCluster: IncidentCluster | null;
  investigations: Record<string, AgentInvestigation>;
  reviewDecisions: Record<string, ReviewDecision>;
  onSelect: (cluster: IncidentCluster) => void;
  onReview: (cluster: IncidentCluster) => void;
}

export default function ClusterPanel({
  clusters,
  selectedCluster,
  investigations,
  reviewDecisions,
  onSelect,
  onReview,
}: ClusterPanelProps) {
  // Sort clusters by severity
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...clusters].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">
        Incident Clusters
      </h3>
      <p className="text-[10px] text-slate-600 mb-3">AI identified {clusters.length} clusters from {clusters.reduce((sum, c) => sum + c.eventIds.length, 0)} events</p>

      <div className="space-y-2">
        {sorted.map(cluster => {
          const isSelected = selectedCluster?.id === cluster.id;
          const investigation = investigations[cluster.id];
          const decision = reviewDecisions[cluster.id];

          return (
            <div
              key={cluster.id}
              className={`rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-900/20 border-blue-500/40'
                  : 'bg-[#1a2332] border-[#1e3a5f] hover:border-[#2d4a6f]'
              }`}
            >
              <button
                onClick={() => onSelect(cluster)}
                className="w-full text-left p-3"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                      cluster.severity === 'critical' ? 'severity-critical' :
                      cluster.severity === 'high' ? 'severity-high' :
                      cluster.severity === 'medium' ? 'severity-medium' : 'severity-low'
                    }`}>
                      {cluster.severity.toUpperCase()}
                    </span>
                    {decision && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        decision.decision === 'escalated' ? 'bg-red-900/30 text-red-400' :
                        decision.decision === 'approved' ? 'bg-green-900/30 text-green-400' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {decision.decision === 'escalated' ? '! ESCALATED' :
                         decision.decision === 'approved' ? '\u2713 Approved' : 'Dismissed'}
                      </span>
                    )}
                  </div>
                  <ChevronRight size={12} className={`text-slate-600 transition ${isSelected ? 'rotate-90' : ''}`} />
                </div>

                <h4 className="text-xs font-medium text-white mb-1">{cluster.name}</h4>
                <p className="text-[10px] text-slate-500 line-clamp-2">{cluster.aiSummary}</p>

                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[10px] text-slate-600">{cluster.eventIds.length} events</span>
                  <span className="text-[10px] text-slate-600">|</span>
                  <span className={`text-[10px] font-medium ${
                    cluster.recommendation === 'escalate' ? 'text-red-400' :
                    cluster.recommendation === 'investigate' ? 'text-yellow-400' :
                    cluster.recommendation === 'monitor' ? 'text-blue-400' : 'text-green-400'
                  }`}>
                    {cluster.recommendation === 'escalate' ? <AlertTriangle size={10} className="inline mr-0.5" /> : null}
                    {cluster.recommendation.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-slate-600">|</span>
                  <span className="text-[10px] text-slate-500">
                    {Math.round(cluster.aiConfidence * 100)}% conf.
                  </span>
                </div>

                {/* Investigation status */}
                <div className="flex items-center gap-2 mt-2">
                  {investigation ? (
                    <span className="flex items-center gap-1 text-[10px] text-green-500">
                      <CheckCircle size={10} /> Investigated
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] text-slate-600">
                      <Search size={10} /> Click to investigate
                    </span>
                  )}
                  {!decision && investigation && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onReview(cluster); }}
                      className="text-[10px] px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded hover:bg-blue-600/30 transition"
                    >
                      Review
                    </button>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
