import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { KledingInzamelenPage } from '@/components/kleding-inzamelen/KledingInzamelenPage';
import { metDeelinfo } from '@/lib/deelMetadata';
import { PAD } from '@/lib/kleding-inzamelen';

// De inzamelmomenten komen uit de Agenda; een publicatie ververst de pagina direct (revalidateContent),
// het uur zorgt dat voorbije momenten verdwijnen.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.kledingInzamelen' });
  return metDeelinfo(locale, { pad: PAD, title: t('heading'), description: t('metaDescription') });
}

export default async function KledingInzamelenRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <KledingInzamelenPage locale={locale === 'en' ? 'en' : 'nl'} />;
}
