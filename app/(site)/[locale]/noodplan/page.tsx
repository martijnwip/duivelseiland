import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { NoodplanPage } from '@/components/noodplan/NoodplanPage';
import { metDeelinfo } from '@/lib/deelMetadata';
import { PAD } from '@/lib/noodplan/constants';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.noodplan' });
  return metDeelinfo(locale, { pad: PAD, title: t('heading'), description: t('metaDescription') });
}

export default async function NoodplanRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NoodplanPage locale={locale === 'en' ? 'en' : 'nl'} />;
}
