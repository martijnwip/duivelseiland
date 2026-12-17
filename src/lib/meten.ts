import { track } from '@vercel/analytics/server';
import { headers } from 'next/headers';

/**
 * Eigen events in Vercel Web Analytics (Pro), vanuit server actions: alleen geslaagde inzendingen, niet de
 * stille "gelukt" van de spamwering. Nooit persoonsgegevens als eigenschap (geen naam, adres, e-mail).
 * Lijst van events: zie "Web Analytics" in PROJECT.md.
 */
export type Formulierevent =
  | 'Buurtpas aangevraagd'
  | 'Nieuwsbrief aanmelden'
  | 'Nieuwsbrief afmelden'
  | 'Contactbericht'
  | 'Idee ingediend'
  | 'Inschrijving activiteit'
  | 'Vakman aangemeld'
  | 'WhatsApp-groep aangemeld'
  | 'Herinnering geplaatst';

/** Meten mag een formulier nooit laten mislukken; buiten productie meten we niets. */
export async function meet(naam: Formulierevent, eigenschappen?: Record<string, string>): Promise<void> {
  if (process.env.VERCEL_ENV !== 'production') return;
  try {
    await track(naam, eigenschappen, { headers: await headers() });
  } catch (error) {
    console.error('[meten]', naam, error);
  }
}
