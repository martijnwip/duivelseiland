import buurtadressen from './buurtadressen.json';

/**
 * Woonadressen in de buurt (gemeente Amsterdam, buurt KD09 Duivelseiland): per straat de huisnummers.
 * Bron: api.data.amsterdam.nl/v1/afvalwijzer/afvalwijzer/?gbdBuurtCode=KD09&gebruiksdoelWoonfunctie=true,
 * opgehaald december 2026 (893 adressen). Komt er een woning bij, vul dan het nummer hier aan.
 */
const ADRESSEN: Record<string, number[]> = buurtadressen;

export const BUURT_STRATEN = Object.keys(ADRESSEN);

/** "12", "12-H", "12 2hg" of "12A" wordt 12; geen getal vooraan geeft null. */
export function huisnummerVan(invoer: string): number | null {
  const m = /^\s*(\d{1,4})(?!\d)/.exec(invoer);
  return m ? Number(m[1]) : null;
}

/** Ligt dit adres in de buurt? Alleen dan kan iemand zich aanmelden voor de WhatsApp-groepen. */
export function isBuurtAdres(straat: string, huisnummer: string): boolean {
  const nr = huisnummerVan(huisnummer);
  return nr !== null && (ADRESSEN[straat]?.includes(nr) ?? false);
}
