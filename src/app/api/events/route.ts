import { NextResponse } from 'next/server';
import { OVERNIGHT_EVENTS } from '@/data/overnight-events';

export async function GET() {
  return NextResponse.json({
    events: OVERNIGHT_EVENTS,
    count: OVERNIGHT_EVENTS.length,
    timeRange: {
      start: OVERNIGHT_EVENTS.reduce((min, e) => e.timestamp < min ? e.timestamp : min, OVERNIGHT_EVENTS[0].timestamp),
      end: OVERNIGHT_EVENTS.reduce((max, e) => e.timestamp > max ? e.timestamp : max, OVERNIGHT_EVENTS[0].timestamp),
    },
  });
}
