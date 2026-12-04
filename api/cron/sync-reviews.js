import { syncReviews } from '../_reviews-service.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = (process.env.CRON_SECRET || '').trim();
  if (secret) {
    const auth = req.headers.authorization || '';
    if (auth !== `Bearer ${secret}`) {
      return res.status(401).json({ error: 'Unauthorized cron trigger' });
    }
  }

  try {
    const data = await syncReviews({ force: true });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      ok: true,
      placeId: data.placeId,
      rating: data.rating,
      totalReviews: data.totalReviews,
      reviewsCount: data.reviews.length,
      syncedAt: data.syncedAt,
      syncMode: data.syncMode,
      persistentStoreConfigured: data.persistentStoreConfigured,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Cron review sync failed',
    });
  }
}
