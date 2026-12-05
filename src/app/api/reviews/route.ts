import { NextRequest, NextResponse } from 'next/server';
import { syncReviews } from '@/lib/reviews-service';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const force = sp.get('refresh') === '1';
    const data = await syncReviews({ force });

    const ratingFilter = Number(sp.get('rating') || 0);
    const limit = Math.min(50, Math.max(1, Number(sp.get('limit') || 50)));
    let reviews = data.reviews;
    if (ratingFilter >= 1 && ratingFilter <= 5) {
      reviews = reviews.filter((r) => Number(r.stars) === ratingFilter);
    }

    return NextResponse.json(
      {
        ...data,
        filteredCount: reviews.length,
        reviews: reviews.slice(0, limit),
      },
      {
        headers: {
          'Cache-Control': force
            ? 'no-store'
            : 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: 'Unable to load Google reviews',
        detail: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
