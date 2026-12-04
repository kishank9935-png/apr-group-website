import fs from 'node:fs';

const BASELINE_URL = new URL('../data/reviews-baseline.json', import.meta.url);
const KV_KEY = 'apr:google_reviews:v1';

let memoryCache = null;
let memoryFetchedAt = 0;
const MEMORY_TTL_MS = 15 * 60 * 1000;

export function loadBaseline() {
  const raw = fs.readFileSync(BASELINE_URL, 'utf8');
  return JSON.parse(raw);
}

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function readKvSnapshot() {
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

async function writeKvSnapshot(payload) {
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

function normKey(review) {
  return String(review?.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizePlaceReview(r, idx) {
  const author = r.authorAttribution?.displayName || `Google Reviewer ${idx + 1}`;
  const stars = Math.min(5, Math.max(1, Number(r.rating) || 5));
  const text = r.originalText?.text || r.text?.text || `Rated ${stars} out of 5 stars on Google Maps.`;
  return {
    id: r.name || `gplace-${normKey({ name: author }).replace(/[^a-z0-9]/g, '-')}`,
    name: author,
    meta: 'Google Reviewer',
    stars,
    date: r.relativePublishTimeDescription || 'Google Maps',
    publishTime: r.publishTime || '',
    text,
    photoUri: r.authorAttribution?.photoUri || '',
    authorUrl: r.authorAttribution?.uri || '',
    source: 'Google Places API',
  };
}

export function mergeReviews(baselineReviews, storedReviews, liveReviews) {
  const map = new Map();
  for (const item of [...(baselineReviews || []), ...(storedReviews || [])]) {
    const k = normKey(item);
    if (k) map.set(k, { ...item });
  }
  for (const live of liveReviews || []) {
    const k = normKey(live);
    if (!k) continue;
    const prev = map.get(k);
    map.set(k, prev
      ? {
          ...prev,
          ...live,
          meta: prev.meta && prev.meta !== 'Google Reviewer' ? prev.meta : live.meta,
          photoUri: live.photoUri || prev.photoUri || '',
          authorUrl: live.authorUrl || prev.authorUrl || '',
        }
      : live);
  }
  return [...map.values()].sort((a, b) => {
    const ta = a.publishTime ? Date.parse(a.publishTime) || 0 : 0;
    const tb = b.publishTime ? Date.parse(b.publishTime) || 0 : 0;
    return tb - ta;
  });
}

async function fetchGooglePlace(placeId, apiKey) {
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

export async function syncReviews({ force = false } = {}) {
  const baseline = loadBaseline();
  const now = Date.now();
  if (!force && memoryCache && now - memoryFetchedAt < MEMORY_TTL_MS) {
    return memoryCache;
  }

  const placeId = (process.env.GOOGLE_PLACE_ID || baseline.placeId).trim();
  const apiKey = (process.env.GOOGLE_PLACES_API_KEY || '').trim();
  const kvSnapshot = await readKvSnapshot();

  let liveData = null;
  let syncError = '';
  let syncMode = 'verified-baseline';

  if (apiKey) {
    try {
      liveData = await fetchGooglePlace(placeId, apiKey);
      syncMode = 'google-places-api-live';
    } catch (err) {
      syncError = err?.message || 'Google Places API unavailable';
      syncMode = kvSnapshot ? 'kv-cached-fallback' : 'verified-baseline-fallback';
    }
  } else if (kvSnapshot) {
    syncMode = 'kv-cached';
  }

  const liveReviews = Array.isArray(liveData?.reviews)
    ? liveData.reviews.map(normalizePlaceReview)
    : [];

  const merged = mergeReviews(baseline.reviews, kvSnapshot?.reviews, liveReviews);
  const rating = typeof liveData?.rating === 'number'
    ? liveData.rating
    : kvSnapshot?.rating || baseline.rating;
  const totalReviews = typeof liveData?.userRatingCount === 'number'
    ? Math.max(liveData.userRatingCount, merged.length)
    : Math.max(kvSnapshot?.totalReviews || 0, baseline.totalReviews, merged.length);

  const payload = {
    placeId,
    placeName: liveData?.displayName?.text || baseline.placeName,
    rating: Number(rating.toFixed(1)),
    totalReviews,
    googleMapsUrl: liveData?.googleMapsUri || baseline.googleMapsUrl,
    writeReviewUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`,
    syncedAt: liveData ? new Date().toISOString() : (kvSnapshot?.syncedAt || baseline.baselineCapturedAt),
    syncMode,
    apiKeyConfigured: Boolean(apiKey),
    persistentStoreConfigured: Boolean(getKvConfig()),
    nextScheduledSync: 'Daily at 06:00 UTC via Vercel Cron',
    syncNote: syncError || (liveData
      ? 'Live Google Places API (New) sync active (merges up to 5 Google API reviews with verified profile baseline).'
      : 'Serving verified Google Business Profile snapshot.'),
    reviews: merged,
  };

  if (liveData) {
    await writeKvSnapshot(payload);
  }
  memoryCache = payload;
  memoryFetchedAt = now;
  return payload;
}
