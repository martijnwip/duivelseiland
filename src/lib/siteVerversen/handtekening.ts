import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Handtekening voor POST /api/site-verversen: een script (zonder Next.js-request) vraagt de draaiende site om de
 * cache te verversen. HMAC over het tijdstip met PAYLOAD_SECRET, dat script en site allebei hebben; zo hoeft er
 * geen geheim over de lijn en geen extra omgevingsvariabele bij. Los van next/cache, zodat een script dit kan laden.
 */
export const SITE_VERVERSEN_PAD = '/api/site-verversen';
const GELDIG_MS = 5 * 60 * 1000;

export function handtekening(tijd: string, geheim: string): string {
  return createHmac('sha256', geheim).update(`site-verversen:${tijd}`).digest('hex');
}

export function handtekeningKlopt(tijd: string, gegeven: string, geheim: string, nu = Date.now()): boolean {
  const t = Number(tijd);
  if (!Number.isFinite(t) || Math.abs(nu - t) > GELDIG_MS) return false;
  const verwacht = Buffer.from(handtekening(tijd, geheim), 'hex');
  const ontvangen = Buffer.from(gegeven, 'hex');
  return ontvangen.length === verwacht.length && timingSafeEqual(ontvangen, verwacht);
}
