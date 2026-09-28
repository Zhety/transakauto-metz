import { notFound } from 'next/navigation'

/**
 * Attrape toute URL inconnue pour la rendre avec la page 404 du site public,
 * c'est-à-dire avec l'en-tête et le pied de page.
 */
export default function CatchAllNotFound() {
  notFound()
}
