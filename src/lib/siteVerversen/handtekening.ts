import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Handtekening voor POST /api/site-verversen: een script (zonder Next.js-request) vraagt de draaiende site om de
 * cache te verversen. HMAC over het tijdstip; er gaat geen geheim over de lijn. Los van next/cache, zodat een script
 * dit kan laden.
 *
 * Sleutel: het token van de database, net als in payload.config.ts (DATABASE_AUTH_TOKEN, anders TURSO_AUTH_TOKEN).
 * Script en site hebben dat allebei: `vercel env pull` haalt het op, terwijl geheimen van het type Secret
 * (PAYLOAD_SECRET, CRON_SECRET) daar niet in komen. Wie het token heeft, kan de database al aanpassen; de cache
 * verversen geeft niets extra's. Zonder token (lokaal met file:./dev.db) PAYLOAD_SECRET.
 */
export const SITE_VERVERSEN_PAD = '/api/site-verversen';
const GELDIG_MS = 5 * 60 * 1000;

export function verversSleutel(env: Record<string, string | undefined> = process.env): string | undefined {
  return env.DATABASE_AUTH_TOKEN || env.TURSO_AUTH_TOKEN || env.PAYLOAD_SECRET || undefined;
}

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
