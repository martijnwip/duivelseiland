import { BaseMap } from '@/components/afval/BaseMap';
import kaart from '@/lib/praktische-info/kaart.json';

/** Uitsnede rond de kerk aan de Ruysdaelstraat (meters binnen de ondergrond van Praktische info). */
const CROP = { x: 170, y: 80, w: 320, h: 170 } as const;

/** Kaartje met een marker op de Oud-Katholieke kerk (de buurt-AED hangt aan dezelfde gevel). */
export function KerkKaart({ label, naam }: { label: string; naam: string }) {
  const [x, y] = kaart.plekken.aed;

  return (
    <BaseMap label={label} crop={CROP} ondergrond={kaart}>
      <g aria-hidden>
        <ellipse cx={x} cy={y} rx={6} ry={2.2} className="fill-text" opacity={0.25} />
        <path d={`M${x},${y}c-3-6-10.5-12-10.5-19.5a10.5,10.5 0 0 1 21,0c0,7.5-7.5,13.5-10.5,19.5z`} strokeWidth={1.5} className="fill-accent stroke-card" />
        <circle cx={x} cy={y - 19.5} r={3.9} className="fill-card" />
        <text x={x} y={y - 36} textAnchor="middle" className="afval-label" style={{ fontSize: 14, fontWeight: 700, fill: 'var(--color-text)' }}>
          {naam}
        </text>
      </g>
    </BaseMap>
  );
}
