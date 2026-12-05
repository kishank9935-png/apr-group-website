import { NextRequest, NextResponse } from 'next/server';
import { getPublicProperties } from '@/lib/marketplace-queries';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const result = await getPublicProperties({
      locality: sp.get('locality') || undefined,
      categorySlug: sp.get('category') || undefined,
      categoryId: sp.get('category_id') || undefined,
      listingType: sp.get('listing_type') || undefined,
      minBudget: sp.get('min_budget') ? Number(sp.get('min_budget')) : undefined,
      maxBudget: sp.get('max_budget') ? Number(sp.get('max_budget')) : undefined,
      minSize: sp.get('min_size') ? Number(sp.get('min_size')) : undefined,
      maxSize: sp.get('max_size') ? Number(sp.get('max_size')) : undefined,
      sort: (sp.get('sort') as 'newest' | 'price_asc' | 'price_desc') || 'newest',
      q: sp.get('q') || undefined,
      featuredOnly: sp.get('featured') === 'true',
      page: sp.get('page') ? Number(sp.get('page')) : 1,
      limit: sp.get('limit') ? Number(sp.get('limit')) : 12,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('GET /api/properties/public error:', err);
    return NextResponse.json({ error: 'Unable to fetch listings' }, { status: 500 });
  }
}
