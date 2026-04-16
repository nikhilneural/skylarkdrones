import { NextResponse } from 'next/server';
import { DRONE_PATROLS } from '@/data/overnight-events';

export async function GET() {
  return NextResponse.json({
    patrols: DRONE_PATROLS,
    count: DRONE_PATROLS.length,
  });
}
