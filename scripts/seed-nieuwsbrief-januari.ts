/**
 * Stelt de nieuwsbrief van de jaarwisseling op (NL en EN): het Nieuwjaarsborreltje op 3 januari 2027 als hoofditem,
 * Oud & Nieuw op het Museumplein (afgesloten straten op 31 december) en wat er sinds de vorige nieuwsbrief nieuw is
 * op de site. De borrel staat met zijn poster in de intro; uitgelicht is het nieuwsitem over Oud & Nieuw (beide moeten
 * gepubliceerd zijn).
 *
 * De editie komt binnen als concept: daarna in /admin het voorbeeld bekijken, een testmail sturen en versturen.
 * Idempotent: een concept met hetzelfde onderwerp wordt bijgewerkt; een editie die al verstuurd wordt, blijft staan.
 *
 *   bun run seed:nieuwsbrief-januari
 *   bun run seed:nieuwsbrief-januari:prod
 */
import { randomBytes } from 'node:crypto';
import { getClient } from './lib/payload-client';

type Locale = 'nl' | 'en';
type Tekst = Record<Locale, string>;

// Links in een mail moeten absoluut zijn.
const SITE = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '');
const url = (locale: Locale, pad: string) => `${SITE}${locale === 'en' ? '/en' : ''}${pad}`;

const MAIL = 'duiveltjes@proton.me';

// ---- Lexical ----
const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const };
const text = (t: string, format = 0) => ({ type: 'text', detail: 0, format, mode: 'normal', style: '', text: t, version: 1 });
const vet = (t: string) => text(t, 1);
const link = (href: string, label: string) => ({
  ...base,
  type: 'link',
  version: 3,
  id: randomBytes(12).toString('hex'),
  fields: { url: href, newTab: false, linkType: 'custom' },
  children: [text(label)],
});
type Deel = string | ReturnType<typeof text> | ReturnType<typeof link>;
const delen = (d: Deel[]) => d.map((x) => (typeof x === 'string' ? text(x) : x));
const p = (...d: Deel[]) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: delen(d) });
const kop = (t: string) => ({ ...base, type: 'heading', tag: 'h3', children: [text(t)] });
const lijst = (items: Deel[][]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((d, i) => ({ ...base, type: 'listitem', value: i + 1, children: delen(d) })),
});
const afbeelding = (mediaId: number) => ({
  type: 'upload',
  version: 3,
  format: '',
  id: randomBytes(12).toString('hex'),
  fields: null,
  relationTo: 'media',
  value: mediaId,
});
type LexicalNode = { type: string; version: number; [k: string]: unknown };
const richText = (children: LexicalNode[]) => ({ root: { ...base, type: 'root', children } });

// ---- Inhoud ----
const ONDERWERP: Tekst = {
  nl: 'Proost op het nieuwe jaar: nieuwjaarsborreltje op 3 januari',
  en: 'Cheers to the new year: New Year’s drinks on 3 January',
};

const intro = (poster: Record<Locale, number>) => ({
  nl: richText([
    kop('Nieuwjaarsborreltje op 3 januari'),
    p(
      'Je buurtgenoten Marie Claire en Nathalie lijkt het leuk om samen te proosten op een nieuw Duivels jaar. Op ',
      vet('zondag 3 januari van 15.00 tot 17.00 uur'),
      ' is er een nieuwjaarsborreltje op het plantsoen aan het Roelof Hartplein. Neem iets warms mee om te delen: oliebollen, een thermos met glühwein of warme chocomel, erwtensoep of cinnamon swirls, en je eigen glas of beker. Iedereen uit de buurt is welkom. ',
      link(url('nl', '/agenda/nieuwjaarsborreltje'), 'Meer informatie'),
      '.',
    ),
    p('Heb je vragen? Mail ', link(`mailto:${MAIL}`, MAIL), '.'),
    afbeelding(poster.nl),
    kop('Oud & Nieuw op het Museumplein'),
    p(
      'Eerst nog Oud & Nieuw. Op 31 december is er een gratis viering op het Museumplein, met muziek en een vuurwerkshow rond middernacht. Van 18.00 tot 02.00 uur zijn straten afgesloten, ook de Nicolaas Maesstraat en de Ruysdaelstraat vanaf de Hobbemakade. Bewoners mogen erdoor. Programma, geluid en alle afsluitingen staan in de brief van de gemeente, die je hieronder vindt.',
    ),
    kop('Nieuw op de site'),
    p('Sinds de vorige nieuwsbrief is er veel bijgekomen:'),
    lijst([
      [link(url('nl', '/toen-en-nu'), 'Toen en nu'), ': straat voor straat door de buurt, 1898–2004, met foto’s van toen en nu vanaf dezelfde plek.'],
      [link(url('nl', '/noodplan'), 'Noodplan'), ': wat doe je als stroom, water of internet dagen uitvalt? Met een koelkastkaart en een flyer voor je portiek.'],
      [link(url('nl', '/vaklui/aanmelden'), 'Vakman aanmelden'), ': ken je een goede loodgieter, schilder of klusser? Meld die aan voor het overzicht van vaklui.'],
    ]),
    p(
      'Om een vakman aan te melden heb je een ',
      link(url('nl', '/buurtpas'), 'buurtpas'),
      ' nodig. Die vraag je aan met je e-mailadres.',
    ),
    p('Fijne feestdagen, en tot 3 januari!'),
  ]),
  en: richText([
    kop('New Year’s drinks on 3 January'),
    p(
      'Your neighbours Marie Claire and Nathalie would love to raise a glass with you to a new Duivels year. On ',
      vet('Sunday 3 January from 15:00 to 17:00'),
      ' there are New Year’s drinks on the green at Roelof Hartplein. Bring something warm to share: oliebollen, a thermos of mulled wine or hot chocolate, pea soup or cinnamon swirls, and your own glass or mug. Everyone from the neighbourhood is welcome. ',
      link(url('en', '/agenda/nieuwjaarsborreltje'), 'More information'),
      '.',
    ),
    p('Any questions? Email ', link(`mailto:${MAIL}`, MAIL), '.'),
    afbeelding(poster.en),
    kop('New Year’s Eve on Museumplein'),
    p(
      'First, New Year’s Eve. On 31 December there is a free celebration on Museumplein, with music and a fireworks show around midnight. From 18:00 to 02:00 streets are closed, including Nicolaas Maesstraat and Ruysdaelstraat from Hobbemakade. Residents can pass. The programme, noise levels and all closures are in the City’s letter, which you’ll find below.',
    ),
    kop('New on the site'),
    p('A lot has been added since the last newsletter:'),
    lijst([
      [link(url('en', '/toen-en-nu'), 'Then and now'), ': street by street through the neighbourhood, 1898–2004, with photos of then and now from the same spot.'],
      [link(url('en', '/noodplan'), 'Emergency plan'), ': what do you do if power, water or internet is out for days? With a fridge card and a flyer for your hallway.'],
      [link(url('en', '/vaklui/aanmelden'), 'Recommend a tradesperson'), ': know a good plumber, painter or handyman? Add them to the list of tradespeople.'],
    ]),
    p(
      'To recommend a tradesperson you need a ',
      link(url('en', '/buurtpas'), 'neighbourhood pass'),
      '. You request one with your email address.',
    ),
    p('Happy holidays, and see you on 3 January!'),
  ]),
});

