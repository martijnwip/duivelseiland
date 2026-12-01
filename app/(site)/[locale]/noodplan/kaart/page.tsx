import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { KaartPage } from '@/components/noodplan/kaart/KaartPage';
import { metDeelinfo } from '@/lib/deelMetadata';
import { PAD } from '@/lib/noodplan/constants';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.noodplanKaart' });
  return metDeelinfo(locale, { pad: `${PAD}/kaart`, title: t('heading'), description: t('metaDescription') });
}

export default async function NoodplanKaartRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <KaartPage locale={locale} />;
}
