import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { PortiekFlyer } from '@/components/noodplan/portiek/PortiekFlyer';
import { metDeelinfo } from '@/lib/deelMetadata';
import { PAD } from '@/lib/noodplan/constants';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.noodplanPortiek' });
  return metDeelinfo(locale, { pad: `${PAD}/portiek`, title: t('heading'), description: t('metaDescription') });
}

export default async function NoodplanPortiekRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PortiekFlyer locale={locale} />;
}
