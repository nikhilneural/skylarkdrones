'use client';

import React, { useState } from 'react';
import type { DronePatrol } from '@/data/overnight-events';
import { SITE_ZONES } from '@/data/overnight-events';
import { format } from 'date-fns';
import { Play, Pause, MapPin, Clock, CheckCircle } from 'lucide-react';

interface DronePanelProps {
  patrols: DronePatrol[];
  activePatrolId: string | null;
  onSetActivePatrol: (id: string | null) => void;
  followUpMission: { zoneId: string; reason: string } | null;
  onClearFollowUp: () => void;
}

export default function DronePanel({ patrols, activePatrolId, onSetActivePatrol, followUpMission, onClearFollowUp }: DronePanelProps) {
  const [simulatingMission, setSimulatingMission] = useState(false);
  const [missionProgress, setMissionProgress] = useState(0);
  const [missionFindings, setMissionFindings] = useState<string[]>([]);

  const startFollowUpMission = () => {
    if (!followUpMission) return;
    setSimulatingMission(true);
    setMissionProgress(0);
    setMissionFindings([]);

    // Simulate drone mission progress
    const steps = [
      { progress: 15, finding: 'Drone SKYLARK-D1 launched from pad. Ascending to patrol altitude.' },
      { progress: 30, finding: `En route to ${SITE_ZONES.find(z => z.id === followUpMission.zoneId)?.name || followUpMission.zoneId}.` },
      { progress: 50, finding: 'Arrived at target zone. Beginning visual sweep.' },
      { progress: 65, finding: 'Thermal imaging scan in progress. Checking for heat signatures.' },
      { progress: 80, finding: 'Perimeter check complete. Documenting area status.' },
      { progress: 95, finding: 'Returning to base. All data captured.' },
      { progress: 100, finding: 'Mission complete. No active threats detected. Fence section W-7 deformation confirmed - recommend physical inspection during day shift.' },
    ];

    steps.forEach((step, i) => {
      setTimeout(() => {
        setMissionProgress(step.progress);
        setMissionFindings(prev => [...prev, step.finding]);
        if (step.progress === 100) {
          setSimulatingMission(false);
        }
      }, (i + 1) * 1500);
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-[#1e3a5f] flex-shrink-0">
        <h2 className="text-sm font-semibold text-white">Drone Operations</h2>
        <p className="text-[10px] text-slate-500 mt-1">
          {patrols.length} patrols completed overnight. Click a patrol to visualize its route on the map.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Follow-up mission */}
        {followUpMission && (
          <div className="bg-yellow-950/20 border border-yellow-800/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-yellow-400 uppercase">Follow-Up Mission Request</h3>
              <button onClick={onClearFollowUp} className="text-[10px] text-slate-500 hover:text-white">&times; Close</button>
            </div>
            <p className="text-xs text-slate-300 mb-1">
              Target: <strong>{SITE_ZONES.find(z => z.id === followUpMission.zoneId)?.name || followUpMission.zoneId}</strong>
            </p>
            <p className="text-[10px] text-slate-500 mb-3">{followUpMission.reason}</p>

            {!simulatingMission && missionProgress === 0 && (
              <button
                onClick={startFollowUpMission}
                className="flex items-center gap-2 text-xs px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition font-medium"
              >
                <Play size={12} /> Launch Follow-Up Drone
              </button>
            )}

            {(simulatingMission || missionProgress > 0) && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400">Mission Progress</span>
                  <span className="text-[10px] text-yellow-400">{missionProgress}%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-yellow-500 rounded-full transition-all duration-500"
                    style={{ width: `${missionProgress}%` }}
                  />
                </div>
                <div className="space-y-1.5">
                  {missionFindings.map((finding, i) => (
                    <div key={i} className="flex items-start gap-2 text-[10px]">
                      <CheckCircle size={10} className="text-yellow-500 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{finding}</span>
                    </div>
                  ))}
                  {simulatingMission && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <span className="flex gap-0.5">
                        <span className="thinking-dot w-1.5 h-1.5 rounded-full bg-yellow-400" />
                        <span className="thinking-dot w-1.5 h-1.5 rounded-full bg-yellow-400" />
                        <span className="thinking-dot w-1.5 h-1.5 rounded-full bg-yellow-400" />
                      </span>
                      In progress...
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Past patrols */}
        <h3 className="text-xs font-semibold text-slate-400 uppercase">Completed Patrols</h3>
        {patrols.map(patrol => {
          const isActive = activePatrolId === patrol.id;
          return (
            <div
              key={patrol.id}
              className={`rounded-lg border transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-900/20 border-blue-500/40'
                  : 'bg-[#1a2332] border-[#1e3a5f] hover:border-[#2d4a6f]'
              }`}
              onClick={() => onSetActivePatrol(isActive ? null : patrol.id)}
            >
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">&#x1F6E9;&#xFE0F;</span>
                    <span className="text-xs font-medium text-white">{patrol.droneId}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-900/30 text-green-400">
                      {patrol.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock size={10} />
                    {format(new Date(patrol.startTime), 'HH:mm')} - {format(new Date(patrol.endTime), 'HH:mm')}
                  </div>
                </div>

                <div className="flex items-center gap-1 mb-2">
                  <MapPin size={10} className="text-slate-600" />
                  <span className="text-[10px] text-slate-500">
                    {patrol.coverageZones.map(z => SITE_ZONES.find(sz => sz.id === z)?.name || z).join(' > ')}
                  </span>
                </div>

                {isActive && (
                  <div className="mt-2 space-y-1.5">
                    <h4 className="text-[10px] font-semibold text-slate-400 uppercase">Findings</h4>
                    {patrol.findings.map((finding, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-[10px] text-blue-500 mt-0.5">&#x2022;</span>
                        <span className="text-[10px] text-slate-300">{finding}</span>
                      </div>
                    ))}
                    <div className="text-[10px] text-slate-600 mt-1">
                      Route: {patrol.route.length} waypoints | Click to see on map
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
