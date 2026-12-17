import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { T } from '@/components/stats/cards/card';
import { localizedHref } from '@/i18n/localizedHref';
import { PrintButton } from '@/components/afval/instructie/PrintButton';
import { PAD, RADIO, TELEFOON } from '@/lib/noodplan/constants';

type Flyer = {
  titel: string;
  intro: string;
  kolommen: Record<'huisnr' | 'naam' | 'heb' | 'bezoek', string>;
  voorbeelden: string;
  contact: string;
  radio: string;
  nood: string;
  meer: string;
};

const RIJEN = 12;

/**
 * Flyer (A4) voor in de hal van een portiek, altijd in het Nederlands en het Engels.
 * Buren vullen hem met de pen in: er gaat niets online.
 */
export async function PortiekFlyer({ locale }: { locale: string }) {
  const t = (await getTranslations({ locale, namespace: 'pages.noodplanPortiek' })) as unknown as T;
  const [nl, en] = await Promise.all(
    (['nl', 'en'] as const).map(async (l) => ((await getTranslations({ locale: l, namespace: 'pages.noodplanPortiek' })) as unknown as T).raw('flyer') as Flyer),
  );
  const site = (process.env.NEXT_PUBLIC_SERVER_URL ?? 'https://duivelseiland.amsterdam').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const beide = (k: keyof Omit<Flyer, 'kolommen'>) => `${nl[k]} / ${en[k]}`;

  return (
    <main className="mx-auto w-full max-w-[900px] px-4 pt-6 pb-16 sm:px-6 xl:pt-10 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-col gap-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={localizedHref(locale, PAD)}
            className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span aria-hidden>←</span> {t('back')}
          </Link>
          <PrintButton label={t('print')} wat="noodplan-portiekflyer" />
        </div>
        <h1 className="m-0 text-[38px] leading-[1.05] font-bold text-text xl:text-[56px]">{t('heading')}</h1>
        <p className="m-0 max-w-[680px] text-[17px] leading-[1.5] text-text">{t('intro')}</p>
        <p className="m-0 max-w-[680px] text-[15px] leading-[1.45] text-muted">{t('tip')}</p>
      </div>

      <article className="deelkaart-licht flex flex-col gap-4 rounded-lg border-2 border-text bg-background p-6 text-[15px] leading-[1.4] shadow-sm xl:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div className="flex items-center justify-between gap-4 border-b-2 border-primary pb-3">
          <div className="flex flex-col">
            <h2 lang="nl" className="m-0 font-serif text-[34px] leading-[1.05] font-bold text-primary">
              {nl.titel}
            </h2>
            <span lang="en" className="font-serif text-[22px] leading-[1.2] font-bold text-text">
              {en.titel}
            </span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/duivelseiland-embleem.svg" alt="" className="h-16 w-auto" />
        </div>

        <div className="grid gap-1">
          <p lang="nl" className="m-0">
            {nl.intro}
          </p>
          <p lang="en" className="m-0 text-muted">
            {en.intro}
          </p>
        </div>
        <p className="m-0 text-[13px] text-muted">
          <span lang="nl">{nl.voorbeelden}</span> <span lang="en">{en.voorbeelden}</span>
        </p>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-text">
              {(['huisnr', 'naam', 'heb', 'bezoek'] as const).map((k) => (
                <th key={k} scope="col" className={`py-1.5 pr-2 align-bottom text-[13px] leading-tight font-semibold ${k === 'heb' ? 'w-[45%]' : k === 'bezoek' ? 'w-[15%] text-center' : k === 'huisnr' ? 'w-[10%]' : ''}`}>
                  <span lang="nl" className="block">
                    {nl.kolommen[k]}
                  </span>
                  <span lang="en" className="block font-normal text-muted">
                    {en.kolommen[k]}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: RIJEN }, (_, i) => (
              <tr key={i} className="h-10 border-b border-input-border">
                <td />
                <td />
                <td />
                <td className="text-center">
                  <span aria-hidden className="inline-block size-5 border-2 border-text align-middle" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex flex-col gap-1 border-t-2 border-primary pt-3">
          <span className="text-[13px] font-semibold">{beide('contact')}</span>
          <span aria-hidden className="block h-8 border-b border-dotted border-input-border" />
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[15px]">
          <span>
            {beide('radio')}: <strong className="font-heading text-[18px]">{`${RADIO.naam} ${RADIO.fm}`}</strong>
          </span>
          <span>
            {beide('nood')}: <strong className="font-heading text-[18px]">{TELEFOON.nood.label}</strong>
          </span>
          <span className="text-muted">
            {beide('meer')}: {site}
            {PAD}
          </span>
        </div>
      </article>
    </main>
  );
}
