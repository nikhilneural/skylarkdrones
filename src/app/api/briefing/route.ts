import { NextResponse } from 'next/server';
import { INCIDENT_CLUSTERS, OVERNIGHT_EVENTS, DRONE_PATROLS, WEATHER_DATA } from '@/data/overnight-events';

export async function POST(request: Request) {
  const body = await request.json();
  const { reviewDecisions } = body;

  const escalated = INCIDENT_CLUSTERS.filter(c => reviewDecisions?.[c.id]?.decision === 'escalated');
  const approved = INCIDENT_CLUSTERS.filter(c => reviewDecisions?.[c.id]?.decision === 'approved');
  const dismissed = INCIDENT_CLUSTERS.filter(c => reviewDecisions?.[c.id]?.decision === 'dismissed');

  const briefing = {
    generatedAt: new Date().toISOString(),
    site: 'Ridgeway Industrial Facility',
    period: 'Overnight (22:00 - 06:10)',
    summary: {
      totalEvents: OVERNIGHT_EVENTS.length,
      escalatedClusters: escalated.length,
      approvedClusters: approved.length,
      dismissedClusters: dismissed.length,
      dronePatrols: DRONE_PATROLS.length,
    },
    weather: WEATHER_DATA,
    escalatedItems: escalated.map(c => ({
      name: c.name,
      severity: c.severity,
      summary: c.aiSummary,
      recommendation: c.recommendation,
      humanNote: reviewDecisions[c.id]?.note,
    })),
    actionItems: [
      ...(escalated.length > 0 ? ['Investigate Block C / Gate 3 activity cluster'] : []),
      'Review forklift FK-03 movement in Equipment Yard',
      'Verify badge R-4421 deactivation with HR',
      'Schedule day-shift drone patrol for Block C and west perimeter',
    ],
  };

  return NextResponse.json(briefing);
}
