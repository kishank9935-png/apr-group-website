import { NextRequest, NextResponse } from 'next/server';
import { syncReviews } from '@/lib/reviews-service';

async function handleSync(req: NextRequest) {
  const secret = (process.env.CRON_SECRET || '').trim();
  if (secret) {
    const auth = req.headers.get('authorization') || '';
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized cron trigger' }, { status: 401 });
    }
  }

  try {
    const data = await syncReviews({ force: true });
    return NextResponse.json(
      {
        ok: true,
        placeId: data.placeId,
        rating: data.rating,
        totalReviews: data.totalReviews,
        reviewsCount: data.reviews.length,
        syncedAt: data.syncedAt,
        syncMode: data.syncMode,
        persistentStoreConfigured: data.persistentStoreConfigured,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Cron review sync failed',
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return handleSync(req);
}

export async function POST(req: NextRequest) {
  return handleSync(req);
}
