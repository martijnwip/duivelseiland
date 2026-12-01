import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { localizedHref } from '@/i18n/localizedHref';
import { PAD, RADIO } from '@/lib/noodplan/constants';

const ARROW = (
  <svg width="16" height="16" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M2 7.5h10M8 3.5l4 4-4 4" />
  </svg>
);
const buttonCls =
  'inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2 font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Homepagina-sectie na Geluid: korte oproep met links naar /noodplan, de koelkastkaart en de portiekflyer. */
export async function HomeNoodplan({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'home.noodplan' });

  return (
    <section aria-labelledby="home-noodplan-title" className="mx-auto max-w-5xl px-4 pt-4 pb-12 xl:pb-16">
      <div aria-hidden>
        <div className="border-t-2 border-text" />
        <div className="mt-[3px] border-t border-text" />
      </div>
      <div className="mt-8 flex flex-col gap-3 xl:grid xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-end xl:gap-12">
        <div className="flex flex-col gap-3">
          <div className="text-[13px] font-semibold tracking-[0.08em] text-muted uppercase">{t('eyebrow')}</div>
          <h2 id="home-noodplan-title" className="m-0 text-[28px] leading-[1.15] font-semibold text-text xl:text-[38px] xl:leading-[1.1]">
            {t('title')}
          </h2>
          <p className="m-0 max-w-[560px] text-lg leading-[1.4] text-text">{t('text')}</p>
        </div>
        <div className="flex items-baseline gap-4 border-t border-border pt-3 xl:flex-col xl:items-start xl:gap-1.5 xl:pt-4">
          <span className="font-heading text-4xl leading-none font-semibold whitespace-nowrap text-primary xl:text-[48px]">{RADIO.fm}</span>
          <span className="max-w-[280px] text-[15px] leading-[1.4] text-muted xl:text-base">{t('radio', { naam: RADIO.naam })}</span>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href={localizedHref(locale, PAD)} className={`${buttonCls} bg-primary text-on-primary hover:bg-primary-hover`}>
          {t('cta')}
          {ARROW}
        </Link>
        <Link href={localizedHref(locale, `${PAD}/kaart`)} className="font-medium text-primary underline underline-offset-3 hover:text-text">
          {t('kaart')}
        </Link>
        <Link href={localizedHref(locale, `${PAD}/portiek`)} className="font-medium text-primary underline underline-offset-3 hover:text-text">
          {t('portiek')}
        </Link>
      </div>
    </section>
  );
}
