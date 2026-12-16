import { revalidatePath } from 'next/cache';
import { handtekeningKlopt } from '@/lib/siteVerversen/handtekening';

/**
 * Ververst de cache van de hele site op verzoek van een script (seed, publiceren), dat zelf geen Next.js-request
 * heeft. Ondertekend met PAYLOAD_SECRET (src/lib/siteVerversen/handtekening.ts); doet verder niets.
 */
export async function POST(req: Request) {
  const geheim = process.env.PAYLOAD_SECRET;
  const tijd = req.headers.get('x-tijd') ?? '';
  const gegeven = req.headers.get('x-handtekening') ?? '';
  if (!geheim || !handtekeningKlopt(tijd, gegeven, geheim)) {
    return Response.json({ error: 'Geen toegang' }, { status: 401 });
  }
  revalidatePath('/', 'layout');
  return Response.json({ ok: true });
}
