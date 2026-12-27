import { redirect } from 'next/navigation'
import { VisitorsView } from '@/components/board/visitors-view'
import { getCurrentMember } from '@/lib/board-auth'
import { boardHref } from '@/lib/board-path'
import { currentBoardBase } from '@/lib/board-path-server'
import { SITE } from '@/lib/site'

export const dynamic = 'force-dynamic'

/** Page « Visiteurs » : qui vient sur le site et quelles pages sont vues (administrateurs). Chiffres chargés côté client via /api/board/visiteurs. */
export default async function BoardVisitorsPage() {
  const base = await currentBoardBase()
  const current = await getCurrentMember()
  if (!current) redirect(boardHref(base, 'login'))
  if (current.member.role !== 'admin') redirect(boardHref(base, ''))

  return <VisitorsView siteUrl={SITE.url} stockUrl={SITE.url} backHref={boardHref(base, '')} />
}
