/**
 * Zet de brief van de gemeente over de Oud & Nieuw-viering op het Museumplein (16 december 2026,
 * stadsdeelvoorzitter Zuid Thomas Hermans) als Nieuws-item op de site, in het Nederlands en het Engels.
 * De tekst is overgenomen van een foto van de papieren brief.
 *
 * Het item komt als concept binnen: controleren en publiceren in /admin. Idempotent: bestaat de slug
 * al, dan wordt het item bijgewerkt (status blijft dan zoals hij is).
 *
 *   bun run seed:oud-en-nieuw
 *   bun run seed:oud-en-nieuw:prod
 */
import { randomBytes } from 'node:crypto';
import { getClient } from './lib/payload-client';

const SLUG = 'oud-en-nieuw-museumplein-2026';
const OUDENNIEUW = 'https://www.amsterdam.nl/oudennieuw';
const MAIL = 'evenementenbureau@amsterdam.nl';

type Locale = 'nl' | 'en';
type Tekst = Record<Locale, string>;

// ---- Lexical ----
const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const };
const BOLD = 1;
const ITALIC = 2;
const text = (t: string, format = 0) => ({ type: 'text', detail: 0, format, mode: 'normal', style: '', text: t, version: 1 });
const link = (url: string, label: string, newTab = false) => ({
  ...base,
  type: 'link',
  version: 3,
  id: randomBytes(12).toString('hex'),
  fields: { url, newTab, linkType: 'custom' },
  children: [text(label)],
});
type Inline = ReturnType<typeof text> | ReturnType<typeof link>;
type Deel = string | Inline;
const inline = (delen: Deel[]): Inline[] => delen.map((d) => (typeof d === 'string' ? text(d) : d));
const p = (...delen: Deel[]) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: inline(delen) });
const kop = (tag: 'h2' | 'h3', t: string) => ({ ...base, type: 'heading', tag, children: [text(t)] });
const lijst = (items: Deel[][]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  children: items.map((delen, i) => ({ ...base, type: 'listitem', value: i + 1, children: inline(delen) })),
});
const vet = (t: string) => text(t, BOLD);
const schuin = (t: string) => text(t, ITALIC);
type LexicalNode = { type: string; version: number; [k: string]: unknown };
const richText = (children: LexicalNode[]) => ({ root: { ...base, type: 'root', children } });

const fjuze = () => link('tel:+31653165213', '06 5316 5213');
const gemeenteTel = () => link('tel:14020', '14 020');
const mail = () => link(`mailto:${MAIL}`, MAIL);
const oudennieuw = () => link(OUDENNIEUW, 'amsterdam.nl/oudennieuw', true);

// ---- Inhoud ----
const TITEL: Tekst = {
  nl: 'Oud & Nieuw op het Museumplein: programma, geluid en afgesloten straten',
  en: 'New Year’s Eve on Museumplein: programme, noise and road closures',
};

