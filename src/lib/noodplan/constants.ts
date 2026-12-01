/**
 * Gegevens voor het noodplan van de buurt (/noodplan, de koelkastkaart en de portiekflyer).
 * Gecontroleerd op 1 december 2026 tegen denkvooruit.nl (radiozenders per regio) en het
 * nieuws over de noodpakketten van de gemeente Amsterdam. Controleer jaarlijks en pas daarna
 * GECONTROLEERD aan.
 */
export const GECONTROLEERD = '2026-12-01';

export const PAD = '/noodplan';

/** Regionale rampenzender voor Amsterdam (Denk vooruit, "Zo word je gewaarschuwd: radio"). */
export const RADIO = { naam: 'NH Radio', fm: '88.9\u00a0FM' } as const;

export const TELEFOON = {
  nood: { label: '112', href: 'tel:112' },
  politie: { label: '0900-8844', href: 'tel:09008844' },
} as const;

export const LINKS = {
  denkVooruit: 'https://www.denkvooruit.nl',
  denkVooruitEn: 'https://english.denkvooruit.nl',
  ready2help: 'https://ready2help.rodekruis.nl',
  buurtcheck: 'https://www.denhaag.nl/denkvooruit',
} as const;
