import type { GlobalAfterChangeHook } from 'payload';
import { ververs } from '../lib/siteVerversen';

/**
 * Site-instellingen (intro, menu, footer) staan op elke pagina, en de pagina's
 * worden bij de build statisch gegenereerd; dus de hele site opnieuw valideren.
 * Buiten een Next.js-request (seeds, scripts) ververst het script de site na afloop (src/lib/siteVerversen).
 */
export const revalidateSite: GlobalAfterChangeHook = ({ doc, req }) => {
  if (req.context?.disableRevalidate) return doc;
  ververs('/', 'layout');
  return doc;
};
