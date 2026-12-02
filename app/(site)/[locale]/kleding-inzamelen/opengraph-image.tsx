import { readFile } from 'fs/promises';
import { join } from 'path';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import sharp from 'sharp';
import { Fragment, isValidElement, type ReactNode } from 'react';
import { ICONS, type InzamelIconName } from '@/components/kleding-inzamelen/icons';
import { isAfgelopen, komendeMomenten, korteDatum, tijdTekst } from '@/lib/kleding-inzamelen';

/**
 * Deelafbeelding (WhatsApp, sociale media): links een groen vlak met de kleding die nodig is,
 * rechts de vraag, de eerstvolgende inzameltijden (uit de Agenda) en waar je het brengt.
 */
export const size = { width: 1200, height: 630 };
export const contentType = 'image/jpeg';
export const alt = 'Warme kleding gezocht / Warm clothes needed';
// De tijden komen uit de Agenda: elk uur opnieuw, zodat voorbije momenten verdwijnen.
export const revalidate = 3600;

const C = { bg: '#f3eee4', text: '#202020', muted: '#5f5f5f', primary: '#00893c', cream: '#f3eee4', border: '#c9c2b4' };

const KLEDING: InzamelIconName[] = ['jas', 'muts', 'handschoen', 'schoen', 'sok', 'ondergoed'];

/** Satori kent geen fragmenten in een <svg>: haal de paden uit het fragment. */
function paden(node: ReactNode): ReactNode {
  return isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment ? node.props.children : node;
}

function Icoon({ name, size: s }: { name: InzamelIconName; size: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" fill="none" stroke={C.cream} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      {paden(ICONS[name])}
    </svg>
  );
}

// Next 15 geeft params als object, Next 16 als Promise; await werkt voor allebei.
export default async function Image({ params }: { params: { locale: string } | Promise<{ locale: string }> }) {
  const { locale: ruw } = await params;
  const locale = ruw === 'en' ? 'en' : 'nl';
  const t = await getTranslations({ locale, namespace: 'pages.kledingInzamelen.og' });
  const momenten = isAfgelopen() ? [] : await komendeMomenten(locale, 2);

  const badge = await readFile(join(process.cwd(), 'public/logo/mail-badge.png'));
  const badgeSrc = `data:image/png;base64,${badge.toString('base64')}`;
  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  const siteHost = serverUrl && URL.canParse(serverUrl) ? new URL(serverUrl).host : 'duivelseiland.amsterdam';

  const png = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: C.bg, color: C.text }}>
        {/* Links: de kleding die nodig is, als lijntekeningen op groen */}
        <div style={{ width: 430, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: C.primary, gap: 28 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', width: 330, gap: 30, justifyContent: 'center' }}>
            {KLEDING.map((name) => (
              <div key={name} style={{ display: 'flex', width: 90, height: 90, alignItems: 'center', justifyContent: 'center' }}>
                <Icoon name={name} size={90} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: C.cream, letterSpacing: 3, textTransform: 'uppercase', marginTop: 12 }}>{t('schoon')}</div>
        </div>

        {/* Rechts: vraag, tijden en plek */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '44px 56px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={badgeSrc} width={52} height={52} alt="" />
            <div style={{ display: 'flex', fontSize: 24, letterSpacing: 4, color: C.primary, textTransform: 'uppercase' }}>{`Duivelseiland · ${t('label')}`}</div>
          </div>

          <div style={{ display: 'flex', fontSize: 60, lineHeight: 1.05, marginTop: 28, letterSpacing: -1.5 }}>{t('titel')}</div>
          <div style={{ display: 'flex', fontSize: 30, lineHeight: 1.3, marginTop: 12, color: C.muted }}>{t('voor')}</div>

          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 26, borderTop: `2px solid ${C.text}`, paddingTop: 18, gap: 10 }}>
            {momenten.length > 0 ? (
              momenten.map((m) => (
                <div key={m.slug} style={{ display: 'flex', alignItems: 'baseline', gap: 18, fontSize: 36 }}>
                  <div style={{ display: 'flex', width: 190, fontWeight: 700, color: C.primary }}>{korteDatum(m.date, locale)}</div>
                  <div style={{ display: 'flex' }}>{tijdTekst(m, locale)}</div>
                </div>
              ))
            ) : (
              <div style={{ display: 'flex', fontSize: 32 }}>{t('geenMomenten')}</div>
            )}
            <div style={{ display: 'flex', fontSize: 30, marginTop: 6 }}>{t('waar')}</div>
          </div>

          <div style={{ display: 'flex', marginTop: 'auto', fontSize: 22, color: C.muted }}>{siteHost}</div>
        </div>
      </div>
    ),
    size,
  );

  // JPEG: klein genoeg voor WhatsApp (~600 kB), net als src/components/deel/deelKaart.tsx.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    // Niet het "immutable, een jaar" van ImageResponse: de tijden veranderen, dus hooguit een uur bewaren.
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=600' },
  });
}
