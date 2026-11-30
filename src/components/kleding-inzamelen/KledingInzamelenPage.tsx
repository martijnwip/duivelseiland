import type { ReactNode } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { localizedHref } from '@/i18n/localizedHref';
import { Section, SectionHead, boxCls } from '@/components/site/Section';
import { AgendaDateTile } from '@/components/content/AgendaDateTile';
import { DeelLink } from '@/components/vaklui/DeelLink';
import { PAD, datumTekst, isAfgelopen, komendeMomenten, tijdTekst } from '@/lib/kleding-inzamelen';
import { Icon, type InzamelIconName } from './icons';
import { KerkKaart } from './KerkKaart';

const NODIG = [
  { key: 'jassen', icon: 'jas' },
  { key: 'schoenen', icon: 'schoen' },
  { key: 'handschoenen', icon: 'handschoen' },
  { key: 'mutsen', icon: 'muts' },
  { key: 'sokken', icon: 'sok' },
  { key: 'ondergoed', icon: 'ondergoed' },
] as const satisfies readonly { key: string; icon: InzamelIconName }[];

const HULP = [
  { key: 'ophalen', icon: 'ophalen' },
  { key: 'bedrijf', icon: 'winkel' },
] as const satisfies readonly { key: string; icon: InzamelIconName }[];

const DANK = ['buurtoverleg', 'kerk', 'opvang'] as const;

const ARROW = (
  <svg width="16" height="16" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M2 7.5h10M8 3.5l4 4-4 4" />
  </svg>
);
const buttonCls =
  'inline-flex min-h-11 items-center gap-2 self-start rounded-lg px-5 py-2 font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export async function KledingInzamelenPage({ locale }: { locale: 'nl' | 'en' }) {
  const t = await getTranslations({ locale, namespace: 'pages.kledingInzamelen' });
  const afgelopen = isAfgelopen();
  const momenten = afgelopen ? [] : await komendeMomenten(locale);
  const b = (chunks: ReactNode) => <strong className="font-semibold">{chunks}</strong>;

  return (
    <main>
      <header className="mx-auto max-w-5xl px-4 pt-10 pb-12 xl:pt-14 xl:pb-16">
        <div className="flex flex-col gap-3 xl:grid xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-end xl:gap-12">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[13px] font-semibold tracking-[0.08em] text-muted uppercase">{t('eyebrow')}</div>
              <DeelLink pad={localizedHref(locale, PAD)} titel={t('heading')} label={t('delen')} gekopieerd={t('gekopieerd')} />
            </div>
            <h1 className="m-0 text-4xl leading-[1.1] font-bold text-text xl:text-5xl">{t('heading')}</h1>
            <p className="m-0 max-w-[620px] text-lg leading-[1.5] text-text">{t('lead')}</p>
            <p className="m-0 max-w-[620px] text-lg leading-[1.5] text-text">
              {t.rich('opvang', {
                link: (chunks) => (
                  <Link href={localizedHref(locale, '/nieuws/winteropvang-pieter-de-hoochstraat')} className="text-primary underline underline-offset-3 hover:text-text">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
          <div className="flex items-baseline gap-4 border-t border-border pt-3 xl:flex-col xl:items-start xl:gap-1.5 xl:pt-4">
            <span className="font-heading text-4xl leading-none font-semibold text-primary xl:text-[48px]">100</span>
            <span className="max-w-[280px] text-[15px] leading-[1.4] text-muted xl:text-base">{t('factText')}</span>
          </div>
        </div>
      </header>

      <Section id="kleding-wanneer">
        <SectionHead id="kleding-wanneer" eyebrow={t('wanneer.eyebrow')} title={t('wanneer.title')} />
        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <div className={boxCls}>
            {afgelopen ? (
              <p className="m-0 text-lg leading-[1.5] text-text">{t('wanneer.afgelopen')}</p>
            ) : momenten.length === 0 ? (
              <p className="m-0 text-lg leading-[1.5] text-text">{t('wanneer.geenMomenten')}</p>
            ) : (
              <ul className="m-0 flex list-none flex-col p-0">
                {momenten.map((m) => (
                  <li key={m.slug} className="flex items-center gap-4 border-b border-border py-3 first:pt-0 last:border-b-0 last:pb-0">
                    <AgendaDateTile date={m.date} locale={locale} />
                    <div className="flex flex-col">
                      <Link href={localizedHref(locale, `/agenda/${m.slug}`)} className="text-lg font-semibold text-text first-letter:uppercase hover:text-primary">
                        {datumTekst(m.date, locale)}
                      </Link>
                      <span className="text-muted">{tijdTekst(m, locale)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {!afgelopen ? <p className="m-0 text-[15px] leading-[1.4] text-muted">{t('wanneer.wekelijks')}</p> : null}
          </div>

          <figure className={`${boxCls} m-0`}>
            <KerkKaart label={t('waar.kaartLabel')} naam={t('waar.kaartNaam')} />
            <figcaption className="flex flex-col gap-1">
              <span className="font-semibold text-text">{t('waar.naam')}</span>
              <span className="text-text">{t('waar.adres')}</span>
              <span className="text-sm leading-[1.4] text-muted">{t('waar.ophalen')}</span>
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section id="kleding-nodig">
        <SectionHead id="kleding-nodig" eyebrow={t('nodig.eyebrow')} title={t('nodig.title')} intro={t('nodig.intro')} />
        <ul className="mt-8 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
          {NODIG.map(({ key, icon }) => (
            <li key={key} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 xl:p-4">
              <span className="flex size-14 flex-none items-center justify-center rounded-full border border-border bg-background text-primary">
                <Icon name={icon} className="size-9" />
              </span>
              <span className="font-semibold text-text">{t(`nodig.items.${key}`)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-dashed border-primary p-3 xl:p-4">
          <Icon name="zeep" className="size-9 flex-none text-primary" />
          <p className="m-0 leading-[1.5] text-text">{t.rich('nodig.ookWelkom', { b })}</p>
        </div>
        <p className="mt-6 mb-0 max-w-[620px] text-lg leading-[1.5] text-text">{t.rich('nodig.voorwaarden', { b })}</p>
      </Section>

      <Section id="kleding-hulp">
        <SectionHead id="kleding-hulp" eyebrow={t('hulp.eyebrow')} title={t('hulp.title')} />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {HULP.map(({ key, icon }) => (
            <div key={key} className={boxCls}>
              <div className="flex items-start gap-4">
                <Icon name={icon} className="size-10 flex-none text-primary" />
                <div>
                  <h3 className="m-0 text-lg leading-[1.3] font-semibold text-text">{t(`hulp.${key}.title`)}</h3>
                  <p className="mt-1 mb-0 leading-[1.5] text-muted">{t(`hulp.${key}.text`)}</p>
                </div>
              </div>
              <Link href={localizedHref(locale, '/contact')} className={`${buttonCls} border border-input-border bg-card text-text hover:bg-background`}>
                {t(`hulp.${key}.knop`)}
                {ARROW}
              </Link>
            </div>
          ))}
        </div>
      </Section>

      <Section id="kleding-dank">
        <SectionHead id="kleding-dank" eyebrow={t('dank.eyebrow')} title={t('dank.title')} />
        <ul className="mt-8 mb-0 flex list-none flex-col p-0">
          {DANK.map((key) => (
            <li key={key} className="flex gap-3 border-b border-border py-3 first:pt-0 last:border-b-0">
              <Icon name="hart" className="mt-0.5 size-5 flex-none text-primary" />
              <p className="m-0 leading-[1.5] text-text">{t.rich(`dank.items.${key}`, { b })}</p>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
