import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import { ververs } from '../../lib/siteVerversen';

/**
 * Contentitems (Nieuws, Agenda, ...) staan op hun lijst- en detailpagina, op de homepagina (Duivelse Schoonmaak),
 * in de nieuwsbrief-voorbeelden en in de sitemap. De pagina's zijn statisch (ISR), dus bij een wijziging aan iets
 * openbaars de hele site opnieuw valideren, net als revalidateSite. Dat is goedkoop: een pagina wordt pas bij het
 * volgende bezoek opnieuw gemaakt. Concepten die nooit gepubliceerd waren, raken de site niet.
 * Buiten een Next.js-request (seeds, scripts) ververst het script de site na afloop (src/lib/siteVerversen).
 */
function revalidateAlles() {
  ververs('/', 'layout');
}

export const revalidateContentAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  if (req.context?.disableRevalidate) return doc;
  if (doc?.status === 'published' || previousDoc?.status === 'published') revalidateAlles();
  return doc;
};

export const revalidateContentAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (req.context?.disableRevalidate) return doc;
  if (doc?.status === 'published') revalidateAlles();
  return doc;
};