function inhoudNl() {
  return richText([
    p(
      'Op 31 december is er weer de centrale Oud & Nieuw-viering op het Museumplein, met een gratis show van licht, geluid en eco-vuurwerk. De gemeente stuurde de buurt op 16 december een brief met het programma, de geluidsniveaus en de afgesloten straten. Het belangrijkste voor Duivelseiland:',
    ),
    lijst([
      [vet('31 december: '), 'Electric Fireworks Junior van 18.45 tot 19.15 uur, aftellen om 23.55 uur, vuurwerkshow tot 00.15 uur'],
      [
        vet('Afgesloten van 31 december 18.00 uur tot 1 januari 02.00 uur: '),
        'onder meer de Nicolaas Maesstraat en de Ruysdaelstraat vanaf de Hobbemakade (bewoners mogen erdoor). Met de bewonersbrief kun je, waar mogelijk, de afzetting door om bij je huis te parkeren.',
      ],
      [vet('Geluid: '), 'op 31 december tot maximaal 95 dB(C); soundchecks op 30 en 31 december'],
      [vet('Gevoelig voor lichtflitsen of epilepsie? '), 'De gemeente raadt af om naar het Museumplein te komen.'],
      [vet('Vragen: '), 'producent Fjuze, ', fjuze(), ', of de gemeente, ', gemeenteTel()],
    ]),

    kop('h2', 'De brief'),
    p(schuin('Datum: 16 december 2026')),
    p(vet('Onderwerp: Uitnodiging Oud & Nieuw viering Museumplein 31 december 2026')),
    p(schuin('Aan bewoners, ondernemers, programmacommissie Museumplein en andere betrokkenen bij het Museumplein')),
    p('Beste bewoners, ondernemers en andere betrokkenen bij het Museumplein,'),
    p(
      'Graag willen we u informeren over, en vooral uitnodigen voor, de centrale Oud & Nieuw viering die op 31 december opnieuw plaatsvindt op het Museumplein.',
    ),

    kop('h3', 'Electric Fireworks op het Museumplein'),
    p(
      'In afstemming met stadsdeel Zuid zal er, net als voorgaande jaren, een weergaloze en vrij toegankelijke show van licht, geluid en eco-vuurwerk te bewonderen zijn op het Museumplein. De burgemeester is akkoord gegaan met een afwijking van het locatieprofiel, zodat de afbouw van de Kerstmarkt, de schaatsbaan en de opbouw van Electric Fireworks gelijktijdig plaats kunnen vinden. Ook is zij akkoord gegaan met een afwijking van de gebruikelijke geluidsnorm van 85 dB(c) naar 91 en maximaal 95 dB(c), gemiddeld gemeten over een kwartier op bepaalde momenten die hieronder aangegeven staan.',
    ),

    kop('h3', 'Programma 31 december'),
    lijst([
      [
        'We beginnen met Electric Fireworks Junior. Inloop is om 18.30 uur en de show duurt van 18.45 – 19.15 uur. 9 minuten hiervan zal het geluid tot maximaal 91 dB(c) gaan.',
      ],
      ['22.00 – 23.00 uur is er muzikale ontvangst op het Museumplein met maximaal 85 dB(c).'],
      ['23.00 – 23.55 uur: Opbouw naar het aftelmoment met live band. Hier gaan we geleidelijk aan naar maximaal 95 dB(c).'],
      ['23.55 – 00.15 uur: Dit is het aftelmoment en vuurwerkshow met maximaal 95 dB(c).'],
      ['00.15 – 00.30 uur: cooldown en uitstroom met maximaal 95 dB(c).'],
    ]),

    kop('h3', 'Op- en afbouw'),
    p(vet('Voorbereidingen: '), '(grondplaten aanleveren) 21 december'),
    p(
      vet('Opbouw: '),
      '22 december t/m 31 december (met uitzondering van 25 december) van 08.00 – 20.00 uur. Op 29, 30 en 31 december zullen er ook activiteiten ’s nachts plaatsvinden in verband met programmeren van het licht van de show, maar geen geluid of bouwwerkzaamheden.',
    ),
    p(vet('Afbouw: '), '1 t/m 3 januari 2027 van 08.00 – 23.59 uur. Op 4 januari worden alleen de rijplaten opgehaald.'),

    kop('h3', 'Soundchecks/repetities (tijdslot)'),
    p(vet('30 december:')),
    lijst([
      ['14.00 – 16.00 uur: 85 dB(c), maximaal 30 minuten aaneensluitend'],
      ['16.00 – 17.00 uur: Full load test: 95 dB(c), maximaal 15 minuten.'],
      ['19.00 – 20.30 uur: 85 dB(c)'],
    ]),
    p(vet('31 december:')),
    lijst([
      [
        '12.00 – 18.30 uur: 85 dB(c), waarbij er goed gekeken wordt naar wat er echt noodzakelijk is aan geluidsbelasting gedurende deze periode.',
      ],
    ]),

    kop('h3', 'Wegafsluitingen'),
    p('Van 18 december tot afronden van de afbouw (3 januari) wordt afgesloten van verkeer:'),
    lijst([['Honthorststraat (vanaf nr. 20 richting Museumplein)']]),
    p('Van 31 december van 18.00 uur tot 02.00 uur op 1 januari worden afgesloten voor verkeer:'),
    lijst([
      ['Paulus Potterstraat vanaf kruising Jan Luijkenstraat en Van Baerlestraat.'],
      ['Nicolaas Maesstraat vanaf de Hobbemakade (uitgezonderd voor bewoners).'],
      ['Ruysdaelstraat vanaf de Hobbemakade (uitgezonderd voor bewoners).'],
      ['Gabriël Metsustraat vanaf kruising Van Baerlestraat en Concertgebouwplein.'],
      ['Eerste Constantijn Huygenstraat richting Van Baerlestraat vanaf kruising Overtoom.'],
      ['Van Baerlestraat richting het Museumplein vanaf kruising Roelof Hartstraat en Johan M. Coenenstraat.'],
      ['Van Baerlestraat tussen Paulus Potterstraat en De Lairessestraat in beide richtingen.'],
    ]),
    p(vet('N.B. Op vertoon van deze bewonersbrief kunt u, waar mogelijk, afgezette gebieden inrijden om bij uw huis te parkeren.')),

    kop('h3', 'Uitnodiging & live verslag'),
    p(
      'We nodigen u natuurlijk van harte uit om deze nieuwjaarsviering met ons te vieren op het Museumplein en 2027 feestelijk in te luiden. Mocht u niet in de gelegenheid zijn om naar het Museumplein te komen, dan kunt u het grootste aftelmoment van Nederland live volgen vanaf alle kanalen van RTL om 23.55 uur.',
    ),
    p(
      'NB: Indien u gevoelig bent voor lichtflitsen of epilepsie heeft, dan raden wij af om naar het Museumplein te komen.',
    ),

    kop('h3', 'Heeft u nog vragen?'),
    p(
      'Neem contact op met producent Fjuze op ',
      fjuze(),
      ' of met ',
      gemeenteTel(),
      ', het algemene informatienummer van de gemeente Amsterdam (op werkdagen bereikbaar van 08.00 tot 18.00 uur). De gemeente Amsterdam is ook per e-mail bereikbaar via ',
      mail(),
      '.',
    ),

    kop('h3', 'Tot slot'),
    p(
      'Namens de gemeente Amsterdam bedank ik u bij voorbaat voor uw gastvrijheid. We zien u graag op het Museumplein op 31 december 2026.',
    ),
    p('Met vriendelijke groet,'),
    p('Thomas Hermans, stadsdeelvoorzitter stadsdeel Zuid'),
    p('Meer informatie via ', oudennieuw(), '.'),
  ]);
}

