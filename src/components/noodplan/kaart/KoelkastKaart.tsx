'use client';

import { track } from '@vercel/analytics';

import { useEffect, useId, useState } from 'react';

export type KaartLabels = {
  privacy: string;
  voorbeeld: string;
  print: string;
  wissen: string;
  velden: Record<
    | 'huishouden'
    | 'huishoudenPlaceholder'
    | 'adres'
    | 'huisarts'
    | 'apotheek'
    | 'telefoonPlaceholder'
    | 'medicijnen'
    | 'medicijnenPlaceholder'
    | 'buur1'
    | 'buur2'
    | 'buurPlaceholder'
    | 'familie'
    | 'afspraak'
    | 'afspraakPlaceholder',
    string
  >;
  kaart: Record<'titel' | 'radio' | 'nood' | 'politie' | 'geen112' | 'leeg', string>;
};

export type KaartVast = { radio: string; nood: string; politie: string };

const LEEG = { huishouden: '', adres: '', huisarts: '', apotheek: '', medicijnen: '', buur1: '', buur2: '', familie: '', afspraak: '' };
type Velden = typeof LEEG;
type Veldnaam = keyof Velden;

const OPSLAG = 'duivelseiland:noodplan-kaart';

/** Concept onthouden op dit apparaat; bij een privévenster of geblokkeerde opslag gewoon niet. */
function laad(): Partial<Velden> {
  try {
    return JSON.parse(localStorage.getItem(OPSLAG) ?? '{}');
  } catch {
    return {};
  }
}
function bewaar(v: Velden) {
  try {
    if (Object.values(v).some(Boolean)) localStorage.setItem(OPSLAG, JSON.stringify(v));
    else localStorage.removeItem(OPSLAG);
  } catch {
    // niet erg
  }
}

const inputCls =
  'min-h-11 w-full rounded-md border border-input-border bg-background px-3 text-[15px] text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Velden in volgorde: [naam, label, placeholder, meerdere regels]. */
const VELDEN: [Veldnaam, keyof KaartLabels['velden'], keyof KaartLabels['velden'] | null, boolean][] = [
  ['huishouden', 'huishouden', 'huishoudenPlaceholder', true],
  ['adres', 'adres', null, false],
  ['huisarts', 'huisarts', 'telefoonPlaceholder', false],
  ['apotheek', 'apotheek', 'telefoonPlaceholder', false],
  ['medicijnen', 'medicijnen', 'medicijnenPlaceholder', true],
  ['buur1', 'buur1', 'buurPlaceholder', false],
  ['buur2', 'buur2', 'buurPlaceholder', false],
  ['familie', 'familie', 'telefoonPlaceholder', false],
  ['afspraak', 'afspraak', 'afspraakPlaceholder', false],
];

/**
 * Noodkaart voor op de koelkast: invullen links, voorbeeld rechts; printen drukt alleen de kaart af.
 * Er gaat niets naar een server en niets in de URL; alleen een concept in localStorage.
 */
export function KoelkastKaart({ labels, vast }: { labels: KaartLabels; vast: KaartVast }) {
  const id = useId();
  const [v, setV] = useState<Velden>(LEEG);
  const [geladen, setGeladen] = useState(false);
  const l = labels.velden;
  const k = labels.kaart;

  useEffect(() => {
    setV({ ...LEEG, ...laad() });
    setGeladen(true);
  }, []);

  useEffect(() => {
    if (geladen) bewaar(v);
  }, [geladen, v]);

  const zet = (naam: Veldnaam) => (e: { target: { value: string } }) => setV((old) => ({ ...old, [naam]: e.target.value }));

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <form className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 xl:p-6 print:hidden" onSubmit={(e) => e.preventDefault()} aria-describedby={`${id}-privacy`}>
        {VELDEN.map(([naam, label, placeholder, lang]) => (
          <label key={naam} className="flex flex-col gap-1 text-sm font-medium text-text">
            {l[label]}
            {lang ? (
              <textarea name={naam} value={v[naam]} onChange={zet(naam)} rows={3} placeholder={placeholder ? l[placeholder] : undefined} className={`${inputCls} py-2 leading-[1.45]`} />
            ) : (
              <input name={naam} value={v[naam]} onChange={zet(naam)} placeholder={placeholder ? l[placeholder] : undefined} autoComplete="off" className={inputCls} />
            )}
          </label>
        ))}
        <p id={`${id}-privacy`} className="m-0 border-t border-border pt-4 text-sm leading-[1.45] text-muted">
          {labels.privacy}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              track('Afgedrukt', { wat: 'noodplan-koelkastkaart' });
              window.print();
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-0 bg-primary px-5 text-[15px] font-semibold text-on-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {labels.print}
          </button>
          <button
            type="button"
            onClick={() => setV(LEEG)}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-input-border bg-card px-4 text-[15px] font-medium text-text hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {labels.wissen}
          </button>
        </div>
      </form>

      <section aria-label={labels.voorbeeld} className="flex flex-col gap-2 lg:sticky lg:top-24">
        <span className="text-[13px] font-semibold tracking-[0.08em] text-muted uppercase print:hidden">{labels.voorbeeld}</span>
        <article className="deelkaart-licht flex flex-col gap-4 rounded-lg border-2 border-text bg-background p-6 text-[16px] leading-[1.45] shadow-sm xl:p-8 print:rounded-none print:shadow-none">
          <div className="flex items-center justify-between gap-4 border-b-2 border-primary pb-3">
            <h2 className="m-0 font-serif text-[30px] leading-[1.1] font-bold text-primary">{k.titel}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/duivelseiland-embleem.svg" alt="" className="h-12 w-auto" />
          </div>

          <dl className="m-0 grid grid-cols-3 gap-2 text-center">
            {(
              [
                [k.nood, vast.nood],
                [k.radio, vast.radio],
                [k.politie, vast.politie],
              ] as const
            ).map(([dt, dd]) => (
              <div key={dt} className="flex flex-col rounded-md border-2 border-primary px-2 py-2">
                <dt className="text-[13px] leading-tight text-muted">{dt}</dt>
                <dd className="m-0 font-heading text-[20px] font-bold text-text">{dd}</dd>
              </div>
            ))}
          </dl>
          <p className="m-0 text-[14px] leading-[1.4] text-muted">{k.geen112}</p>

          <dl className="m-0 flex flex-col">
            {VELDEN.map(([naam, label]) => (
              <div key={naam} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] gap-3 border-t border-border py-2 break-inside-avoid">
                <dt className="text-[14px] font-semibold text-text">{l[label]}</dt>
                <dd className="m-0 min-h-[1.45em] whitespace-pre-line text-text">{/* Leeg: een lijn om met de pen in te vullen. */}
                  {v[naam].trim() || (
                    <>
                      <span aria-hidden className="block h-6 border-b border-dotted border-input-border" />
                      <span className="sr-only">{k.leeg}</span>
                    </>
                  )}</dd>
              </div>
            ))}
          </dl>
        </article>
      </section>
    </div>
  );
}
