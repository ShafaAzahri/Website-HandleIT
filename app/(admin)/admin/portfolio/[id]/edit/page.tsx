import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { updatePortfolioItem } from '@/actions/portfolio'
import type { PortfolioItem } from '@/lib/types'
import PortfolioForm from '../../PortfolioForm'

export const metadata: Metadata = {
  title: 'Edit Portfolio Item — HandleIT CMS',
}

/**
 * Edit portfolio item page — Server Component.
 *
 * Fetches the portfolio item by ID, pre-populates the shared PortfolioForm,
 * and wires it to the updatePortfolioItem action (bound with the item ID).
 *
 * Requirements: 16.3, 16.5, 16.6, 16.7
 */
export default async function EditPortfolioItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    notFound()
  }

  const item = data as PortfolioItem

  // Bind the item ID into the action so the form only needs to pass FormData.
  const updateAction = updatePortfolioItem.bind(null, id)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div>
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-sm text-[var(--muted)]">
          <Link href="/admin/portfolio" className="hover:text-[var(--text-color)] transition-colors">
            Portfolio
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--text-color)]">Edit</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          Edit Portfolio Item
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Editing:{' '}
          <span className="font-medium text-[var(--text-color)]">{item.title}</span>
        </p>
      </div>

      {/* ── Card ───────────────────────────────────────────────────── */}
      <div
        className="rounded-xl border p-6"
        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface)' }}
      >
        <PortfolioForm
          action={updateAction}
          defaultValues={item}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  )
}
