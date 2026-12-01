import type { ReactNode } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { localizedHref } from '@/i18n/localizedHref';
import { Section, SectionHead, boxCls } from '@/components/site/Section';
import { External, linkCls } from '@/components/site/External';
import { DeelLink } from '@/components/vaklui/DeelLink';
import { GECONTROLEERD, LINKS, PAD, RADIO, TELEFOON } from '@/lib/noodplan/constants';

const STAPPEN = ['pakket', 'plan', 'buren'] as const;
const STROOM = ['radio', 'nlalert', 'geen112', 'binnen'] as const;
const BUREN = ['ouder', 'trap', 'stroom', 'medicijn', 'taal', 'kinderen'] as const;
const SAMEN = ['avond', 'contact', 'ready2help'] as const;

const ARROW = (
  <svg width="16" height="16" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M2 7.5h10M8 3.5l4 4-4 4" />
  </svg>
);
const buttonCls =
  'inline-flex min-h-11 items-center gap-2 self-start rounded-lg px-5 py-2 font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const primairCls = `${buttonCls} bg-primary text-on-primary hover:bg-primary-hover`;
const secundairCls = `${buttonCls} border border-input-border bg-card text-text hover:bg-background`;

const RIJKSOVERHEID_112 = {
  nl: 'https://www.rijksoverheid.nl/onderwerpen/alarmnummer-112/vraag-en-antwoord/wat-kan-ik-doen-als-ik-112-niet-kan-bereiken',
  en: 'https://www.government.nl/faq/emergency-number-112/what-can-i-do-if-i-can-t-reach-112',
} as const;

function Genummerd({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className={boxCls}>
      <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-on-primary">
        {n}
      </span>
      <h3 className="m-0 text-lg leading-[1.3] font-semibold text-text">{title}</h3>
      <p className="m-0 leading-[1.5] text-muted">{children}</p>
    </li>
  );
}

