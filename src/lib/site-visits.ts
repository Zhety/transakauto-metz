/**
 * Mesure d'audience du site (migration 004) : provenance, types et périodes,
 * partagés navigateur/serveur. L'enregistrement et la synthèse sont dans
 * site-visits-server.ts.
 */
export const SITE_SOURCES = ['pub_meta', 'pub_google', 'facebook', 'instagram', 'google', 'site', 'direct', 'autre'] as const
export type SiteSource = (typeof SITE_SOURCES)[number]

export const SOURCE_LABEL: Record<SiteSource, string> = {
  pub_meta: 'Publicité Meta',
  pub_google: 'Publicité Google',
  facebook: 'Facebook (page, publications)',
  instagram: 'Instagram',
  google: 'Recherche Google',
  site: 'Site principal',
  direct: 'Accès direct',
  autre: 'Autre site',
}

/** Provenance d'une visite d'après les paramètres d'URL et le site référent (hôte seul). */
export function classifySource(input: { utmSource?: string | null; utmMedium?: string | null; fbclid?: boolean; gclid?: boolean; referrerHost?: string | null }): SiteSource {
  const utm = (input.utmSource ?? '').toLowerCase()
  const medium = (input.utmMedium ?? '').toLowerCase()
  const paid = /cpc|paid|ads|catalogue|catalog|pub/.test(medium)
  if (utm === 'meta' || ((utm === 'facebook' || utm === 'instagram' || utm === 'fb' || utm === 'ig') && paid) || input.fbclid) return 'pub_meta'
  if ((utm === 'google' && paid) || input.gclid) return 'pub_google'
  if (utm === 'facebook' || utm === 'fb') return 'facebook'
  if (utm === 'instagram' || utm === 'ig') return 'instagram'
  if (utm === 'google') return 'google'
  const host = (input.referrerHost ?? '').toLowerCase()
  if (!host) return 'direct'
  if (/(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)messenger\.com$/.test(host)) return 'facebook'
  if (/(^|\.)instagram\.com$/.test(host)) return 'instagram'
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google'
  if (/transakautometz\.com$/.test(host)) return 'site'
  return 'autre'
}

export const VISIT_PERIODS = [
  { key: 'jour', label: "Aujourd'hui" },
  { key: 'hier', label: 'Hier' },
  { key: '7j', label: '7 jours' },
  { key: '30j', label: '30 jours' },
] as const
export type VisitPeriod = (typeof VISIT_PERIODS)[number]['key']

export type VisitSite = 'site' | 'annonces'
export type VisitDevice = 'mobile' | 'tablette' | 'ordinateur'

export const DEVICE_LABEL: Record<VisitDevice, string> = { mobile: 'Téléphone', tablette: 'Tablette', ordinateur: 'Ordinateur' }

export interface VisitPage {
  at: string
  site: VisitSite
  path: string
}

export interface VisitStats {
  totals: { visitors: number; views: number; mobile: number }
  days: { day: string; visitors: number; views: number }[]
  pages: { site: VisitSite; path: string; views: number; visitors: number }[]
  entries: { site: VisitSite; path: string; visitors: number }[]
  sources: { source: SiteSource; visitors: number }[]
  devices: { device: VisitDevice; visitors: number }[]
  cities: { city: string; country: string | null; visitors: number }[]
  recent: {
    visitor: string
    firstAt: string
    lastAt: string
    views: number
    source: SiteSource
    device: VisitDevice
    city: string | null
    country: string | null
    pages: VisitPage[]
  }[]
  /** Première visite jamais mesurée, pour dire depuis quand la mesure existe. */
  firstAt: string | null
}

/** Nom lisible d'une page : « Accueil », « Annonces », sinon le chemin. */
export function pageLabel(site: VisitSite, path: string): string {
  if (path === '/' || path === '') return site === 'annonces' ? 'Annonces · liste des véhicules' : "Page d'accueil"
  return site === 'annonces' ? `Annonces · ${path}` : path
}
