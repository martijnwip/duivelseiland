/**
 * Vraagt de draaiende site (NEXT_PUBLIC_SERVER_URL) om de cache te verversen. Draait als los proces vanuit
 * scripts/lib/payload-client.ts bij het afsluiten van een script dat iets openbaars heeft gewijzigd.
 * Lukt het niet (lokaal draait de site niet), dan alleen een melding: het script zelf is wel gelukt.
 */
import { handtekening, SITE_VERVERSEN_PAD, verversSleutel } from '../../src/lib/siteVerversen/handtekening';

const basis = process.env.NEXT_PUBLIC_SERVER_URL;
const geheim = verversSleutel();

if (!basis || !geheim) {
  console.warn('[site verversen] NEXT_PUBLIC_SERVER_URL of een sleutel ontbreekt; site niet ververst.');
  process.exit(0);
}

const tijd = String(Date.now());
try {
  const res = await fetch(new URL(SITE_VERVERSEN_PAD, basis), {
    method: 'POST',
    headers: { 'x-tijd': tijd, 'x-handtekening': handtekening(tijd, geheim) },
    signal: AbortSignal.timeout(15_000),
  });
  if (res.ok) console.log(`[site verversen] ${basis} ververst.`);
  else console.warn(`[site verversen] ${basis} gaf ${res.status}; site niet ververst. Sla het item eventueel één keer op in /admin.`);
} catch {
  console.warn(`[site verversen] ${basis} niet bereikbaar; site niet ververst.`);
}
