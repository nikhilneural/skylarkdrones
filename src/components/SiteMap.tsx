'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { OvernightEvent, IncidentCluster, DronePatrol } from '@/data/overnight-events';
import { SITE_ZONES, SITE_CENTER } from '@/data/overnight-events';

interface SiteMapProps {
  events: OvernightEvent[];
  selectedEvent: OvernightEvent | null;
  selectedCluster: IncidentCluster | null;
  patrols: DronePatrol[];
  activePatrolId: string | null;
  followUpMission: { zoneId: string; reason: string } | null;
  onSelectEvent: (event: OvernightEvent | null) => void;
}

export default function SiteMap({
  events,
  selectedEvent,
  selectedCluster,
  patrols,
  activePatrolId,
  followUpMission,
  onSelectEvent,
}: SiteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const loadMap = async () => {
      const L = (await import('leaflet')).default;

      const map = L.map(mapRef.current!, {
        center: SITE_CENTER,
        zoom: 15,
        zoomControl: true,
        attributionControl: false,
      });

      // Dark tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Draw site zones as polygons
      SITE_ZONES.forEach(zone => {
        if (zone.polygon) {
          const color = zone.riskLevel === 'high' ? '#ef4444' :
                       zone.riskLevel === 'medium' ? '#f59e0b' : '#22c55e';
          L.polygon(zone.polygon as L.LatLngExpression[], {
            color,
            fillColor: color,
            fillOpacity: 0.08,
            weight: 1,
            dashArray: '4 4',
          }).addTo(map).bindPopup(`
            <div style="font-family: Inter, sans-serif;">
              <strong style="color: #e2e8f0;">${zone.name}</strong><br/>
              <span style="color: ${color}; font-size: 11px;">${zone.riskLevel.toUpperCase()} RISK</span><br/>
              <span style="color: #94a3b8; font-size: 11px;">${zone.description}</span>
            </div>
          `);
        }

        // Zone label
        const icon = zone.type === 'gate' ? '\u{1F6AA}' :
                    zone.type === 'storage_yard' ? '\u{1F4E6}' :
                    zone.type === 'work_zone' ? '\u{1F3ED}' :
                    zone.type === 'access_point' ? '\u{1F510}' :
                    zone.type === 'admin' ? '\u{1F3E2}' :
                    zone.type === 'parking' ? '\u{1F697}' : '\u{1F6E1}\uFE0F';

        L.marker(zone.coords as L.LatLngExpression, {
          icon: L.divIcon({
            className: 'zone-label',
            html: `<div style="
              display: flex; align-items: center; gap: 4px;
              background: rgba(17, 24, 39, 0.9);
              border: 1px solid #1e3a5f;
              border-radius: 6px;
              padding: 2px 8px;
              white-space: nowrap;
              font-size: 10px;
              color: #94a3b8;
              font-family: Inter, sans-serif;
            "><span>${icon}</span> ${zone.name}</div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          })
        }).addTo(map);
      });

      // Create a layer group for dynamic markers
      const markers = L.layerGroup().addTo(map);
      markersRef.current = markers;
      mapInstanceRef.current = map;
      setMapReady(true);
    };

    loadMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update event markers
  useEffect(() => {
    if (!mapReady || !markersRef.current || !mapInstanceRef.current) return;

    const updateMarkers = async () => {
      const L = (await import('leaflet')).default;
      const markers = markersRef.current!;
      markers.clearLayers();

      // Filter events to show
      const visibleEvents = selectedCluster
        ? events.filter(e => selectedCluster.eventIds.includes(e.id))
        : events;

      visibleEvents.forEach(event => {
        const isSelected = selectedEvent?.id === event.id;
        const severityColor = event.severity === 'critical' ? '#ef4444' :
                             event.severity === 'high' ? '#f97316' :
                             event.severity === 'medium' ? '#eab308' : '#22c55e';

        const typeIcon = event.type === 'fence_alert' ? '\u26A1' :
                        event.type === 'vehicle_detection' ? '\u{1F6BB}' :
                        event.type === 'badge_swipe_fail' ? '\u{1F6AB}' :
                        event.type === 'badge_swipe_ok' ? '\u2705' :
                        event.type === 'motion_detected' ? '\u{1F440}' :
                        event.type === 'door_access' ? '\u{1F6AA}' :
                        event.type === 'equipment_alert' ? '\u2699\uFE0F' : '\u2753';

        const size = isSelected ? 32 : 24;
        const marker = L.marker(event.coords as L.LatLngExpression, {
          icon: L.divIcon({
            className: 'event-marker',
            html: `<div style="
              width: ${size}px; height: ${size}px;
              display: flex; align-items: center; justify-content: center;
              background: ${isSelected ? severityColor : 'rgba(17, 24, 39, 0.9)'};
              border: 2px solid ${severityColor};
              border-radius: 50%;
              font-size: ${isSelected ? 16 : 12}px;
              cursor: pointer;
              transition: all 0.2s;
              ${isSelected ? 'box-shadow: 0 0 20px ' + severityColor + '80;' : ''}
              ${!event.resolved && event.severity !== 'low' ? 'animation: pulse 2s infinite;' : ''}
            ">${typeIcon}</div>`,
            iconSize: [size, size],
            iconAnchor: [size/2, size/2],
          })
        }).addTo(markers);

        marker.on('click', () => onSelectEvent(isSelected ? null : event));
        marker.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 200px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <strong style="color: #e2e8f0; font-size: 12px;">${event.type.replace(/_/g, ' ').toUpperCase()}</strong>
              <span style="
                font-size: 10px; padding: 1px 6px;
                border-radius: 9999px;
                background: ${severityColor}20;
                color: ${severityColor};
                border: 1px solid ${severityColor}40;
              ">${event.severity}</span>
            </div>
            <p style="color: #94a3b8; font-size: 11px; margin: 4px 0;">${event.description}</p>
            <p style="color: #64748b; font-size: 10px;">${new Date(event.timestamp).toLocaleTimeString()}</p>
          </div>
        `);
      });

      // Draw drone patrol routes
      const activePatrol = patrols.find(p => p.id === activePatrolId);
      if (activePatrol) {
        L.polyline(activePatrol.route as L.LatLngExpression[], {
          color: '#3b82f6',
          weight: 3,
          dashArray: '8 4',
          opacity: 0.8,
        }).addTo(markers);

        // Drone icon at each waypoint
        activePatrol.route.forEach((point, i) => {
          L.circleMarker(point as L.LatLngExpression, {
            radius: 4,
            color: '#3b82f6',
            fillColor: '#3b82f6',
            fillOpacity: i === 0 || i === activePatrol.route.length - 1 ? 1 : 0.5,
          }).addTo(markers);
        });
      }

      // All patrol routes (faded)
      if (!activePatrol) {
        patrols.forEach(patrol => {
          L.polyline(patrol.route as L.LatLngExpression[], {
            color: '#3b82f6',
            weight: 1.5,
            dashArray: '4 4',
            opacity: 0.3,
          }).addTo(markers);
        });
      }

      // Follow-up mission zone highlight
      if (followUpMission) {
        const zone = SITE_ZONES.find(z => z.id === followUpMission.zoneId);
        if (zone) {
          L.circle(zone.coords as L.LatLngExpression, {
            radius: 150,
            color: '#f59e0b',
            fillColor: '#f59e0b',
            fillOpacity: 0.15,
            weight: 2,
            dashArray: '6 3',
          }).addTo(markers);
        }
      }
    };

    updateMarkers();
  }, [mapReady, events, selectedEvent, selectedCluster, patrols, activePatrolId, followUpMission, onSelectEvent]);

  // Pan to selected event
  useEffect(() => {
    if (selectedEvent && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(selectedEvent.coords as L.LatLngExpression, 16, { duration: 0.5 });
    }
  }, [selectedEvent]);

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full" />
      {/* Map legend */}
      <div className="absolute bottom-4 left-4 glass rounded-lg p-3 z-[1000]">
        <h4 className="text-[10px] font-semibold text-slate-400 uppercase mb-2">Legend</h4>
        <div className="flex flex-wrap gap-3 text-[10px]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Critical</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> High</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Medium</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Low</span>
          <span className="flex items-center gap-1"><span className="w-3 border-t-2 border-dashed border-blue-500" /> Drone Route</span>
        </div>
      </div>
      {selectedCluster && (
        <div className="absolute top-4 left-4 glass rounded-lg px-3 py-2 z-[1000]">
          <span className="text-xs text-blue-400 font-medium">Filtering: {selectedCluster.name}</span>
        </div>
      )}
    </div>
  );
}
