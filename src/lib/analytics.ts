export const GA_MEASUREMENT_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();

export function isGaConfigured(): boolean {
  return /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID);
}

const SENSITIVE_KEY_RE =
  /pass|token|secret|email|phone|mobile|address|asking|public_price|price|seller|buyer_name|name|note/i;

export function trackGaEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined' || !isGaConfigured()) return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag !== 'function') return;

  const safeParams: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (!SENSITIVE_KEY_RE.test(k) && v !== undefined && v !== null && v !== '') {
      safeParams[k] = v;
    }
  }
  w.gtag('event', eventName, safeParams);
}
