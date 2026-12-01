/**
 * Zentrale Stammdaten der Website.
 *
 * Alle mit PLATZHALTER markierten Werte müssen vor dem Livegang durch die
 * echten Angaben ersetzt werden. Sie werden an genau dieser einen Stelle gepflegt.
 */
export const site = {
  name: 'Tolunay Talas',
  tagline: 'Private Wealth & Entrepreneurship',
  claim: ['Vermögen entsteht nicht durch Zufall.', 'Sondern durch Entscheidungen.'],
  description:
    'Tolunay Talas – Unternehmer, Vertriebsprofi und Edelmetallberater. Sachwerte, strategische Entscheidungen und unternehmerische Möglichkeiten für den langfristigen Vermögensaufbau.',
  url: (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, ''),

  /** Pfad zu einem echten Porträt (z. B. '/images/portrait.jpg'). Leer = Platzhalter. */
  portrait: '',

  contact: {
    /** PLATZHALTER – echte E-Mail-Adresse eintragen */
    email: 'kontakt@example.com',
    /** PLATZHALTER – Anzeigeformat der Telefonnummer */
    phoneDisplay: '+49 000 0000000',
    /** PLATZHALTER – WhatsApp-Nummer im internationalen Format ohne + und Leerzeichen */
    whatsappNumber: '490000000000',
    whatsappText: 'Guten Tag Herr Talas, ich interessiere mich für ein persönliches Gespräch.',
    /** Calendly-Link (z. B. 'https://calendly.com/name/gespraech'). Leer = Platzhalter-Karte. */
    calendlyUrl: '',
  },

  /** Endpunkt für das Kontaktformular (CRM/Webhook). Leer = Demo-Modus ohne Versand. */
  formEndpoint: import.meta.env.VITE_FORM_ENDPOINT ?? '',
} as const;

export const whatsappHref = (text: string = site.contact.whatsappText) =>
  `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const mailHref = (subject = 'Anfrage über die Website') =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}`;

export const interests = [
  'Edelmetalle',
  'Immobilien',
  'Vermögensaufbau',
  'Zusammenarbeit im Vertrieb',
  'Allgemeine Anfrage',
] as const;
export type Interest = (typeof interests)[number];

/** Die Kapitel der Startseite – Reihenfolge = Reihenfolge des Kameraflugs. */
export const chapters = [
  { id: 'top', label: 'Prolog' },
  { id: 'leitsatz', label: 'Leitsatz' },
  { id: 'ueber-mich', label: 'Über mich' },
  { id: 'edelmetalle', label: 'Edelmetalle' },
  { id: 'immobilien', label: 'Immobilien' },
  { id: 'vermoegensaufbau', label: 'Vermögensaufbau' },
  { id: 'zusammenarbeit', label: 'Zusammenarbeit' },
  { id: 'insights', label: 'Insights' },
  { id: 'kontakt', label: 'Kontakt' },
] as const;
export type ChapterId = (typeof chapters)[number]['id'];

export const navigation: { label: string; section?: ChapterId; to?: string }[] = [
  { label: 'Über mich', section: 'ueber-mich' },
  { label: 'Sachwerte', section: 'edelmetalle' },
  { label: 'Zusammenarbeit', section: 'zusammenarbeit' },
  { label: 'Insights', to: '/insights' },
  { label: 'Kontakt', section: 'kontakt' },
];
