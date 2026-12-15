/**
 * Zet de Oud & Nieuw-viering op het Museumplein (31 december 2026) in de Agenda, NL en EN, met een
 * link naar de brief in Nieuws (zie scripts/seed-nieuws-oud-en-nieuw-museumplein.ts).
 *
 * Het item komt als concept binnen: controleren en publiceren in /admin. Idempotent: bestaat de slug
 * al, dan wordt het item bijgewerkt (status blijft dan zoals hij is).
 *
 *   bun run seed:agenda-oud-en-nieuw
 *   bun run seed:agenda-oud-en-nieuw:prod
 */
import { randomBytes } from 'node:crypto';
import { getClient } from './lib/payload-client';

const SLUG = 'oud-en-nieuw-museumplein';
const BRIEF_SLUG = 'oud-en-nieuw-museumplein-2026';

type Locale = 'nl' | 'en';
type Icoon = 'meeting' | 'cleanup' | 'coffee' | 'none';

// ---- Lexical ----
const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const };
const text = (t: string) => ({ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: t, version: 1 });
const link = (url: string, label: string) => ({
  ...base,
  type: 'link',
  version: 3,
  id: randomBytes(12).toString('hex'),
  fields: { url, newTab: false, linkType: 'custom' },
  children: [text(label)],
});
type Deel = string | ReturnType<typeof link>;
const p = (...delen: Deel[]) => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: delen.map((d) => (typeof d === 'string' ? text(d) : d)),
});
type LexicalNode = { type: string; version: number; [k: string]: unknown };
const richText = (children: LexicalNode[]) => ({ root: { ...base, type: 'root', children } });

// ---- Inhoud ----
const brief = (locale: Locale) => (locale === 'nl' ? `/nieuws/${BRIEF_SLUG}` : `/en/nieuws/${BRIEF_SLUG}`);

type Stap = { time: string; icon: Icoon; title: string; description: string };

const INHOUD: Record<Locale, { title: string; intro: string; stappen: Stap[]; content: ReturnType<typeof richText> }> = {
  nl: {
    title: 'Oud & Nieuw op het Museumplein',
    intro:
      'De centrale Oud & Nieuw-viering van de stad, vlak bij Duivelseiland: een gratis show van licht, geluid en eco-vuurwerk op het Museumplein.',
    stappen: [
      {
        time: '18:30–19:15',
        icon: 'none',
        title: 'Electric Fireworks Junior',
        description: 'Inloop om 18.30 uur, de show duurt van 18.45 tot 19.15 uur.',
      },
      { time: '22:00–23:00', icon: 'none', title: 'Muzikale ontvangst', description: 'Muziek op het Museumplein.' },
      { time: '23:00–23:55', icon: 'none', title: 'Live band', description: 'Opbouw naar het aftelmoment.' },
      {
        time: '23:55–00:15',
        icon: 'none',
        title: 'Aftellen en vuurwerkshow',
        description: 'Ook live te volgen op alle kanalen van RTL.',
      },
    ],
    content: richText([
      p(
        'Van 18.00 tot 02.00 uur zijn onder meer de Nicolaas Maesstraat en de Ruysdaelstraat vanaf de Hobbemakade afgesloten (bewoners mogen erdoor). Ben je gevoelig voor lichtflitsen of heb je epilepsie, dan raadt de gemeente af om te komen. Programma, geluid en alle afsluitingen staan in ',
        link(brief('nl'), 'de brief van de gemeente'),
        '.',
      ),
    ]),
  },
  en: {
    title: 'New Year’s Eve on Museumplein',
    intro:
      'The city’s central New Year’s Eve celebration, just around the corner from Duivelseiland: a free show of light, sound and eco-fireworks on Museumplein.',
    stappen: [
      {
        time: '18:30–19:15',
        icon: 'none',
        title: 'Electric Fireworks Junior',
        description: 'Doors open at 18:30, the show runs from 18:45 to 19:15.',
      },
      { time: '22:00–23:00', icon: 'none', title: 'Musical welcome', description: 'Music on Museumplein.' },
      { time: '23:00–23:55', icon: 'none', title: 'Live band', description: 'Build-up to the countdown.' },
      {
        time: '23:55–00:15',
        icon: 'none',
        title: 'Countdown and fireworks show',
        description: 'Also live on all RTL channels.',
      },
    ],
    content: richText([
      p(
        'From 18:00 to 02:00, Nicolaas Maesstraat and Ruysdaelstraat, among others, are closed from Hobbemakade (residents can pass). If you are sensitive to flashing lights or have epilepsy, the city advises you not to come. Programme, noise and all road closures are in ',
        link(brief('en'), 'the letter from the city'),
        '.',
      ),
    ]),
  },
};

// ---- Uitvoeren ----
async function run() {
  const payload = await getClient();

  const gedeeld = {
    // 18.30 uur Amsterdamse tijd (CET, UTC+1).
    date: '2026-12-31T17:30:00.000Z',
    recurrence: 'none' as const,
  };
  const tekst = (locale: Locale) => {
    const t = INHOUD[locale];
    return { title: t.title, intro: t.intro, content: t.content };
  };

  const bestaand = await payload.find({
    collection: 'agenda',
    where: { slug: { equals: SLUG } },
    overrideAccess: true,
    limit: 1,
  });

  const stappenNl = INHOUD.nl.stappen;
  let docId: number;
  if (bestaand.docs[0]) {
    docId = bestaand.docs[0].id;
    await payload.update({
      collection: 'agenda',
      id: docId,
      overrideAccess: true,
      locale: 'nl',
      data: { ...gedeeld, ...tekst('nl'), schedule: stappenNl },
    });
    console.log(`[seed-agenda-oud-en-nieuw] bijgewerkt: agenda #${docId} (${SLUG})`);
  } else {
    const doc = await payload.create({
      collection: 'agenda',
      overrideAccess: true,
      locale: 'nl',
      data: { ...gedeeld, ...tekst('nl'), slug: SLUG, status: 'draft', alleenBuurt: false, schedule: stappenNl },
    });
    docId = doc.id;
    console.log(`[seed-agenda-oud-en-nieuw] aangemaakt als concept: agenda #${docId} (${SLUG})`);
  }

  // De programmaregels zijn een array: de Engelse tekst hoort bij dezelfde rij (zelfde id).
  const metRijen = await payload.findByID({ collection: 'agenda', id: docId, overrideAccess: true, locale: 'nl' });
  const rijen = metRijen.schedule ?? [];
  await payload.update({
    collection: 'agenda',
    id: docId,
    overrideAccess: true,
    locale: 'en',
    data: {
      ...tekst('en'),
      schedule: INHOUD.en.stappen.map((stap, i) => ({ id: rijen[i]?.id, ...stap })),
    },
  });
  console.log('[seed-agenda-oud-en-nieuw] Engelse tekst gezet. Controleer en publiceer in /admin.');
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
