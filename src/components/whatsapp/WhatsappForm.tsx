'use client';

import { useActionState } from 'react';
import { submitWhatsapp, type WhatsappFormState, type WhatsappFoutReden } from './actions';
import { Honeypot } from '../activiteiten/Honeypot';
import { buttonCls, hintCls, inputCls, labelCls } from '../activiteiten/styles';

export type WhatsappFormStrings = {
  naam: string;
  straat: string;
  straatKies: string;
  huisnummer: string;
  adresHint: string;
  telefoon: string;
  telefoonHint: string;
  groepen: string;
  groepenHint: string;
  akkoord: string;
  submit: string;
  submitting: string;
  success: string;
  error: Record<WhatsappFoutReden, string>;
};

const initialState: WhatsappFormState = { status: 'idle' };

/** Formulier op /whatsapp (alleen met buurtpas). Alleen een adres in de buurt komt erdoor (zie actions.ts). */
export function WhatsappForm({
  locale,
  groepen,
  straten,
  strings,
}: {
  locale: string;
  groepen: { value: string; naam: string; uitleg: string }[];
  straten: string[];
  strings: WhatsappFormStrings;
}) {
  const [state, formAction, pending] = useActionState(submitWhatsapp, initialState);
  const vorige = state.status === 'error' ? state.velden : undefined;

  if (state.status === 'success') {
    return (
      <p role="status" className="font-medium text-primary">
        {strings.success}
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />

      <fieldset aria-describedby="whatsapp-groepen-hint">
        <legend className={labelCls}>{strings.groepen}</legend>
        <p id="whatsapp-groepen-hint" className={hintCls}>
          {strings.groepenHint}
        </p>
        <div className="mt-2 flex flex-col gap-1">
          {groepen.map((g) => (
            <label key={g.value} className="flex min-h-11 items-start gap-3 py-1.5 text-text">
              <input
                type="checkbox"
                name="groepen"
                value={g.value}
                defaultChecked={vorige ? vorige.groepen.includes(g.value) : g.value === 'buurt'}
                className="mt-1 size-4 accent-primary"
              />
              <span>
                <span className="block font-medium">{g.naam}</span>
                <span className="block text-sm text-muted">{g.uitleg}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="whatsapp-naam" className={labelCls}>
          {strings.naam}
        </label>
        <input id="whatsapp-naam" name="naam" required maxLength={80} autoComplete="name" defaultValue={vorige?.naam} className={inputCls} />
      </div>

      <div>
        <div className="flex gap-3">
          <div className="min-w-0 flex-[3]">
            <label htmlFor="whatsapp-straat" className={labelCls}>
              {strings.straat}
            </label>
            <select
              id="whatsapp-straat"
              name="straat"
              required
              defaultValue={vorige?.straat ?? ''}
              aria-describedby="whatsapp-adres-hint"
              className={inputCls}
            >
              <option value="" disabled>
                {strings.straatKies}
              </option>
              {straten.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0 flex-[2]">
            <label htmlFor="whatsapp-huisnummer" className={labelCls}>
              {strings.huisnummer}
            </label>
            <input
              id="whatsapp-huisnummer"
              name="huisnummer"
              required
              maxLength={20}
              autoComplete="address-line2"
              defaultValue={vorige?.huisnummer}
              aria-describedby="whatsapp-adres-hint"
              className={inputCls}
            />
          </div>
        </div>
        <p id="whatsapp-adres-hint" className={hintCls}>
          {strings.adresHint}
        </p>
      </div>

      <div>
        <label htmlFor="whatsapp-telefoon" className={labelCls}>
          {strings.telefoon}
        </label>
        <input
          id="whatsapp-telefoon"
          name="telefoon"
          type="tel"
          required
          maxLength={20}
          autoComplete="tel"
          defaultValue={vorige?.telefoon}
          aria-describedby="whatsapp-telefoon-hint"
          className={inputCls}
        />
        <p id="whatsapp-telefoon-hint" className={hintCls}>
          {strings.telefoonHint}
        </p>
      </div>

      <label className="flex items-start gap-3 text-text">
        <input type="checkbox" name="akkoord" required className="mt-1 size-4 accent-primary" />
        <span>{strings.akkoord}</span>
      </label>

      <Honeypot name="website2" />

      <button type="submit" disabled={pending} className={buttonCls}>
        {pending ? strings.submitting : strings.submit}
      </button>

      <p role="status" className="min-h-6 text-sm">
        {state.status === 'error' ? <span className="text-accent">{strings.error[state.reden]}</span> : null}
      </p>
    </form>
  );
}
