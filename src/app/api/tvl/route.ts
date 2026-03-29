import { NextResponse } from 'next/server';
import { loadDashboardData } from '@/lib/defillama';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // 5 min cache

export async function GET() {
  try {
    const data = await loadDashboardData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('TVL API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TVL data' },
      { status: 500 }
    );
  }
}
