import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { AnchorBehavior } from '@/components/anchor-behavior'
import { Analytics } from '@/components/analytics'
import { PublicOnly } from '@/components/public-only'
import { SiteFooter, SiteHeader } from '@/components/site-chrome'
import { SITE } from '@/lib/site'
import './globals.css'

/** Police de la charte Transakauto. */
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
})

const noindex = process.env.NEXT_PUBLIC_NOINDEX === 'true'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `Vendre sa voiture à Metz et Nancy | ${SITE.name}`,
    template: `%s — ${SITE.name}`,
  },
  description:
    "Agence d'intermédiation automobile à Metz : estimation gratuite, reprise et vente de votre véhicule d'occasion en toute sécurité. Réponse sous 24h.",
  applicationName: SITE.name,
  authors: [{ name: SITE.legalName }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  keywords: [
    'vendre sa voiture Metz',
    'estimation voiture gratuite Metz',
    'reprise voiture Metz',
    'rachat voiture Nancy',
    'vendre voiture occasion Moselle',
    'intermédiation automobile Lorraine',
    'mandataire auto Metz',
    'Transakauto Metz',
  ],
  category: 'automotive',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: SITE.name,
    url: SITE.url,
    title: `Vendre sa voiture à Metz et Nancy | ${SITE.name}`,
    description:
      "Estimation gratuite sous 24h, vente accompagnée ou reprise immédiate. Nous vendons votre véhicule à votre place, en toute sécurité.",
  },
  twitter: {
    card: 'summary_large_image',
    title: `Vendre sa voiture à Metz et Nancy | ${SITE.name}`,
    description: 'Estimation gratuite sous 24h. Nous vendons votre véhicule à votre place, en toute sécurité.',
  },
  // Le blocage d'indexation vaut aussi pour les balises meta, pas seulement
  // pour robots.txt : certains moteurs suivent l'un sans l'autre.
  robots: noindex
    ? { index: false, follow: false }
    : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  other: {
    'geo.region': 'FR-GES',
    'geo.placename': 'Metz',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={poppins.variable}>
      <body className="min-h-screen bg-paper text-ink">
        <PublicOnly>
          <SiteHeader />
        </PublicOnly>
        <main>{children}</main>
        <PublicOnly>
          <SiteFooter />
          <AnchorBehavior />
          <Analytics />
        </PublicOnly>
      </body>
    </html>
  )
}
