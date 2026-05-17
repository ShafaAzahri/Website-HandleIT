import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { PortfolioItem } from '@/lib/types'
import PortfolioListClient from './PortfolioListClient'

export const metadata: Metadata = {
  title: 'Portfolio — HandleIT CMS',
}

/**
 * Admin portfolio list page — Server Component.
 *
 * Fetches all portfolio items and renders them in a DataTable with
 * title, category, slug, and published state columns.
 *
 * Requirements: 16.1, 16.4
 */
export default async function AdminPortfolioPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('portfolio_items')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(error), context: 'AdminPortfolioPage' })
    )
  }

  const items: PortfolioItem[] = data ?? []

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
            Portfolio
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage portfolio case studies
          </p>
        </div>
        <Link
          href="/admin/portfolio/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--text-color)] px-4 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span aria-hidden="true">+</span>
          New Portfolio Item
        </Link>
      </div>

      {/* ── Table ──────────────────────────────────────────────────── */}
      <PortfolioListClient items={items} />
    </div>
  )
}
