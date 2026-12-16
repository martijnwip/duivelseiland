import { ververs } from '../../lib/siteVerversen';
import { routing } from '../../i18n/routing';

/**
 * revalidatePath werkt alleen in een Next.js-request (/admin, /api). Vanuit een script (bv.
 * scripts/seed-hero-slides.ts) ververst het script de site na afloop (src/lib/siteVerversen).
 */
export function revalidateHome() {
  for (const locale of routing.locales) {
    ververs(locale === routing.defaultLocale ? '/' : `/${locale}`);
  }
}
