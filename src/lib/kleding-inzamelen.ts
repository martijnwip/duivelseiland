import { getPayload } from 'payload';
import config from '@payload-config';
import type { AgendaRichFields } from '@/lib/agenda/richFields';

/**
 * Kleding inzamelen voor de winteropvang (Pieter de Hoochstraat 78), zie PROJECT.md.
 * Een inzamelmoment is een gewoon agenda-item met als knoplink `PAD`; zo voegt de redactie
 * nieuwe momenten toe in /admin zonder codewijziging.
 */
export const PAD = '/kleding-inzamelen';

/** De winteropvang sluit op 1 april 2027; daarna verdwijnt het homepageblok en zegt de pagina "afgelopen". */
export const EINDE = new Date('2027-04-01T00:00:00+02:00');

export const isAfgelopen = (nu = new Date()) => nu >= EINDE;

export type Inzamelmoment = { slug: string; date: Date; tijd: string | null };

const TZ = 'Europe/Amsterdam';

/** Komende inzamelmomenten: gepubliceerde agenda-items met een knop naar deze pagina, vanaf vandaag. */
export async function komendeMomenten(locale: 'nl' | 'en', limit = 6): Promise<Inzamelmoment[]> {
  const payload = await getPayload({ config });
  // Een moment blijft na de begintijd nog een paar uur staan: tijdens het inzamelen is het nog "nu".
  const vanaf = new Date(Date.now() - 4 * 60 * 60 * 1000);
  const { docs } = await payload.find({
    collection: 'agenda',
    where: {
      status: { equals: 'published' },
      alleenBuurt: { not_equals: true },
      ctaUrl: { contains: PAD },
      date: { greater_than_equal: vanaf.toISOString() },
    },
    sort: 'date',
    locale,
    depth: 0,
    limit,
  });
  return docs
    .filter((doc) => doc.date && doc.slug)
    .map((doc) => {
      const schedule = (doc as typeof doc & AgendaRichFields).schedule ?? [];
      return { slug: doc.slug as string, date: new Date(doc.date as string), tijd: schedule.find((s) => s.time)?.time ?? null };
    });
}

/** "donderdag 3 december" / "Thursday 3 December". */
export const datumTekst = (date: Date, locale: 'nl' | 'en') =>
  date.toLocaleDateString(locale === 'en' ? 'en-GB' : 'nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });

/** "do 3 dec" / "Thu 3 Dec", voor de deelafbeelding. */
export const korteDatum = (date: Date, locale: 'nl' | 'en') =>
  date.toLocaleDateString(locale === 'en' ? 'en-GB' : 'nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ }).replace(/\./g, '').replace(',', '');

/** De tijd uit het programma ("10:30–12:00"), anders de begintijd van het item. */
export const tijdTekst = (m: Inzamelmoment, locale: 'nl' | 'en') =>
  m.tijd ?? m.date.toLocaleTimeString(locale === 'en' ? 'en-GB' : 'nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
