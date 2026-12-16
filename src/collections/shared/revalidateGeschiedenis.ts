import { ververs } from '../../lib/siteVerversen';
import { routing } from '../../i18n/routing';

/**
 * Het geschiedenisverhaal (global) en de historische foto's die erin staan
 * verschijnen op /geschiedenis. Buiten een Next.js-request (seeds, scripts)
 * ververst het script de site na afloop (src/lib/siteVerversen).
 */
export function revalidateGeschiedenis({ req }: { req?: { context?: Record<string, unknown> } } = {}) {
  if (req?.context?.disableRevalidate) return;
  for (const locale of routing.locales) {
    ververs(locale === routing.defaultLocale ? '/geschiedenis' : `/${locale}/geschiedenis`);
  }
}
