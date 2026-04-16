'use client';

import React, { useState } from 'react';
import type { OvernightEvent, IncidentCluster, DronePatrol } from '@/data/overnight-events';
import type { AgentInvestigation } from '@/lib/mcp-tools';
import { format } from 'date-fns';
import { FileText, AlertTriangle, CheckCircle, XCircle, Clock, Shield, Printer, ChevronDown, ChevronUp } from 'lucide-react';

interface ReviewDecision {
  clusterId: string;
  decision: 'approved' | 'escalated' | 'dismissed';
  note: string;
  timestamp: string;
}

interface BriefingPanelProps {
  clusters: IncidentCluster[];
  investigations: Record<string, AgentInvestigation>;
  reviewDecisions: Record<string, ReviewDecision>;
  events: OvernightEvent[];
  patrols: DronePatrol[];
  weather: {
    conditions: string;
    temp_c: number;
    windSpeed_kmh: number;
    windGust_kmh: number;
    visibility_km: number;
    sunrise: string;
  };
}

export default function BriefingPanel({ clusters, investigations, reviewDecisions, events, patrols, weather }: BriefingPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    escalated: true,
    investigated: true,
    dismissed: false,
    drone: false,
    recommendations: true,
  });

  const toggleSection = (key: string) =>
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const escalatedClusters = clusters.filter(c => reviewDecisions[c.id]?.decision === 'escalated');
  const approvedClusters = clusters.filter(c => reviewDecisions[c.id]?.decision === 'approved');
  const dismissedClusters = clusters.filter(c => reviewDecisions[c.id]?.decision === 'dismissed');
  const unreviewedClusters = clusters.filter(c => !reviewDecisions[c.id]);

  const criticalEvents = events.filter(e => e.severity === 'critical' || e.severity === 'high');
  const resolvedCount = events.filter(e => e.resolved).length;

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6">
        {/* Briefing Header */}
        <div className="bg-[#1a2332] rounded-xl border border-[#1e3a5f] p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <FileText size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Morning Briefing</h1>
                <p className="text-xs text-slate-400">Ridgeway Site | {format(new Date(), 'EEEE, MMMM d, yyyy')} | Prepared at 06:10 AM</p>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[#0d1117] text-slate-400 rounded-lg hover:text-white transition border border-[#1e3a5f]"
            >
              <Printer size={12} /> Print
            </button>
          </div>

          <div className="grid grid-cols-5 gap-3">
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-white">{events.length}</p>
              <p className="text-[10px] text-slate-500">Total Events</p>
            </div>
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-red-400">{escalatedClusters.length}</p>
              <p className="text-[10px] text-slate-500">Escalated</p>
            </div>
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-400">{resolvedCount}</p>
              <p className="text-[10px] text-slate-500">Resolved</p>
            </div>
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-400">{patrols.length}</p>
              <p className="text-[10px] text-slate-500">Drone Patrols</p>
            </div>
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-slate-300">{clusters.length}</p>
              <p className="text-[10px] text-slate-500">Clusters Analyzed</p>
            </div>
          </div>

          {/* Weather */}
          <div className="mt-3 flex items-center gap-4 text-[10px] text-slate-500">
            <span>Weather: {weather.conditions}</span>
            <span>Temp: {weather.temp_c}°C</span>
            <span>Wind: {weather.windSpeed_kmh} km/h (gusts {weather.windGust_kmh})</span>
            <span>Sunrise: {weather.sunrise}</span>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="bg-[#1a2332] rounded-xl border border-[#1e3a5f] p-5 mb-4">
          <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Shield size={14} className="text-blue-400" /> Executive Summary
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Overnight period recorded <strong>{events.length} security events</strong> across {new Set(events.map(e => e.zone)).size} zones.
            The AI system identified <strong>{clusters.length} incident clusters</strong> and conducted automated investigations.
            {escalatedClusters.length > 0 && (
              <span className="text-red-400 font-medium"> {escalatedClusters.length} cluster(s) require immediate leadership attention.</span>
            )}
            {' '}{dismissedClusters.length} cluster(s) were dismissed as routine or environmental.
            {' '}{patrols.length} drone patrols were completed with {patrols.reduce((sum, p) => sum + p.findings.length, 0)} total findings.
          </p>
        </div>

        {/* Escalated Items - Most Important */}
        {escalatedClusters.length > 0 && (
          <Section
            title={`Escalated - Requires Attention (${escalatedClusters.length})`}
            icon={<AlertTriangle size={14} className="text-red-400" />}
            color="border-red-800/40 bg-red-950/10"
            isExpanded={expandedSections.escalated}
            onToggle={() => toggleSection('escalated')}
          >
            {escalatedClusters.map(cluster => (
              <ClusterBriefing key={cluster.id} cluster={cluster} decision={reviewDecisions[cluster.id]} investigation={investigations[cluster.id]} />
            ))}
          </Section>
        )}

        {/* Needs Investigation */}
        {approvedClusters.filter(c => c.recommendation === 'investigate' || c.recommendation === 'escalate').length > 0 && (
          <Section
            title="Approved AI Assessments - Action Items"
            icon={<CheckCircle size={14} className="text-yellow-400" />}
            color="border-yellow-800/40 bg-yellow-950/10"
            isExpanded={expandedSections.investigated}
            onToggle={() => toggleSection('investigated')}
          >
            {approvedClusters
              .filter(c => c.recommendation === 'investigate' || c.recommendation === 'escalate')
              .map(cluster => (
                <ClusterBriefing key={cluster.id} cluster={cluster} decision={reviewDecisions[cluster.id]} investigation={investigations[cluster.id]} />
              ))}
          </Section>
        )}

        {/* Dismissed */}
        <Section
          title={`Dismissed / Routine (${dismissedClusters.length + approvedClusters.filter(c => c.recommendation === 'dismiss' || c.recommendation === 'monitor').length})`}
          icon={<XCircle size={14} className="text-slate-500" />}
          color="border-slate-700/40"
          isExpanded={expandedSections.dismissed}
          onToggle={() => toggleSection('dismissed')}
        >
          {[...dismissedClusters, ...approvedClusters.filter(c => c.recommendation === 'dismiss' || c.recommendation === 'monitor')].map(cluster => (
            <div key={cluster.id} className="flex items-center justify-between py-2 border-b border-[#1e3a5f] last:border-0">
              <div>
                <span className="text-xs text-slate-300">{cluster.name}</span>
                <p className="text-[10px] text-slate-500">{cluster.aiSummary.substring(0, 100)}...</p>
              </div>
              <span className="text-[10px] text-slate-600">
                {reviewDecisions[cluster.id]?.decision || cluster.recommendation}
              </span>
            </div>
          ))}
        </Section>

        {/* Drone Summary */}
        <Section
          title={`Drone Operations (${patrols.length} patrols)`}
          icon={<span>&#x1F6E9;&#xFE0F;</span>}
          color="border-blue-800/40 bg-blue-950/10"
          isExpanded={expandedSections.drone}
          onToggle={() => toggleSection('drone')}
        >
          {patrols.map(patrol => (
            <div key={patrol.id} className="mb-3 last:mb-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-white">{patrol.droneId}</span>
                <span className="text-[10px] text-slate-500">
                  {format(new Date(patrol.startTime), 'HH:mm')} - {format(new Date(patrol.endTime), 'HH:mm')}
                </span>
              </div>
              <ul className="space-y-0.5">
                {patrol.findings.map((finding, i) => (
                  <li key={i} className="text-[10px] text-slate-400 flex items-start gap-1.5">
                    <span className="text-blue-500">&bull;</span> {finding}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>

        {/* Recommendations */}
        <Section
          title="Recommended Follow-Up Actions"
          icon={<CheckCircle size={14} className="text-green-400" />}
          color="border-green-800/40 bg-green-950/10"
          isExpanded={expandedSections.recommendations}
          onToggle={() => toggleSection('recommendations')}
        >
          <ul className="space-y-2">
            {escalatedClusters.length > 0 && (
              <li className="flex items-start gap-2">
                <span className="text-red-400 text-xs mt-0.5">1.</span>
                <div>
                  <span className="text-xs text-white font-medium">Investigate Block C / Gate 3 activity</span>
                  <p className="text-[10px] text-slate-400">Review camera footage from CAM-C4. Contact HR about Vikram Rao&apos;s contract status. Physical inspection of fence section W-7.</p>
                </div>
              </li>
            )}
            <li className="flex items-start gap-2">
              <span className="text-yellow-400 text-xs mt-0.5">2.</span>
              <div>
                <span className="text-xs text-white font-medium">Forklift FK-03 in Equipment Yard</span>
                <p className="text-[10px] text-slate-400">Identify who moved the forklift. Ensure proper lockout procedures are followed. Review CAM-D2 footage.</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 text-xs mt-0.5">3.</span>
              <div>
                <span className="text-xs text-white font-medium">Badge R-4421 deactivation</span>
                <p className="text-[10px] text-slate-400">Confirm badge has been permanently deactivated. Check if other expired contractor badges exist in the system.</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-slate-400 text-xs mt-0.5">4.</span>
              <div>
                <span className="text-xs text-white font-medium">Schedule day-shift drone patrol</span>
                <p className="text-[10px] text-slate-400">Re-inspect Block C and west perimeter fence in daylight for better visual assessment.</p>
              </div>
            </li>
          </ul>
        </Section>

        {/* Unreviewed warning */}
        {unreviewedClusters.length > 0 && (
          <div className="mt-4 bg-yellow-950/20 border border-yellow-800/30 rounded-lg p-4">
            <p className="text-xs text-yellow-400 flex items-center gap-2">
              <AlertTriangle size={14} />
              {unreviewedClusters.length} cluster(s) have not been reviewed yet. Go back to Review to complete all assessments.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-[10px] text-slate-600">
            Report generated by 6:10 Assistant | AI-assisted overnight intelligence analysis
          </p>
          <p className="text-[10px] text-slate-700 mt-1">
            Reviewed by: Maya (Operations Lead) | {format(new Date(), 'HH:mm')} IST
          </p>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, color, isExpanded, onToggle, children }: {
  title: string;
  icon: React.ReactNode;
  color: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-xl border ${color} mb-4 overflow-hidden`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition"
      >
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-sm font-semibold text-white">{title}</h2>
        </div>
        {isExpanded ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
      </button>
      {isExpanded && (
        <div className="px-4 pb-4">
          {children}
        </div>
      )}
    </div>
  );
}

function ClusterBriefing({ cluster, decision, investigation }: {
  cluster: IncidentCluster;
  decision?: ReviewDecision;
  investigation?: AgentInvestigation;
}) {
  return (
    <div className="bg-[#0d1117] rounded-lg p-3 mb-2 last:mb-0">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-medium text-white">{cluster.name}</h3>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
            cluster.severity === 'critical' ? 'severity-critical' :
            cluster.severity === 'high' ? 'severity-high' :
            cluster.severity === 'medium' ? 'severity-medium' : 'severity-low'
          }`}>
            {cluster.severity}
          </span>
          {decision && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              decision.decision === 'escalated' ? 'bg-red-900/30 text-red-400' :
              decision.decision === 'approved' ? 'bg-green-900/30 text-green-400' :
              'bg-slate-800 text-slate-400'
            }`}>
              {decision.decision}
            </span>
          )}
        </div>
      </div>
      <p className="text-[10px] text-slate-300 leading-relaxed mb-2">{cluster.aiSummary}</p>
      {decision?.note && (
        <div className="bg-[#1a2332] rounded p-2 mb-2">
          <span className="text-[10px] text-slate-500">Maya&apos;s note: </span>
          <span className="text-[10px] text-slate-300 italic">&ldquo;{decision.note}&rdquo;</span>
        </div>
      )}
      {cluster.uncertainties.length > 0 && (
        <div className="text-[10px] text-yellow-500">
          <span className="font-medium">Uncertainties: </span>
          <span className="text-slate-400">{cluster.uncertainties[0]}</span>
          {cluster.uncertainties.length > 1 && <span className="text-slate-600"> (+{cluster.uncertainties.length - 1} more)</span>}
        </div>
      )}
    </div>
  );
}
