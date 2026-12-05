import { createPublicClient } from '@/lib/supabase/server';

export interface PublicPropertyImage {
  id: string;
  public_url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface PublicPropertyCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
}

export interface PublicLocation {
  id: string;
  state: string;
  district: string;
  locality_name: string;
  area_type: string;
  pin_code: string | null;
}

export interface PublicProperty {
  id: string;
  property_code: string;
  slug: string;
  title: string;
  category_id: string;
  listing_type: 'sale' | 'rent' | 'lease';
  description: string;
  area_value: number;
  area_unit: string;
  area_sqft: number;
  public_price: number | null;
  price_negotiable: boolean;
  state: string;
  district: string;
  location_id: string | null;
  locality: string;
  pin_code: string;
  public_location_summary: string;
  features: Record<string, unknown>;
  is_featured: boolean;
  is_apr_verified: boolean;
  ownership_type: 'third_party' | 'apr_owned';
  approved_at: string | null;
  submitted_at: string;
  category: PublicPropertyCategory | null;
  images: PublicPropertyImage[];
}

const PUBLIC_PROPERTY_SELECT = `
  id,
  property_code,
  slug,
  title,
  category_id,
  listing_type,
  description,
  area_value,
  area_unit,
  area_sqft,
  public_price,
  price_negotiable,
  state,
  district,
  location_id,
  locality,
  pin_code,
  public_location_summary,
  features,
  is_featured,
  is_apr_verified,
  ownership_type,
  approved_at,
  submitted_at,
  category:property_categories(id,name,slug),
  images:property_images(id,public_url,is_primary,sort_order)
`;

export async function getPublicCategories(): Promise<PublicPropertyCategory[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('property_categories')
    .select('id, name, slug, description, icon')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  return (data as PublicPropertyCategory[]) || [];
}

export async function getBhadohiLocations(): Promise<PublicLocation[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('property_locations')
    .select('id, state, district, locality_name, area_type, pin_code')
    .eq('is_active', true)
    .eq('district', 'Bhadohi')
    .order('locality_name', { ascending: true });
  return (data as PublicLocation[]) || [];
}

export interface PropertyFilterParams {
  locality?: string;
  categorySlug?: string;
  categoryId?: string;
  listingType?: string;
  minBudget?: number;
  maxBudget?: number;
  minSize?: number;
  maxSize?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  q?: string;
  featuredOnly?: boolean;
  page?: number;
  limit?: number;
}

export async function getPublicProperties(params: PropertyFilterParams = {}): Promise<{
  items: PublicProperty[];
  total: number;
}> {
  const supabase = createPublicClient();
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(50, Math.max(1, params.limit || 12));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('properties')
    .select(PUBLIC_PROPERTY_SELECT, { count: 'exact' })
    .eq('status', 'approved')
    .eq('availability', 'available')
    .eq('district', 'Bhadohi');

  if (params.featuredOnly) {
    query = query.eq('is_featured', true);
  }
  if (params.locality) {
    query = query.ilike('locality', `%${params.locality.trim()}%`);
  }
  if (params.categoryId) {
    query = query.eq('category_id', params.categoryId);
  } else if (params.categorySlug) {
    const { data: cat } = await supabase
      .from('property_categories')
      .select('id')
      .eq('slug', params.categorySlug)
      .maybeSingle();
    if (cat?.id) {
      query = query.eq('category_id', cat.id);
    } else {
      return { items: [], total: 0 };
    }
  }
  if (params.listingType && ['sale', 'rent', 'lease'].includes(params.listingType)) {
    query = query.eq('listing_type', params.listingType);
  }
  if (params.minBudget && params.minBudget > 0) {
    query = query.gte('public_price', params.minBudget);
  }
  if (params.maxBudget && params.maxBudget > 0) {
    query = query.lte('public_price', params.maxBudget);
  }
  if (params.minSize && params.minSize > 0) {
    query = query.gte('area_sqft', params.minSize);
  }
  if (params.maxSize && params.maxSize > 0) {
    query = query.lte('area_sqft', params.maxSize);
  }
  if (params.q && params.q.trim()) {
    const term = params.q.trim().replace(/[%_,()]/g, '');
    query = query.or(
      `title.ilike.%${term}%,locality.ilike.%${term}%,public_location_summary.ilike.%${term}%,property_code.ilike.%${term}%`
    );
  }

  if (params.sort === 'price_asc') {
    query = query.order('public_price', { ascending: true, nullsFirst: false });
  } else if (params.sort === 'price_desc') {
    query = query.order('public_price', { ascending: false, nullsFirst: false });
  } else {
    query = query.order('approved_at', { ascending: false, nullsFirst: false }).order('submitted_at', { ascending: false });
  }

  const { data, count, error } = await query.range(from, to);
  if (error) {
    console.error('getPublicProperties error:', error.message);
    return { items: [], total: 0 };
  }

  const items = ((data as unknown as PublicProperty[]) || []).map((item) => ({
    ...item,
    images: [...(item.images || [])].sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    }),
  }));

  return { items, total: count || 0 };
}

export async function getPublicPropertyBySlug(slug: string): Promise<PublicProperty | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('properties')
    .select(PUBLIC_PROPERTY_SELECT)
    .eq('slug', slug)
    .eq('status', 'approved')
    .eq('availability', 'available')
    .eq('district', 'Bhadohi')
    .maybeSingle();

  if (error || !data) return null;

  const prop = data as unknown as PublicProperty;
  prop.images = [...(prop.images || [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });
  return prop;
}

export async function getSimilarPublicProperties(
  categoryId: string,
  excludeId: string
): Promise<PublicProperty[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('properties')
    .select(PUBLIC_PROPERTY_SELECT)
    .eq('status', 'approved')
    .eq('availability', 'available')
    .eq('district', 'Bhadohi')
    .eq('category_id', categoryId)
    .neq('id', excludeId)
    .order('approved_at', { ascending: false })
    .limit(3);
  return (data as unknown as PublicProperty[]) || [];
}

export async function getCategoryListingCounts(): Promise<Record<string, number>> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('properties')
    .select('category_id')
    .eq('status', 'approved')
    .eq('availability', 'available')
    .eq('district', 'Bhadohi');
  const counts: Record<string, number> = {};
  (data || []).forEach((row: { category_id: string }) => {
    counts[row.category_id] = (counts[row.category_id] || 0) + 1;
  });
  return counts;
}
