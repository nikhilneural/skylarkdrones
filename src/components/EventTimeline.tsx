'use client';

import React from 'react';
import type { OvernightEvent, IncidentCluster } from '@/data/overnight-events';
import { format } from 'date-fns';

interface EventTimelineProps {
  events: OvernightEvent[];
  selectedEvent: OvernightEvent | null;
  onSelectEvent: (event: OvernightEvent | null) => void;
  clusters: IncidentCluster[];
}

export default function EventTimeline({ events, selectedEvent, onSelectEvent, clusters }: EventTimelineProps) {
  const sortedEvents = [...events].sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const getClusterForEvent = (eventId: string) =>
    clusters.find(c => c.eventIds.includes(eventId));

  const severityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'fence_alert': return '\u26A1';
      case 'vehicle_detection': return '\u{1F69A}';
      case 'badge_swipe_fail': return '\u{1F6AB}';
      case 'badge_swipe_ok': return '\u2705';
      case 'motion_detected': return '\u{1F440}';
      case 'door_access': return '\u{1F6AA}';
      case 'equipment_alert': return '\u2699\uFE0F';
      default: return '\u2753';
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
        Event Timeline
      </h3>
      <div className="space-y-1">
        {sortedEvents.map((event, index) => {
          const cluster = getClusterForEvent(event.id);
          const isSelected = selectedEvent?.id === event.id;

          return (
            <div key={event.id} className="relative">
              {/* Timeline connector line */}
              {index < sortedEvents.length - 1 && (
                <div className="absolute left-[15px] top-[28px] bottom-[-4px] w-[1px] bg-[#1e3a5f]" />
              )}

              <button
                onClick={() => onSelectEvent(isSelected ? null : event)}
                className={`w-full text-left flex items-start gap-3 p-2 rounded-lg transition-all ${
                  isSelected
                    ? 'bg-blue-900/30 border border-blue-500/30'
                    : 'hover:bg-[#1a2332]'
                }`}
              >
                {/* Severity dot */}
                <div className={`w-[10px] h-[10px] rounded-full mt-1 flex-shrink-0 ${severityColor(event.severity)} ${
                  !event.resolved && event.severity !== 'low' ? 'animate-pulse' : ''
                }`} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{typeIcon(event.type)}</span>
                    <span className="text-xs font-medium text-white truncate">
                      {event.type.replace(/_/g, ' ')}
                    </span>
                    {cluster && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-900/30 text-blue-400 flex-shrink-0">
                        C{cluster.id.split('-')[1]}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                    {event.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-slate-600">
                      {format(new Date(event.timestamp), 'HH:mm')}
                    </span>
                    <span className="text-[10px] text-slate-700">|</span>
                    <span className="text-[10px] text-slate-600">
                      {event.zone.replace(/-/g, ' ')}
                    </span>
                    {event.resolved && (
                      <span className="text-[9px] text-green-600">resolved</span>
                    )}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
