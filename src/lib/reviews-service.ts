import fs from 'node:fs';
import path from 'node:path';

const KV_KEY = 'apr:google_reviews:v1';

let memoryCache: ReviewsPayload | null = null;
let lastGoodPayload: ReviewsPayload | null = null;
let memoryFetchedAt = 0;
const MEMORY_TTL_MS = 15 * 60 * 1000;
const ERROR_RETRY_MS = 5 * 60 * 1000;

interface ReviewItem {
  id: string;
  name: string;
  meta: string;
  stars: number;
  date: string;
  publishTime: string;
  text: string;
  photoUri: string;
  authorUrl: string;
  source: string;
}

interface BaselineJson {
  placeId: string;
  placeName: string;
  rating: number;
  totalReviews: number;
  googleMapsUrl: string;
  baselineCapturedAt: string;
  reviews: ReviewItem[];
}

export interface ReviewsPayload {
  placeId: string;
  placeName: string;
  rating: number;
  totalReviews: number;
  googleMapsUrl: string;
  writeReviewUrl: string;
  syncedAt: string;
  syncMode: string;
  apiKeyConfigured: boolean;
  persistentStoreConfigured: boolean;
  nextScheduledSync: string;
  syncNote: string;
  reviews: ReviewItem[];
}

function loadBaseline(): BaselineJson {
  const filePath = path.join(process.cwd(), 'public', 'data', 'reviews-baseline.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as BaselineJson;
}

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function readKvSnapshot(): Promise<Partial<ReviewsPayload> | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.result) return null;
    return typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
  } catch {
    return null;
  }
}

