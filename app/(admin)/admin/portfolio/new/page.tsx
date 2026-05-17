import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createPortfolioItem } from '@/actions/portfolio'
import PortfolioForm from '../PortfolioForm'

export const metadata: Metadata = {
  title: 'New Portfolio Item — HandleIT CMS',
}

/**
 * New portfolio item page — Server Component shell.
 *
 * Renders the shared PortfolioForm wired to the createPortfolioItem action.
 *
 * Requirements: 16.2, 16.5, 16.6, 16.7
 */
export default async function NewPortfolioItemPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div>
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-sm text-[var(--muted)]">
          <Link href="/admin/portfolio" className="hover:text-[var(--text-color)] transition-colors">
            Portfolio
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--text-color)]">New</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          New Portfolio Item
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Add a new case study to the portfolio.
        </p>
      </div>

      {/* ── Card ───────────────────────────────────────────────────── */}
      <div
        className="rounded-xl border p-6"
        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface)' }}
      >
        <PortfolioForm action={createPortfolioItem} submitLabel="Create Portfolio Item" />
      </div>
    </div>
  )
}