function inhoudEn() {
  return richText([
    p(
      'On 31 December the city’s central New Year’s Eve celebration takes place on Museumplein again, with a free show of light, sound and eco-fireworks. On 16 December the city sent the neighbourhood a letter with the programme, the noise levels and the road closures (translated from Dutch below). The main points for Duivelseiland:',
    ),
    lijst([
      [vet('31 December: '), 'Electric Fireworks Junior from 18:45 to 19:15, countdown at 23:55, fireworks show until 00:15'],
      [
        vet('Closed from 31 December 18:00 to 1 January 02:00: '),
        'among others Nicolaas Maesstraat and Ruysdaelstraat from Hobbemakade (residents can pass). With the residents’ letter you can, where possible, drive through the barriers to park at your home.',
      ],
      [vet('Noise: '), 'up to 95 dB(C) on 31 December; sound checks on 30 and 31 December'],
      [vet('Sensitive to flashing lights or epilepsy? '), 'The city advises you not to come to Museumplein.'],
      [vet('Questions: '), 'producer Fjuze, ', fjuze(), ', or the city, ', gemeenteTel()],
    ]),

    kop('h2', 'The letter'),
    p(schuin('Date: 16 December 2026')),
    p(vet('Subject: Invitation to the New Year’s Eve celebration on Museumplein, 31 December 2026')),
    p(schuin('To residents, businesses, the Museumplein programme committee and others involved with Museumplein')),
    p('Dear residents, businesses and others involved with Museumplein,'),
    p(
      'We would like to inform you about, and above all invite you to, the central New Year’s Eve celebration, which will once again take place on Museumplein on 31 December.',
    ),

    kop('h3', 'Electric Fireworks on Museumplein'),
    p(
      'In consultation with the Zuid district, as in previous years, there will be a spectacular show of light, sound and eco-fireworks on Museumplein, free and open to all. The mayor has agreed to a deviation from the location profile, so that the dismantling of the Christmas market and the ice rink and the build-up of Electric Fireworks can take place at the same time. She has also agreed to a deviation from the usual noise limit of 85 dB(C) to 91 and at most 95 dB(C), averaged over fifteen minutes, at certain moments listed below.',
    ),

    kop('h3', 'Programme for 31 December'),
    lijst([
      [
        'We start with Electric Fireworks Junior. Doors open at 18:30 and the show runs from 18:45 to 19:15. For 9 minutes of it the sound will go up to at most 91 dB(C).',
      ],
      ['22:00 – 23:00: musical welcome on Museumplein at up to 85 dB(C).'],
      ['23:00 – 23:55: build-up to the countdown with a live band, gradually rising to at most 95 dB(C).'],
      ['23:55 – 00:15: the countdown and fireworks show at up to 95 dB(C).'],
      ['00:15 – 00:30: cool-down and people leaving, at up to 95 dB(C).'],
    ]),

    kop('h3', 'Build-up and dismantling'),
    p(vet('Preparations: '), '(delivery of ground plates) 21 December'),
    p(
      vet('Build-up: '),
      '22 to 31 December (except 25 December), 08:00 – 20:00. On 29, 30 and 31 December there will also be activities at night to programme the lighting of the show, but no sound or construction work.',
    ),
    p(vet('Dismantling: '), '1 to 3 January 2027, 08:00 – 23:59. On 4 January only the road plates will be collected.'),

    kop('h3', 'Sound checks/rehearsals (time slots)'),
    p(vet('30 December:')),
    lijst([
      ['14:00 – 16:00: 85 dB(C), at most 30 minutes at a time'],
      ['16:00 – 17:00: full load test: 95 dB(C), at most 15 minutes.'],
      ['19:00 – 20:30: 85 dB(C)'],
    ]),
    p(vet('31 December:')),
    lijst([
      ['12:00 – 18:30: 85 dB(C), keeping the noise to what is really necessary during this period.'],
    ]),

    kop('h3', 'Road closures'),
    p('From 18 December until the dismantling is finished (3 January), closed to traffic:'),
    lijst([['Honthorststraat (from no. 20 towards Museumplein)']]),
    p('From 31 December 18:00 until 02:00 on 1 January, closed to traffic:'),
    lijst([
      ['Paulus Potterstraat from the junction with Jan Luijkenstraat and Van Baerlestraat.'],
      ['Nicolaas Maesstraat from Hobbemakade (residents excepted).'],
      ['Ruysdaelstraat from Hobbemakade (residents excepted).'],
      ['Gabriël Metsustraat from the junction with Van Baerlestraat and Concertgebouwplein.'],
      ['Eerste Constantijn Huygenstraat towards Van Baerlestraat from the junction with Overtoom.'],
      ['Van Baerlestraat towards Museumplein from the junction with Roelof Hartstraat and Johan M. Coenenstraat.'],
      ['Van Baerlestraat between Paulus Potterstraat and De Lairessestraat in both directions.'],
    ]),
    p(vet('Note: on showing this residents’ letter you can, where possible, enter closed-off areas to park at your home.')),

    kop('h3', 'Invitation & live broadcast'),
    p(
      'You are of course very welcome to join us on Museumplein for this New Year’s celebration and ring in 2027 together. If you cannot make it to Museumplein, you can follow the biggest countdown in the Netherlands live on all RTL channels at 23:55.',
    ),
    p('Note: if you are sensitive to flashing lights or have epilepsy, we advise you not to come to Museumplein.'),

    kop('h3', 'Any questions?'),
    p(
      'Contact the producer Fjuze on ',
      fjuze(),
      ' or call ',
      gemeenteTel(),
      ', the general information number of the City of Amsterdam (weekdays 08:00 to 18:00). You can also email the City of Amsterdam at ',
      mail(),
      '.',
    ),

    kop('h3', 'Finally'),
    p(
      'On behalf of the City of Amsterdam, thank you in advance for your hospitality. We hope to see you on Museumplein on 31 December 2026.',
    ),
    p('Kind regards,'),
    p('Thomas Hermans, chair of the Zuid district'),
    p('More information (in Dutch): ', oudennieuw(), '.'),
  ]);
}

