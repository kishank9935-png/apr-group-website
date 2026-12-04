import { syncReviews } from './_reviews-service.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const force = req.query?.refresh === '1';
    const data = await syncReviews({ force });

    const ratingFilter = Number(req.query?.rating || 0);
    const limit = Math.min(50, Math.max(1, Number(req.query?.limit || 50)));
    let reviews = data.reviews;
    if (ratingFilter >= 1 && ratingFilter <= 5) {
      reviews = reviews.filter((r) => Number(r.stars) === ratingFilter);
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', force ? 'no-store' : 'public, s-maxage=3600, stale-while-revalidate=86400');

    return res.status(200).json({
      ...data,
      filteredCount: reviews.length,
      reviews: reviews.slice(0, limit),
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Unable to load Google reviews',
      detail: err?.message || 'Unknown error',
    });
  }
}
