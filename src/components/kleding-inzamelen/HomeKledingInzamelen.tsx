import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { localizedHref } from '@/i18n/localizedHref';
import { PAD, datumTekst, isAfgelopen, komendeMomenten, korteDatum, tijdTekst } from '@/lib/kleding-inzamelen';
import { Icon } from './icons';

/**
 * Smalle balk boven de slideshow, meteen zichtbaar zonder scrollen: de vraag, het eerstvolgende
 * inzamelmoment en een link naar /kleding-inzamelen. Zelfde voorwaarden als het blok hieronder.
 */
export async function HomeKledingBalk({ locale }: { locale: 'nl' | 'en' }) {
  if (isAfgelopen()) return null;
  const [volgende] = await komendeMomenten(locale, 1);
  if (!volgende) return null;
  const t = await getTranslations({ locale, namespace: 'home.kledingInzamelen' });

  return (
    <Link
      href={localizedHref(locale, PAD)}
      className="group block bg-primary text-on-primary no-underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-on-primary"
    >
      <span className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
        <Icon name="jas" className="size-6 flex-none" />
        <span className="font-semibold">{t('balk')}</span>
        <span className="opacity-90">
          · {korteDatum(volgende.date, locale)}, {tijdTekst(volgende, locale)}
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 font-medium underline-offset-3 group-hover:underline">
          {t('cta')}
          <svg width="14" height="14" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M2 7.5h10M8 3.5l4 4-4 4" />
          </svg>
        </span>
      </span>
    </Link>
  );
}

/**
 * Tijdelijk homepageblok zolang de winteropvang open is (tot 1 april 2027): het eerstvolgende
 * inzamelmoment en een knop naar /kleding-inzamelen. Zonder komend moment verdwijnt het blok.
 */
export async function HomeKledingInzamelen({ locale }: { locale: 'nl' | 'en' }) {
  if (isAfgelopen()) return null;
  const [volgende] = await komendeMomenten(locale, 1);
  if (!volgende) return null;
  const t = await getTranslations({ locale, namespace: 'home.kledingInzamelen' });

  return (
    <section aria-labelledby="home-kleding-title" className="mx-auto max-w-5xl px-4 pt-4 pb-12 xl:pb-16">
      <div className="flex flex-col gap-5 rounded-xl border-2 border-text bg-card p-5 md:flex-row md:items-center md:gap-8 xl:p-8">
        <div className="flex flex-1 flex-col gap-2">
          <div className="text-[13px] font-semibold tracking-[0.08em] text-muted uppercase">{t('eyebrow')}</div>
          <h2 id="home-kleding-title" className="m-0 text-[26px] leading-[1.15] font-semibold text-text xl:text-[32px]">
            {t('title')}
          </h2>
          <p className="m-0 max-w-[560px] text-lg leading-[1.4] text-text">{t('text')}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-start">
          <div className="flex items-center gap-3">
            <Icon name="jas" className="size-10 flex-none text-primary" />
            <div className="flex flex-col">
              <span className="text-sm text-muted">{t('volgende')}</span>
              <span className="font-semibold text-text first-letter:uppercase">
                {datumTekst(volgende.date, locale)}, {tijdTekst(volgende, locale)}
              </span>
            </div>
          </div>
          <Link
            href={localizedHref(locale, PAD)}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg bg-primary px-5 py-2 font-medium text-on-primary no-underline transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t('cta')}
            <svg width="16" height="16" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M2 7.5h10M8 3.5l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
