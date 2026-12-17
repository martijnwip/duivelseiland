'use client';

import { track } from '@vercel/analytics';
import type { ComponentProps } from 'react';

type Props = ComponentProps<'a'> & {
  /** Naam van het event in Web Analytics (zie "Web Analytics" in PROJECT.md). */
  event: string;
  eigenschappen?: Record<string, string>;
};

/** Een gewone link die bij een klik een event in Vercel Web Analytics telt. De link werkt ook zonder JavaScript. */
export function MeetLink({ event, eigenschappen, onClick, ...props }: Props) {
  return (
    <a
      {...props}
      onClick={(e) => {
        track(event, eigenschappen);
        onClick?.(e);
      }}
    />
  );
}