async function writeKvSnapshot(payload: ReviewsPayload) {
  const kv = getKvConfig();
  if (!kv) return false;
  try {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(JSON.stringify(payload)),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function normKey(review: { name?: string }) {
  return String(review?.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizePlaceReview(r: Record<string, unknown>, idx: number): ReviewItem {
  const attr = (r.authorAttribution || {}) as Record<string, string>;
  const origText = (r.originalText || {}) as Record<string, string>;
  const textObj = (r.text || {}) as Record<string, string>;
  const author = attr.displayName || `Google Reviewer ${idx + 1}`;
  const stars = Math.min(5, Math.max(1, Number(r.rating) || 5));
  const text = origText.text || textObj.text || `Rated ${stars} out of 5 stars on Google Maps.`;
  return {
    id: String(r.name || `gplace-${normKey({ name: author }).replace(/[^a-z0-9]/g, '-')}`),
    name: author,
    meta: 'Google Reviewer',
    stars,
    date: String(r.relativePublishTimeDescription || 'Google Maps'),
    publishTime: String(r.publishTime || ''),
    text,
    photoUri: attr.photoUri || '',
    authorUrl: attr.uri || '',
    source: 'Google Places API',
  };
}

function mergeReviews(baselineReviews: ReviewItem[], storedReviews?: ReviewItem[], liveReviews?: ReviewItem[]): ReviewItem[] {
  const map = new Map<string, ReviewItem>();
  for (const item of [...(baselineReviews || []), ...(storedReviews || [])]) {
    const k = normKey(item);
    if (k) map.set(k, { ...item });
  }
  for (const live of liveReviews || []) {
    const k = normKey(live);
    if (!k) continue;
    const prev = map.get(k);
    map.set(
      k,
      prev
        ? {
            ...prev,
            ...live,
            meta: prev.meta && prev.meta !== 'Google Reviewer' ? prev.meta : live.meta,
            photoUri: live.photoUri || prev.photoUri || '',
            authorUrl: live.authorUrl || prev.authorUrl || '',
          }
        : live
    );
  }
  return [...map.values()].sort((a, b) => {
    const ta = a.publishTime ? Date.parse(a.publishTime) || 0 : 0;
    const tb = b.publishTime ? Date.parse(b.publishTime) || 0 : 0;
    return tb - ta;
  });
}

async function fetchGooglePlace(placeId: string, apiKey: string) {
  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,googleMapsUri,reviews',
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`Google Places API ${res.status}: ${msg.slice(0, 180)}`);
  }
  return res.json();
}

export async function syncReviews({ force = false } = {}): Promise<ReviewsPayload> {
  const baseline = loadBaseline();
  const now = Date.now();
  if (!force && memoryCache && now - memoryFetchedAt < MEMORY_TTL_MS) {
    return memoryCache;
  }

  const placeId = (process.env.GOOGLE_PLACE_ID || baseline.placeId).trim();
  const apiKey = (process.env.GOOGLE_PLACES_API_KEY || '').trim();
  const kvSnapshot = await readKvSnapshot();

  let liveData: Record<string, unknown> | null = null;
  let syncError = '';
  let syncMode = 'verified-baseline';

  if (apiKey) {
    try {
      liveData = await fetchGooglePlace(placeId, apiKey);
      syncMode = 'google-places-api-live';
    } catch (err) {
      syncError = err instanceof Error ? err.message : 'Google Places API unavailable';
      syncMode = kvSnapshot
        ? 'kv-cached-fallback'
        : lastGoodPayload
        ? 'memory-cached-fallback'
        : 'verified-baseline-fallback';
    }
  } else if (kvSnapshot) {
    syncMode = 'kv-cached';
  } else if (lastGoodPayload) {
    syncMode = 'memory-cached-fallback';
  }

  const fallbackSource = kvSnapshot || lastGoodPayload;
  const liveReviews = Array.isArray(liveData?.reviews)
    ? (liveData.reviews as Array<Record<string, unknown>>).map(normalizePlaceReview)
    : [];

  const merged = mergeReviews(baseline.reviews, fallbackSource?.reviews, liveReviews);
  const rawRating =
    typeof liveData?.rating === 'number' && Number.isFinite(liveData.rating)
      ? liveData.rating
      : typeof fallbackSource?.rating === 'number' && Number.isFinite(fallbackSource.rating)
      ? fallbackSource.rating
      : baseline.rating;
  const rating = Math.min(5, Math.max(0, Number(rawRating)));

  const totalReviews =
    typeof liveData?.userRatingCount === 'number' && Number.isFinite(liveData.userRatingCount) && liveData.userRatingCount >= 0
      ? Math.round(liveData.userRatingCount)
      : typeof fallbackSource?.totalReviews === 'number' && Number.isFinite(fallbackSource.totalReviews)
      ? fallbackSource.totalReviews
      : Math.max(baseline.totalReviews, merged.length);

  const displayName = (liveData?.displayName as { text?: string } | undefined)?.text;
  const payload: ReviewsPayload = {
    placeId,
    placeName: displayName || fallbackSource?.placeName || baseline.placeName,
    rating: Number(rating.toFixed(1)),
    totalReviews,
    googleMapsUrl: String(liveData?.googleMapsUri || fallbackSource?.googleMapsUrl || baseline.googleMapsUrl),
    writeReviewUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`,
    syncedAt: liveData ? new Date().toISOString() : fallbackSource?.syncedAt || baseline.baselineCapturedAt,
    syncMode,
    apiKeyConfigured: Boolean(apiKey),
    persistentStoreConfigured: Boolean(getKvConfig()),
    nextScheduledSync: '15-min cached API revalidation + Daily 06:00 UTC Vercel Cron',
    syncNote:
      syncError
        ? `Serving fallback snapshot (${syncMode}): ${syncError}`
        : liveData
        ? 'Live Google Places API (New) sync active (rating & total review count fetched directly from Google).'
        : 'Serving verified Google Business Profile snapshot.',
    reviews: merged,
  };

  if (liveData) {
    lastGoodPayload = payload;
    await writeKvSnapshot(payload);
    memoryFetchedAt = now;
  } else {
    // Shorter retry window on transient API failure so recovery happens promptly
    memoryFetchedAt = now - (MEMORY_TTL_MS - ERROR_RETRY_MS);
  }
  memoryCache = payload;
  return payload;
}