// De borrel staat met poster in de intro, dus niet nog eens als kaart.
const UITGELICHT = [{ relationTo: 'nieuws', slug: 'oud-en-nieuw-museumplein-2026' }] as const;

// ---- Uitvoeren ----
async function run() {
  const payload = await getClient();

  const items = [];
  for (const { relationTo, slug } of UITGELICHT) {
    const { docs } = await payload.find({
      collection: relationTo,
      where: { slug: { equals: slug }, status: { equals: 'published' } },
      overrideAccess: true,
      limit: 1,
      depth: 0,
    });
    if (!docs[0]) {
      console.error(`${relationTo}/${slug} staat er niet of is niet gepubliceerd. Zet en publiceer dat item eerst.`);
      process.exit(1);
    }
    items.push({ relationTo, value: docs[0].id });
  }

  // De poster per taal, van het agenda-item van de borrel.
  const borrel = (
    await payload.find({
      collection: 'agenda',
      where: { slug: { equals: 'nieuwjaarsborreltje' }, status: { equals: 'published' } },
      overrideAccess: true,
      limit: 1,
      depth: 0,
      locale: 'all',
    })
  ).docs[0] as unknown as { image?: Partial<Record<Locale, number | null>> } | undefined;
  const posterNl = borrel?.image?.nl;
  if (!posterNl) {
    console.error('agenda/nieuwjaarsborreltje staat er niet, is niet gepubliceerd of heeft geen poster.');
    process.exit(1);
  }
  const INTRO = intro({ nl: posterNl, en: borrel?.image?.en ?? posterNl });

  const { docs } = await payload.find({
    collection: 'nieuwsbrief-edities',
    where: { onderwerp: { equals: ONDERWERP.nl } },
    overrideAccess: true,
    limit: 1,
    depth: 0,
    locale: 'nl',
  });
  const bestaand = docs[0];
  if (bestaand && bestaand.status !== 'concept') {
    console.log(`Editie ${bestaand.id} wordt al verstuurd of is verstuurd (${bestaand.status}); niets gewijzigd.`);
    process.exit(0);
  }

  const editie = bestaand
    ? await payload.update({
        collection: 'nieuwsbrief-edities',
        id: bestaand.id,
        overrideAccess: true,
        locale: 'nl',
        data: { onderwerp: ONDERWERP.nl, intro: INTRO.nl, items },
      })
    : await payload.create({
        collection: 'nieuwsbrief-edities',
        overrideAccess: true,
        locale: 'nl',
        data: { onderwerp: ONDERWERP.nl, intro: INTRO.nl, items, status: 'concept' },
      });
  await payload.update({
    collection: 'nieuwsbrief-edities',
    id: editie.id,
    overrideAccess: true,
    locale: 'en',
    data: { onderwerp: ONDERWERP.en, intro: INTRO.en },
  });

  console.log(`Editie ${editie.id} ${bestaand ? 'bijgewerkt' : 'aangemaakt'} als concept: "${ONDERWERP.nl}".`);
  console.log('Bekijk het voorbeeld en stuur een testmail in /admin > Nieuwsbrief-edities.');
}

await run();
process.exit(0);