// ---- Uitvoeren ----
async function run() {
  const payload = await getClient();

  const gedeeld = { date: '2026-12-16T12:00:00.000Z' };
  const bestaand = await payload.find({
    collection: 'nieuws',
    where: { slug: { equals: SLUG } },
    overrideAccess: true,
    limit: 1,
  });

  let docId: number;
  if (bestaand.docs[0]) {
    docId = bestaand.docs[0].id;
    await payload.update({
      collection: 'nieuws',
      id: docId,
      overrideAccess: true,
      locale: 'nl',
      data: { ...gedeeld, title: TITEL.nl, content: inhoudNl() },
    });
    console.log(`[seed-oud-en-nieuw] bijgewerkt: nieuws #${docId} (${SLUG})`);
  } else {
    const doc = await payload.create({
      collection: 'nieuws',
      overrideAccess: true,
      locale: 'nl',
      data: { ...gedeeld, slug: SLUG, status: 'draft', alleenBuurt: false, title: TITEL.nl, content: inhoudNl() },
    });
    docId = doc.id;
    console.log(`[seed-oud-en-nieuw] aangemaakt als concept: nieuws #${docId} (${SLUG})`);
  }

  await payload.update({
    collection: 'nieuws',
    id: docId,
    overrideAccess: true,
    locale: 'en',
    data: { title: TITEL.en, content: inhoudEn() },
  });
  console.log('[seed-oud-en-nieuw] Engelse tekst gezet. Controleer en publiceer in /admin.');
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
