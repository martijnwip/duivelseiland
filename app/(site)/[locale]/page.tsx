import type { Metadata } from 'next';
import { metDeelinfo } from '@/lib/deelMetadata';
import { Suspense } from 'react';
import { getPayload } from 'payload';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import config from '@payload-config';
import { HeroSlideshow, type HeroSlide } from '@/components/HeroSlideshow';
import { RichTextContent } from '@/components/site/RichTextContent';
import { HomeStats } from '@/components/stats/HomeStats';
import { HomeDuivelseSchoonmaak } from '@/components/content/HomeDuivelseSchoonmaak';
import { HomeAfval, HomeAfvalSkeleton } from '@/components/afval/HomeAfval';
import { HomeGeluid } from '@/components/geluid/HomeGeluid';
import { HomeGeschiedenis } from '@/components/geschiedenis/HomeGeschiedenis';
import { HomeBuurtborrel } from '@/components/buurtborrel/HomeBuurtborrel';
import { HomeNoodplan } from '@/components/noodplan/HomeNoodplan';
import { HomeKledingBalk, HomeKledingInzamelen } from '@/components/kleding-inzamelen/HomeKledingInzamelen';
import { hasRichTextContent } from '@/lib/richtext';

const HOMEPAGE_SLIDESHOW_SLUG = 'homepage-hero';

// Statisch met revalidatie: elk uur opnieuw, zodat de "eerstvolgende zondag" van de Duivelse Schoonmaak
// (src/lib/agenda/nextOccurrence.ts) niet bevriest; die verspringt hooguit één keer per dag. Publicaties zijn
// direct zichtbaar via de afterChange-hooks (revalidateContent, revalidateHome, revalidateSite).
export const revalidate = 3600;

async function getHeroSlides(locale: string): Promise<HeroSlide[]> {
  const payload = await getPayload({ config });

  const [{ docs: heroSlideDocs }, homepageSlideshow] = await Promise.all([
    payload.find({
      collection: 'hero-slides',
      where: { status: { equals: 'published' } },
      sort: 'order',
      depth: 1,
    }),
    payload.find({
      collection: 'slideshows',
      where: { slug: { equals: HOMEPAGE_SLIDESHOW_SLUG } },
      limit: 1,
    }),
  ]);

  const heroSlides = heroSlideDocs
    .filter((slide) => typeof slide.image === 'object' && slide.image !== null)
    .map((slide) => {
      const image = slide.image as Exclude<typeof slide.image, number>;
      const imageUrl = image.sizes?.hero?.url ?? image.url ?? '';

      return {
        id: `hero-slides-${slide.id}`,
        order: slide.order,
        imageUrl,
        alt: image.alt,
        caption: image.caption ?? null,
      };
    });

  const homepageSlideshowId = homepageSlideshow.docs[0]?.id;

  const historischeFotos = homepageSlideshowId
    ? (
        await payload.find({
          collection: 'historische-fotos',
          where: {
            status: { equals: 'published' },
            rechten: { not_equals: 'toestemming' },
            slideshows: { contains: homepageSlideshowId },
          },
          sort: 'order',
          locale: locale as 'nl' | 'en',
        })
      ).docs.map((foto) => ({
        id: `historische-fotos-${foto.id}`,
        order: foto.order ?? 0,
        imageUrl: foto.imageUrl,
        alt: foto.title,
        caption: foto.description ?? null,
      }))
    : [];

  return [...heroSlides, ...historischeFotos]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(({ id, imageUrl, alt, caption }) => ({ id, imageUrl, alt, caption }));
}

/** Titel en omschrijving, ook voor een gedeelde link (deelafbeelding: opengraph-image.tsx). */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  return metDeelinfo(locale, { pad: '', title: t('metaTitle'), volledigeTitel: true, description: t('metaDescription'), deelTitel: t('deelTitel') });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });

  const payload = await getPayload({ config });
  // Onafhankelijke queries parallel, niet na elkaar.
  const [siteInstellingen, slides] = await Promise.all([
    payload.findGlobal({ slug: 'site-instellingen', locale: locale as 'nl' | 'en' }),
    getHeroSlides(locale),
  ]);
  const { intro } = siteInstellingen;

  return (
    <main>
      {/* Tijdelijk, tot 1 april 2027: verdwijnt vanzelf zonder komend inzamelmoment. */}
      <HomeKledingBalk locale={locale as 'nl' | 'en'} />
      <HeroSlideshow
        slides={slides}
        labels={{
          region: t('hero.region'),
          previous: t('hero.previous'),
          next: t('hero.next'),
          pause: t('hero.pause'),
          play: t('hero.play'),
          // Sjabloon met {number}; de client vult het slidenummer in.
          goToSlide: t.raw('hero.goToSlide'),
        }}
      />
      <div className="mx-auto grid max-w-5xl items-start gap-8 px-4 py-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h1 className="m-0 text-4xl leading-[1.1] font-bold text-text xl:text-5xl">{t('heading')}</h1>
          {hasRichTextContent(intro) ? (
            <RichTextContent data={intro} className="max-w-[640px] text-lg leading-[1.5]" />
          ) : (
            <p className="m-0 max-w-[640px] text-lg leading-[1.5] text-text">{t('underConstruction')}</p>
          )}
        </div>
        {/* Gegenereerd met `bun run kaart:locatie` (scripts/locatiekaart.ts). */}
        <img src="/kaart/duivelseiland.svg" alt={t('mapAlt')} width={1320} height={960} className="h-auto w-full rounded-md border border-border" />
      </div>
      {/* Tijdelijk, tot 1 april 2027: verdwijnt vanzelf zonder komend inzamelmoment. */}
      <HomeKledingInzamelen locale={locale as 'nl' | 'en'} />
      <HomeGeschiedenis locale={locale as 'nl' | 'en'} />
      <HomeStats locale={locale} />
      <HomeDuivelseSchoonmaak locale={locale as 'nl' | 'en'} />
      <HomeBuurtborrel locale={locale} />
      {/* Live data van de gemeente: bij een koude cache duurt dat even, de rest van de pagina wacht er niet op. */}
      <Suspense fallback={<HomeAfvalSkeleton locale={locale} />}>
        <HomeAfval locale={locale} />
      </Suspense>
      <HomeGeluid locale={locale} />
      <HomeNoodplan locale={locale} />
    </main>
  );
}