export async function NoodplanPage({ locale }: { locale: 'nl' | 'en' }) {
  const t = await getTranslations({ locale, namespace: 'pages.noodplan' });
  const note = (await getTranslations({ locale, namespace: 'pages.geluid' }))('ui.external');
  const gecontroleerd = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${GECONTROLEERD}T12:00:00Z`));
  const denkVooruit = locale === 'en' ? LINKS.denkVooruitEn : LINKS.denkVooruit;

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
          </div>
          <div className="flex items-baseline gap-4 border-t border-border pt-3 xl:flex-col xl:items-start xl:gap-1.5 xl:pt-4">
            <span className="font-heading text-4xl leading-none font-semibold text-primary xl:text-[48px]">72</span>
            <span className="max-w-[280px] text-[15px] leading-[1.4] text-muted xl:text-base">{t('factText')}</span>
          </div>
        </div>
      </header>

      <Section id="noodplan-thuis">
        <SectionHead id="noodplan-thuis" eyebrow={t('thuis.eyebrow')} title={t('thuis.title')} intro={t('thuis.intro')} />
        <ol className="mt-8 grid list-none gap-4 p-0 md:grid-cols-3">
          {STAPPEN.map((key, i) => (
            <Genummerd key={key} n={i + 1} title={t(`thuis.stappen.${key}.title`)}>
              {t(`thuis.stappen.${key}.text`)}
            </Genummerd>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-4">
          <External href={denkVooruit} note={note} className={secundairCls}>
            {t('thuis.link')}
            {ARROW}
          </External>
          <p className="m-0 max-w-[620px] leading-[1.5] text-muted">{t('thuis.voedselbank')}</p>
        </div>
      </Section>

      <Section id="noodplan-stroom">
        <SectionHead id="noodplan-stroom" eyebrow={t('stroom.eyebrow')} title={t('stroom.title')} />
        <ul className="mt-8 grid list-none gap-4 p-0 md:grid-cols-2">
          {STROOM.map((key) => (
            <li key={key} className={`${boxCls} ${key === 'radio' ? 'border-2 border-primary' : ''}`}>
              <h3 className="m-0 text-lg leading-[1.3] font-semibold text-text">{t(`stroom.items.${key}.title`)}</h3>
              <p className="m-0 leading-[1.5] text-text">{t(`stroom.items.${key}.text`, { radio: RADIO.naam, fm: RADIO.fm })}</p>
              {key === 'radio' ? <span className="font-heading text-3xl font-semibold text-primary">{RADIO.fm}</span> : null}
              {key === 'geen112' ? (
                <External href={RIJKSOVERHEID_112[locale]} note={note}>
                  {t('stroom.items.geen112.link')}
                </External>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mt-6 mb-0 leading-[1.5] text-muted">
          {t.rich('stroom.politie', {
            telefoon: TELEFOON.politie.label,
            tel: (chunks) => (
              <a href={TELEFOON.politie.href} className={`${linkCls} whitespace-nowrap`}>
                {chunks}
              </a>
            ),
          })}
        </p>
      </Section>

      <Section id="noodplan-buren">
        <SectionHead id="noodplan-buren" eyebrow={t('buren.eyebrow')} title={t('buren.title')} intro={t('buren.intro')} />
        <ul className="mt-8 mb-0 grid list-none gap-x-8 p-0 md:grid-cols-2">
          {BUREN.map((key) => (
            <li key={key} className="flex gap-3 border-b border-border py-3 text-lg leading-[1.45] text-text">
              <span aria-hidden className="mt-2 size-2.5 flex-none rounded-full bg-primary" />
              {t(`buren.items.${key}`)}
            </li>
          ))}
        </ul>
        <p className="mt-6 mb-0 max-w-[620px] text-lg leading-[1.5] text-text">{t('buren.tip')}</p>
        <p className="mt-3 mb-0 max-w-[620px] text-[15px] leading-[1.45] text-muted">{t('buren.privacy')}</p>
      </Section>

      <Section id="noodplan-printen">
        <SectionHead id="noodplan-printen" eyebrow={t('printen.eyebrow')} title={t('printen.title')} />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {(['kaart', 'portiek'] as const).map((key) => (
            <div key={key} className={boxCls}>
              <h3 className="m-0 text-lg leading-[1.3] font-semibold text-text">{t(`printen.${key}.title`)}</h3>
              <p className="m-0 leading-[1.5] text-muted">{t(`printen.${key}.text`)}</p>
              <Link href={localizedHref(locale, `${PAD}/${key}`)} className={primairCls}>
                {t(`printen.${key}.knop`)}
                {ARROW}
              </Link>
            </div>
          ))}
        </div>
      </Section>

      <Section id="noodplan-samen">
        <SectionHead id="noodplan-samen" eyebrow={t('samen.eyebrow')} title={t('samen.title')} />
        <ul className="mt-8 grid list-none gap-4 p-0 md:grid-cols-3">
          {SAMEN.map((key) => (
            <li key={key} className={boxCls}>
              <h3 className="m-0 text-lg leading-[1.3] font-semibold text-text">{t(`samen.items.${key}.title`)}</h3>
              <p className="m-0 leading-[1.5] text-muted">{t(`samen.items.${key}.text`)}</p>
              {key === 'avond' ? (
                <External href={LINKS.buurtcheck} note={note}>
                  {t('samen.buurtcheck')}
                </External>
              ) : null}
              {key === 'ready2help' ? (
                <External href={LINKS.ready2help} note={note}>
                  {t('samen.ready2helpKnop')}
                </External>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-3">
          <p className="m-0 max-w-[620px] text-lg leading-[1.5] text-text">{t('samen.oproep')}</p>
          <Link href={localizedHref(locale, '/contact')} className={secundairCls}>
            {t('samen.knop')}
            {ARROW}
          </Link>
        </div>
        <p className="mt-10 mb-0 text-sm leading-[1.45] text-muted">
          {t('gecontroleerd', { datum: gecontroleerd })}
        </p>
      </Section>
    </main>
  );
}
