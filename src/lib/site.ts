/**
 * Coordonnées et informations légales de l'agence.
 * Données société vérifiées au registre national des entreprises (SIRET
 * 977 556 638 00012). L'adresse est celle du siège social.
 */
export const SITE = {
  name: 'Transakauto Metz',
  legalName: 'EURL François Gayon (FPLGM)',
  tagline: "Agence d'intermédiation automobile à Metz",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://transakautometz.com',

  phone: '+33 3 83 80 03 66',
  phoneDisplay: '03 83 80 03 66',
  email: 'metz@transakauto.com',

  address: {
    street: 'Bâtiment B, ZAC La Croix de Lorraine',
    postalCode: '54700',
    city: 'Lesmenils',
    country: 'France',
  },

  hours: 'Du lundi au samedi, 10h - 19h',

  // Mentions légales
  siret: 'SIRET 977 556 638 00012',
  rcs: 'RCS Nancy 977 556 638',
  vat: 'TVA intracommunautaire FR56 977 556 638',
  director: 'François Gayon',
  hosting: 'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA',

  areas: [
    'Metz',
    'Montigny-lès-Metz',
    'Woippy',
    'Amnéville',
    'Pont-à-Mousson',
    'Nancy',
    'Sarreguemines',
    'toute la Moselle (57)',
    'la Meurthe-et-Moselle (54)',
  ],
} as const

export const NAV = [
  { href: '/#services', label: 'Nos services' },
  { href: '/#process', label: 'Comment ça marche' },
  { href: '/#faq', label: 'Questions fréquentes' },
] as const
