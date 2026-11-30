/** Lijnpictogrammen voor de kledinginzameling, in de stijl van de Buurtborrel-iconen (viewBox 48×48, currentColor). */
export const ICONS = {
  jas: (
    <>
      <path d="M18 6l-8 4-4 12 5 2v18h26V24l5-2-4-12-8-4" />
      <path d="M18 6c1 4 3 6 6 6s5-2 6-6" />
      <path d="M24 12v30M20 22h1M20 30h1" />
    </>
  ),
  schoen: (
    <>
      <path d="M6 34V16h12c0 6 4 9 10 10l12 3c3 1 4 3 4 5v2H6z" />
      <path d="M6 38h38M20 22l3-2M24 25l3-2" />
    </>
  ),
  handschoen: (
    <>
      <path d="M16 42V26l-4-6c-1-2 1-4 3-3l3 3V10a2.5 2.5 0 0 1 5 0v8-11a2.5 2.5 0 0 1 5 0v11-8a2.5 2.5 0 0 1 5 0v10-6a2.5 2.5 0 0 1 5 0v16c0 6-3 10-7 10" />
      <path d="M16 42h17" />
    </>
  ),
  muts: (
    <>
      <circle cx="24" cy="8" r="3" />
      <path d="M10 34c0-12 6-23 14-23s14 11 14 23" />
      <path d="M8 34h32v7H8z" />
      <path d="M14 34v7M20 34v7M26 34v7M32 34v7" />
    </>
  ),
  sok: (
    <>
      <path d="M18 6h14v20l-10 12a7 7 0 0 1-10-9l6-7z" />
      <path d="M18 12h14" />
    </>
  ),
  ondergoed: (
    <>
      <path d="M8 12h32v8l-4 18h-8l-4-14-4 14h-8L8 20z" />
      <path d="M8 17h32" />
    </>
  ),
  zeep: (
    <>
      <path d="M17 18h14v4c3 2 4 4 4 7v13H13V29c0-3 1-5 4-7z" />
      <path d="M21 18v-5h6v5M27 13h6v3" />
      <path d="M19 32h10" />
    </>
  ),
  ophalen: (
    <>
      <path d="M4 14h24v20H4zM28 22h8l6 6v6H28" />
      <circle cx="12" cy="36" r="4" />
      <circle cx="34" cy="36" r="4" />
    </>
  ),
  winkel: (
    <>
      <path d="M8 20v22h32V20" />
      <path d="M6 12h36l-2 8H8z" />
      <path d="M20 42V30h8v12" />
    </>
  ),
  hart: <path d="M24 41S6 30 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 12-18 23-18 23z" />,
} as const;

export type InzamelIconName = keyof typeof ICONS;

export function Icon({ name, className = 'size-10' }: { name: InzamelIconName; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  );
}
