import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload';
import { isRedacteurOrAdmin } from '../access/isAdmin';
import { adresboekHooks } from '../lib/adresboek';
import { TELEFOON } from '../lib/vaklui/constants';
import { BUURT_STRATEN } from '../lib/whatsapp-groepen/adres';
import { WHATSAPP_GROEPEN, WHATSAPP_STATUS } from '../lib/whatsapp-groepen/constants';

// De aanmelder heeft een buurtpas, dus het adres is al bevestigd.
const adresboek = adresboekHooks<{ email?: string | null }>(
  (d) => d.email,
  () => true,
);

/** Toegevoegd aan de groep(en): het telefoonnummer is niet meer nodig en gaat weg. */
const wisNummerNaToevoegen: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data.status === 'toegevoegd' && originalDoc?.status !== 'toegevoegd') {
    return { ...data, telefoon: null, toegevoegdOp: new Date().toISOString() };
  }
  return data;
};

/**
 * Aanmeldingen voor de WhatsApp-groepen van de buurt, via /whatsapp (alleen met buurtpas en een adres in de
 * buurt). Er gaat geen uitnodigingslink rond: de redactie voegt het nummer met de hand toe en zet de aanmelding
 * op "Toegevoegd". Het nummer wordt dan gewist.
 */
export const WhatsappAanmeldingen: CollectionConfig = {
  slug: 'whatsapp-aanmeldingen',
  labels: { singular: 'WhatsApp-aanmelding', plural: 'WhatsApp-aanmeldingen' },
  typescript: { interface: 'WhatsappAanmelding' },
  admin: {
    useAsTitle: 'naam',
    group: 'Buurt',
    defaultColumns: ['naam', 'groepen', 'straat', 'telefoon', 'status', 'createdAt'],
    description:
      'Buren die in een WhatsApp-groep willen. Het adres ligt in de buurt (dat controleert het formulier); twijfel je, vraag dan een buur of de naam klopt. Voeg het nummer toe in WhatsApp en zet de status op "Toegevoegd". Het telefoonnummer wordt dan gewist.',
  },
  defaultSort: '-createdAt',
  access: {
    // Aanmelden gaat via het formulier (server action met de Local API), niet via de REST-API.
    create: () => false,
    read: isRedacteurOrAdmin,
    update: isRedacteurOrAdmin,
    delete: isRedacteurOrAdmin,
  },
  hooks: {
    beforeChange: [wisNummerNaToevoegen],
    afterChange: [adresboek.afterChange],
    afterDelete: [adresboek.afterDelete],
  },
  fields: [
    { name: 'naam', type: 'text', required: true, maxLength: 80 },
    {
      name: 'telefoon',
      type: 'text',
      admin: { description: 'Wordt gewist zodra de status op "Toegevoegd" gaat.' },
      validate: (value: string | null | undefined, { data }: { data: { status?: string } }) =>
        // De redactie voegt iedereen met het nummer toe; daarna gaat het weg.
        data?.status === 'toegevoegd' || (value ? TELEFOON.test(value) : false) || 'Vul een geldig telefoonnummer in.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'straat',
          type: 'text',
          // Niet verplicht: aanmeldingen van vóór december 2026 hebben geen adres. Het formulier vraagt het altijd.
          validate: (value: string | null | undefined) =>
            !value || BUURT_STRATEN.includes(value) || `Kies een straat in de buurt: ${BUURT_STRATEN.join(', ')}.`,
          admin: { width: '60%' },
        },
        { name: 'huisnummer', type: 'text', maxLength: 20, admin: { width: '40%' } },
      ],
    },
    {
      name: 'groepen',
      type: 'select',
      hasMany: true,
      required: true,
      options: WHATSAPP_GROEPEN.map((g) => ({ label: g.label, value: g.value })),
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'aangemeld',
      index: true,
      options: WHATSAPP_STATUS.map((s) => ({ label: s.label, value: s.value })),
      admin: { position: 'sidebar' },
    },
    { name: 'toegevoegdOp', type: 'date', admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'email',
      label: 'E-mailadres (uit de buurtpas)',
      type: 'email',
      required: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'nl',
      options: [
        { label: 'Nederlands', value: 'nl' },
        { label: 'Engels', value: 'en' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
};
