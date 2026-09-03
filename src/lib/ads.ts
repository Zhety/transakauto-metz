/** Compte Google Ads du site. */
export const GOOGLE_ADS_ID = 'AW-18417749191'

/**
 * Libellé de l'action de conversion « Demande envoyée », fourni par Google
 * avec l'extrait d'événement (`send_to: AW-xxxx/LIBELLE`). Tant qu'il est vide,
 * la balise est chargée mais aucune conversion n'est déclarée — le site
 * fonctionne, on ne remonte simplement rien à Google Ads.
 */
export const CONVERSION_LABEL = process.env.NEXT_PUBLIC_ADS_CONVERSION_LABEL ?? ''

/** Valeur attribuée à un lead, alignée sur la configuration Google Ads. */
export const CONVERSION_VALUE = 25

export const CONSENT_STORAGE_KEY = 'tam-consent'
