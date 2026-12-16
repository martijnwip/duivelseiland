/**
 * Zet het Nieuwjaarsborreltje (zondag 3 januari 2027, 15.00–17.00 uur, op het plantsoen aan het Roelof Hartplein)
 * in de Agenda, NL en EN, met de poster per taal: de Nederlandse poster bij NL, de Engelse bij EN.
 * De posters staan niet in de repo; geef ze mee als pad.
 *
 * Het item komt als concept binnen: controleren en publiceren in /admin. Idempotent: bestaat de slug al, dan
 * worden de teksten bijgewerkt (status blijft zoals hij is). De posters worden alleen geüpload als het item er nog
 * geen heeft, of met --force (dan komen er nieuwe in Media).
 *
 *   bun run seed:agenda-nieuwjaarsborrel <poster-nl.jpg> <poster-en.jpg> [--force]
 *   bun run seed:agenda-nieuwjaarsborrel:prod <poster-nl.jpg> <poster-en.jpg> [--force]
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { randomBytes } from 'node:crypto';
import { getClient } from './lib/payload-client';

const SLUG = 'nieuwjaarsborreltje';
const TIJD = '15:00–17:00';

type Locale = 'nl' | 'en';
type Tekst = Record<Locale, string>;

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
const TITEL: Tekst = { nl: 'Nieuwjaarsborreltje', en: 'New Year’s drinks' };
const INTRO: Tekst = {
  nl: 'Proost op het nieuwe jaar met de buren, op het plantsoen aan het Roelof Hartplein. Bring your own winter warmth!',
  en: 'Raise a glass to the new year with the neighbours, on the green at Roelof Hartplein. Bring your own winter warmth!',
};
const STAP: Record<Locale, { title: string; description: string }> = {
  nl: {
    title: 'Nieuwjaarsborreltje op het plantsoen',
    description:
      'Neem zelf iets warms mee om te delen: oliebollen, een thermos met glühwein of warme chocomel, erwtensoep of cinnamon swirls.',
  },
  en: {
    title: 'New Year’s drinks on the green',
    description:
      'Bring something warm to share: oliebollen, a thermos of mulled wine or hot chocolate, pea soup or cinnamon swirls.',
  },
};
const CONTENT = {
  nl: richText([p('Eerdere borrels op het plantsoen staan op ', link('/buurtborrel', 'de pagina van de Buurtborrel'), '.')]),
  en: richText([p('Earlier drinks on the green are on ', link('/en/buurtborrel', 'the Buurtborrel page'), '.')]),
};
const ALT: Tekst = {
  nl: 'Poster Duivelseiland Nieuwjaarsborreltje: zondag 3 januari, 15:00 tot 17:00 uur, op het plantsoen. Bring your own winter warmth: oliebollen, glühwein, warme chocomel, erwtensoep, cinnamon swirls.',
  en: 'Poster Duivelseiland New Year’s Drinks: Sunday 3 January, 15:00 to 17:00, on the green. Bring your own winter warmth: oliebollen, mulled wine, hot chocolate, pea soup, cinnamon swirls.',
};

// ---- Uitvoeren ----
async function run() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const [posterNl, posterEn] = args.filter((a) => !a.startsWith('--'));
  for (const pad of [posterNl, posterEn]) {
    if (!pad || !existsSync(pad)) {
      console.error('Geef de Nederlandse en de Engelse poster mee, bv.: bun run seed:agenda-nieuwjaarsborrel nl.jpg en.jpg');
      process.exit(1);
    }
  }

  const payload = await getClient();

  const uploadPoster = async (pad: string, locale: Locale) => {
    const data = readFileSync(pad);
    const naam = `nieuwjaarsborreltje-${locale}.${basename(pad).split('.').pop()?.toLowerCase() ?? 'jpg'}`;
    const mimetype = naam.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const media = await payload.create({
      collection: 'media',
      overrideAccess: true,
      locale: 'nl',
      data: { alt: ALT.nl },
      file: { data, mimetype, name: naam, size: data.length },
    });
    await payload.update({ collection: 'media', id: media.id, overrideAccess: true, locale: 'en', data: { alt: ALT.en } });
    return media.id;
  };

  const { docs } = await payload.find({
    collection: 'agenda',
    where: { slug: { equals: SLUG } },
    overrideAccess: true,
    limit: 1,
    depth: 0,
    locale: 'all',
  });
  const bestaand = docs[0] as unknown as { id: number; image?: Partial<Record<Locale, number | null>> } | undefined;

  const gedeeld = {
    // 15.00 uur Amsterdamse tijd (CET, UTC+1).
    date: '2027-01-03T14:00:00.000Z',
    recurrence: 'none' as const,
    ctaUrl: '/buurtborrel',
  };
  const tekst = (locale: Locale) => ({ title: TITEL[locale], intro: INTRO[locale], content: CONTENT[locale] });

  const heeftPosters = Boolean(bestaand?.image?.nl && bestaand?.image?.en);
  const nieuwePosters = !heeftPosters || force;
  const imageNl = nieuwePosters ? await uploadPoster(posterNl!, 'nl') : bestaand!.image!.nl!;
  const imageEn = nieuwePosters ? await uploadPoster(posterEn!, 'en') : bestaand!.image!.en!;

  const stapNl = { time: TIJD, icon: 'coffee' as const, ...STAP.nl };
  let docId: number;
  if (bestaand) {
    docId = bestaand.id;
    await payload.update({
      collection: 'agenda',
      id: docId,
      overrideAccess: true,
      locale: 'nl',
      data: { ...gedeeld, ...tekst('nl'), image: imageNl, ctaLabel: 'Meer over de buurtborrel', schedule: [stapNl] },
    });
    console.log(`[seed-agenda-nieuwjaarsborrel] bijgewerkt: agenda #${docId} (${SLUG})`);
  } else {
    const doc = await payload.create({
      collection: 'agenda',
      overrideAccess: true,
      locale: 'nl',
      data: {
        ...gedeeld,
        ...tekst('nl'),
        slug: SLUG,
        status: 'draft',
        alleenBuurt: false,
        image: imageNl,
        ctaLabel: 'Meer over de buurtborrel',
        schedule: [stapNl],
      },
    });
    docId = doc.id;
    console.log(`[seed-agenda-nieuwjaarsborrel] aangemaakt als concept: agenda #${docId} (${SLUG})`);
  }

  // De programmaregels zijn een array: de Engelse tekst hoort bij dezelfde rij (zelfde id).
  const metRijen = await payload.findByID({ collection: 'agenda', id: docId, overrideAccess: true, locale: 'nl', depth: 0 });
  const rijId = metRijen.schedule?.[0]?.id;
  await payload.update({
    collection: 'agenda',
    id: docId,
    overrideAccess: true,
    locale: 'en',
    data: {
      ...tekst('en'),
      image: imageEn,
      ctaLabel: 'More about the neighbourhood drinks',
      schedule: [{ id: rijId, time: TIJD, icon: 'coffee', ...STAP.en }],
    },
  });
  console.log(
    `[seed-agenda-nieuwjaarsborrel] Engelse tekst gezet${nieuwePosters ? `, posters geüpload (media #${imageNl} NL, #${imageEn} EN)` : ''}. Controleer en publiceer in /admin.`,
  );
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
