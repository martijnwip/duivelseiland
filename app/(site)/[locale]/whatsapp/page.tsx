import type { Metadata } from 'next';
import { metDeelinfo } from '@/lib/deelMetadata';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section, SectionHead, boxCls } from '@/components/site/Section';
import { BuurtpasSlot } from '@/components/buurtpas/BuurtpasSlot';
import { WhatsappForm } from '@/components/whatsapp/WhatsappForm';
import { heeftBuurtpas } from '@/lib/buurtpas/toegang';
import { BUURT_STRATEN } from '@/lib/whatsapp-groepen/adres';
import { WHATSAPP_GROEPEN } from '@/lib/whatsapp-groepen/constants';
import { localizedHref } from '@/i18n/localizedHref';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.whatsapp' });
  return metDeelinfo(locale, { pad: '/whatsapp', title: t('heading'), description: t('metaDescription') });
}

export default async function WhatsappRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'pages.whatsapp' });
  const tb = await getTranslations({ locale, namespace: 'buurtpas' });
  // Alleen buren met een buurtpas kunnen zich aanmelden (leest cookies, dus per request gerenderd).
  const buurtpas = await heeftBuurtpas();
  const f = (key: string) => t(`form.${key}`);

  return (
    <main className="pt-8 xl:pt-12">
      <Section id="whatsapp-aanmelden">
        <SectionHead kop="h1" id="whatsapp-aanmelden" eyebrow={t('eyebrow')} title={t('heading')} intro={t('intro')} />

        <div className="mt-8 flex max-w-2xl flex-col gap-8">
          <section aria-labelledby="whatsapp-afspraken" className="flex flex-col gap-3 text-text">
            <h2 id="whatsapp-afspraken" className="m-0 font-heading text-xl font-semibold text-text">
              {t('afspraken.heading')}
            </h2>
            <p>{t('afspraken.intro')}</p>
            <ul className="list-disc space-y-1 pl-5">
              {(t.raw('afspraken.regels') as string[]).map((regel) => (
                <li key={regel}>{regel}</li>
              ))}
            </ul>
            <p>{t('afspraken.hulp')}</p>
          </section>

          {buurtpas ? (
            <div className={boxCls}>
              <WhatsappForm
                locale={locale}
                straten={BUURT_STRATEN}
                groepen={WHATSAPP_GROEPEN.map((g) => ({ value: g.value, naam: t(`groepen.${g.value}.naam`), uitleg: t(`groepen.${g.value}.uitleg`) }))}
                strings={{
                  naam: f('naam'),
                  straat: f('straat'),
                  straatKies: f('straatKies'),
                  huisnummer: f('huisnummer'),
                  adresHint: f('adresHint'),
                  telefoon: f('telefoon'),
                  telefoonHint: f('telefoonHint'),
                  groepen: f('groepen'),
                  groepenHint: f('groepenHint'),
                  akkoord: f('akkoord'),
                  submit: f('submit'),
                  submitting: f('submitting'),
                  success: f('success'),
                  error: {
                    velden: f('error.velden'),
                    groep: f('error.groep'),
                    telefoon: f('error.telefoon'),
                    adres: f('error.adres'),
                    akkoord: f('error.akkoord'),
                    buurtpas: f('error.buurtpas'),
                    server: f('error.server'),
                  },
                }}
              />
            </div>
          ) : (
            <BuurtpasSlot locale={locale as 'nl' | 'en'} terug={localizedHref(locale, '/whatsapp')} titel={tb('slot.whatsappAanmelden')} />
          )}
        </div>
      </Section>
    </main>
  );
}
