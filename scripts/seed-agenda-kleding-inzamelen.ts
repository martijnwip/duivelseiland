/**
 * Zet de eerste inzamelmomenten van de kledinginzameling voor de nachtopvang in de Agenda, NL en EN.
 * Elk item heeft als knop "Wat is er nodig?" naar /kleding-inzamelen; daaraan herkent die pagina
 * (en het homepageblok) de inzamelmomenten (src/lib/kleding-inzamelen.ts). Latere momenten maakt
 * de redactie zelf aan in /admin, met dezelfde knoplink.
 *
 * De items komen als concept binnen: controleren en publiceren in /admin. Idempotent: bestaat de slug
 * al, dan wordt het item bijgewerkt (status blijft dan zoals hij is).
 *
 *   bun run seed:agenda-kleding-inzamelen
 *   bun run seed:agenda-kleding-inzamelen:prod
 */
import { getClient } from './lib/payload-client';

/** Zelfde pad als PAD in src/lib/kleding-inzamelen.ts (niet geïmporteerd: dat bestand laadt de Payload-config). */
const PAD = '/kleding-inzamelen';

type Locale = 'nl' | 'en';

const MOMENTEN = [
  // Begintijden in Amsterdamse tijd (CET, UTC+1).
  { slug: 'kleding-inzamelen-3-december', date: '2026-12-03T09:30:00.000Z', tijd: '10:30–12:00' },
  { slug: 'kleding-inzamelen-5-december', date: '2026-12-05T13:00:00.000Z', tijd: '14:00–17:00' },
];

const INHOUD = {
  nl: {
    title: 'Kleding inzamelen voor de nachtopvang',
    intro:
      'Breng warme mannenkleding naar de Oud-Katholieke kerk, Ruysdaelstraat 39: jassen, schoenen, handschoenen, mutsen, sokken en ondergoed. Alles schoon en draagbaar. Het is voor de 100 mannen in de nachtopvang aan de Pieter de Hoochstraat.',
    stap: { title: 'Kleding inleveren', description: 'Oud-Katholieke kerk, Ruysdaelstraat 39.' },
    ctaLabel: 'Wat is er nodig?',
  },
  en: {
    title: 'Clothing collection for the night shelter',
    intro:
      "Bring warm men's clothes to the Old Catholic church, Ruysdaelstraat 39: coats, shoes, gloves, hats, socks and underwear. Everything clean and wearable. It is for the 100 men in the night shelter on Pieter de Hoochstraat.",
    stap: { title: 'Drop off clothes', description: 'Old Catholic church, Ruysdaelstraat 39.' },
    ctaLabel: 'What is needed?',
  },
} as const;

const tekst = (locale: Locale) => {
  const t = INHOUD[locale];
  return { title: t.title, intro: t.intro, ctaLabel: t.ctaLabel };
};

async function run() {
  const payload = await getClient();

  for (const m of MOMENTEN) {
    const gedeeld = { date: m.date, recurrence: 'none' as const, ctaUrl: PAD };
    const stapNl = { time: m.tijd, icon: 'meeting' as const, title: INHOUD.nl.stap.title, description: INHOUD.nl.stap.description };

    const bestaand = await payload.find({ collection: 'agenda', where: { slug: { equals: m.slug } }, overrideAccess: true, limit: 1 });
    let docId: number;
    if (bestaand.docs[0]) {
      docId = bestaand.docs[0].id;
      await payload.update({ collection: 'agenda', id: docId, overrideAccess: true, locale: 'nl', data: { ...gedeeld, ...tekst('nl'), schedule: [stapNl] } });
      console.log(`[seed-agenda-kleding-inzamelen] bijgewerkt: agenda #${docId} (${m.slug})`);
    } else {
      const doc = await payload.create({
        collection: 'agenda',
        overrideAccess: true,
        locale: 'nl',
        data: { ...gedeeld, ...tekst('nl'), slug: m.slug, status: 'draft', alleenBuurt: false, schedule: [stapNl] },
      });
      docId = doc.id;
      console.log(`[seed-agenda-kleding-inzamelen] aangemaakt als concept: agenda #${docId} (${m.slug})`);
    }

    // De programmaregels zijn een array: de Engelse tekst hoort bij dezelfde rij (zelfde id).
    const metRijen = await payload.findByID({ collection: 'agenda', id: docId, overrideAccess: true, locale: 'nl' });
    const rijId = metRijen.schedule?.[0]?.id;
    await payload.update({
      collection: 'agenda',
      id: docId,
      overrideAccess: true,
      locale: 'en',
      data: { ...tekst('en'), schedule: [{ id: rijId, time: m.tijd, icon: 'meeting', title: INHOUD.en.stap.title, description: INHOUD.en.stap.description }] },
    });
  }
  console.log('[seed-agenda-kleding-inzamelen] Engelse tekst gezet. Controleer en publiceer in /admin.');
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
