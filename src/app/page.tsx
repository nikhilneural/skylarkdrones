'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  OVERNIGHT_EVENTS,
  INCIDENT_CLUSTERS,
  DRONE_PATROLS,
  WEATHER_DATA,
  type OvernightEvent,
  type IncidentCluster,
} from '@/data/overnight-events';
import { runAgentInvestigation, type AgentInvestigation } from '@/lib/mcp-tools';
import Header from '@/components/Header';
import SiteMap from '@/components/SiteMap';
import EventTimeline from '@/components/EventTimeline';
import ClusterPanel from '@/components/ClusterPanel';
import AgentPanel from '@/components/AgentPanel';
import DronePanel from '@/components/DronePanel';
import ReviewPanel from '@/components/ReviewPanel';
import BriefingPanel from '@/components/BriefingPanel';

type ViewMode = 'overview' | 'investigate' | 'drone' | 'review' | 'briefing';

interface ReviewDecision {
  clusterId: string;
  decision: 'approved' | 'escalated' | 'dismissed';
  note: string;
  timestamp: string;
}

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [selectedCluster, setSelectedCluster] = useState<IncidentCluster | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<OvernightEvent | null>(null);
  const [investigations, setInvestigations] = useState<Record<string, AgentInvestigation>>({});
  const [reviewDecisions, setReviewDecisions] = useState<Record<string, ReviewDecision>>({});
  const [isAgentRunning, setIsAgentRunning] = useState(false);
  const [activePatrolId, setActivePatrolId] = useState<string | null>(null);
  const [followUpMission, setFollowUpMission] = useState<{zoneId: string; reason: string} | null>(null);
  const [currentTime] = useState('06:10 AM');
  const [agentAutoRun, setAgentAutoRun] = useState(false);

  // Auto-run agent investigation on all clusters when the page loads
  useEffect(() => {
    if (!agentAutoRun) {
      setAgentAutoRun(true);
      const runAll = async () => {
        for (const cluster of INCIDENT_CLUSTERS) {
          if (!investigations[cluster.id]) {
            setIsAgentRunning(true);
            try {
              const investigation = await runAgentInvestigation(cluster.id);
              setInvestigations(prev => ({ ...prev, [cluster.id]: investigation }));
            } catch (e) {
              console.error(`Failed to investigate cluster ${cluster.id}`, e);
            }
          }
        }
        setIsAgentRunning(false);
      };
      runAll();
    }
  }, [agentAutoRun, investigations]);

  const handleInvestigate = useCallback(async (cluster: IncidentCluster) => {
    setSelectedCluster(cluster);
    setViewMode('investigate');

    if (!investigations[cluster.id]) {
      setIsAgentRunning(true);
      try {
        const investigation = await runAgentInvestigation(cluster.id);
        setInvestigations(prev => ({ ...prev, [cluster.id]: investigation }));
      } catch (e) {
        console.error('Investigation failed:', e);
      }
      setIsAgentRunning(false);
    }
  }, [investigations]);

  const handleReview = useCallback((cluster: IncidentCluster) => {
    setSelectedCluster(cluster);
    setViewMode('review');
  }, []);

  const handleReviewDecision = useCallback((clusterId: string, decision: 'approved' | 'escalated' | 'dismissed', note: string) => {
    setReviewDecisions(prev => ({
      ...prev,
      [clusterId]: { clusterId, decision, note, timestamp: new Date().toISOString() }
    }));
  }, []);

  const handleDroneMission = useCallback((zoneId: string, reason: string) => {
    setFollowUpMission({ zoneId, reason });
    setViewMode('drone');
  }, []);

  const completedInvestigations = Object.keys(investigations).length;
  const totalClusters = INCIDENT_CLUSTERS.length;
  const reviewedCount = Object.keys(reviewDecisions).length;
  const escalatedCount = Object.values(reviewDecisions).filter(r => r.decision === 'escalated').length;

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      <Header
        currentTime={currentTime}
        viewMode={viewMode}
        onViewChange={setViewMode}
        stats={{
          totalEvents: OVERNIGHT_EVENTS.length,
          clusters: totalClusters,
          investigated: completedInvestigations,
          reviewed: reviewedCount,
          escalated: escalatedCount,
        }}
        weather={WEATHER_DATA}
      />

      <main className="flex h-[calc(100vh-64px)]">
        {/* Left Sidebar - Clusters & Timeline */}
        <aside className="w-80 border-r border-[#1e3a5f] bg-[#111827] overflow-y-auto flex-shrink-0">
          {viewMode === 'briefing' ? (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Morning Briefing</h3>
              <p className="text-xs text-slate-500 mb-4">Review summary for Nisha&apos;s 8:00 AM meeting.</p>
              <button
                onClick={() => setViewMode('overview')}
                className="w-full px-3 py-2 text-sm bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition"
              >
                Back to Overview
              </button>
            </div>
          ) : (
            <>
              <ClusterPanel
                clusters={INCIDENT_CLUSTERS}
                selectedCluster={selectedCluster}
                investigations={investigations}
                reviewDecisions={reviewDecisions}
                onSelect={handleInvestigate}
                onReview={handleReview}
              />
              <div className="border-t border-[#1e3a5f]">
                <EventTimeline
                  events={OVERNIGHT_EVENTS}
                  selectedEvent={selectedEvent}
                  onSelectEvent={setSelectedEvent}
                  clusters={INCIDENT_CLUSTERS}
                />
              </div>
            </>
          )}
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Map */}
          <div className={`${viewMode === 'briefing' ? 'h-0' : 'h-1/2'} transition-all duration-300`}>
            <SiteMap
              events={OVERNIGHT_EVENTS}
              selectedEvent={selectedEvent}
              selectedCluster={selectedCluster}
              patrols={DRONE_PATROLS}
              activePatrolId={activePatrolId}
              followUpMission={followUpMission}
              onSelectEvent={setSelectedEvent}
            />
          </div>

          {/* Bottom Panel */}
          <div className={`${viewMode === 'briefing' ? 'h-full' : 'h-1/2'} border-t border-[#1e3a5f] overflow-y-auto bg-[#111827]`}>
            {viewMode === 'overview' && (
              <div className="p-6">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-white">Overnight Summary</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    {OVERNIGHT_EVENTS.length} events detected across {new Set(OVERNIGHT_EVENTS.map(e => e.zone)).size} zones.
                    AI identified {INCIDENT_CLUSTERS.length} incident clusters.
                    {isAgentRunning ? ' Agent is investigating...' : ` ${completedInvestigations} investigations complete.`}
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <StatCard label="Total Events" value={OVERNIGHT_EVENTS.length} icon="events" />
                  <StatCard label="Needs Attention" value={INCIDENT_CLUSTERS.filter(c => c.recommendation === 'escalate' || c.recommendation === 'investigate').length} icon="alert" color="danger" />
                  <StatCard label="Drone Patrols" value={DRONE_PATROLS.length} icon="drone" />
                  <StatCard label="Reviewed" value={`${reviewedCount}/${totalClusters}`} icon="check" color={reviewedCount === totalClusters ? 'success' : 'default'} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {INCIDENT_CLUSTERS.filter(c => c.recommendation === 'escalate' || c.recommendation === 'investigate').map(cluster => (
                    <div key={cluster.id} className="bg-[#1a2332] rounded-lg p-4 border border-[#1e3a5f] hover:border-orange-500/50 transition cursor-pointer"
                         onClick={() => handleInvestigate(cluster)}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          cluster.severity === 'critical' ? 'severity-critical' :
                          cluster.severity === 'high' ? 'severity-high' :
                          cluster.severity === 'medium' ? 'severity-medium' : 'severity-low'
                        }`}>
                          {cluster.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-500">{cluster.eventIds.length} events</span>
                      </div>
                      <h3 className="text-sm font-medium text-white mb-1">{cluster.name}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{cluster.aiSummary}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className={`text-xs font-medium ${
                          cluster.recommendation === 'escalate' ? 'text-red-400' :
                          cluster.recommendation === 'investigate' ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          {cluster.recommendation.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-600">|</span>
                        <span className="text-xs text-slate-500">Confidence: {Math.round(cluster.aiConfidence * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                {reviewedCount === totalClusters && (
                  <button
                    onClick={() => setViewMode('briefing')}
                    className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
                  >
                    Generate Morning Briefing
                  </button>
                )}
              </div>
            )}

            {viewMode === 'investigate' && selectedCluster && (
              <AgentPanel
                cluster={selectedCluster}
                investigation={investigations[selectedCluster.id]}
                isRunning={isAgentRunning && !investigations[selectedCluster.id]}
                onReview={() => handleReview(selectedCluster)}
                onDroneMission={handleDroneMission}
              />
            )}

            {viewMode === 'drone' && (
              <DronePanel
                patrols={DRONE_PATROLS}
                activePatrolId={activePatrolId}
                onSetActivePatrol={setActivePatrolId}
                followUpMission={followUpMission}
                onClearFollowUp={() => setFollowUpMission(null)}
              />
            )}

            {viewMode === 'review' && selectedCluster && (
              <ReviewPanel
                cluster={selectedCluster}
                investigation={investigations[selectedCluster.id]}
                existingDecision={reviewDecisions[selectedCluster.id]}
                onDecision={handleReviewDecision}
                onBack={() => setViewMode('overview')}
              />
            )}

            {viewMode === 'briefing' && (
              <BriefingPanel
                clusters={INCIDENT_CLUSTERS}
                investigations={investigations}
                reviewDecisions={reviewDecisions}
                events={OVERNIGHT_EVENTS}
                patrols={DRONE_PATROLS}
                weather={WEATHER_DATA}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon, color = 'default' }: {
  label: string;
  value: string | number;
  icon: string;
  color?: 'default' | 'danger' | 'success';
}) {
  const iconMap: Record<string, string> = {
    events: '\u{1F4CB}',
    alert: '\u26A0\uFE0F',
    drone: '\u{1F6E9}\uFE0F',
    check: '\u2705',
  };
  const colorClasses = {
    default: 'border-[#1e3a5f]',
    danger: 'border-red-800/50 bg-red-950/20',
    success: 'border-green-800/50 bg-green-950/20',
  };

  return (
    <div className={`bg-[#1a2332] rounded-lg p-4 border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <span className="text-2xl">{iconMap[icon]}</span>
        <span className="text-2xl font-bold text-white">{value}</span>
      </div>
      <p className="text-xs text-slate-400 mt-1">{label}</p>
    </div>
  );
}
