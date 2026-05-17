import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Dashboard — HandleIT CMS',
}

/**
 * Admin dashboard page — Server Component.
 *
 * Fetches content counts from Supabase using HEAD queries (no row data
 * transferred) and renders stat cards with navigation links to each
 * content management section.
 *
 * Requirements: 14.1, 14.2
 */

interface StatCard {
  label: string
  count: number
  href: string
  description: string
}

export default async function AdminDashboardPage() {
  const user = await getCurrentUser()

  // Proxy handles unauthenticated redirects, but guard here as a safety net.
  if (!user) {
    redirect('/admin/login')
  }

  const supabase = await createServerSupabaseClient()

  // Fetch all counts in parallel — HEAD queries return only the count,
  // no row data is transferred over the wire.
  const [
    { count: servicesCount },
    { count: portfolioCount },
    { count: teamCount },
    { count: blogCount },
  ] = await Promise.all([
    supabase.from('services').select('*', { count: 'exact', head: true }),
    supabase.from('portfolio_items').select('*', { count: 'exact', head: true }),
    supabase.from('team_members').select('*', { count: 'exact', head: true }),
    supabase.from('blog_posts').select('*', { count: 'exact', head: true }),
  ])

  const statCards: StatCard[] = [
    {
      label: 'Services',
      count: servicesCount ?? 0,
      href: '/admin/services',
      description: 'Manage service offerings',
    },
    {
      label: 'Portfolio',
      count: portfolioCount ?? 0,
      href: '/admin/portfolio',
      description: 'Manage case studies',
    },
    {
      label: 'Team',
      count: teamCount ?? 0,
      href: '/admin/team',
      description: 'Manage team members',
    },
    {
      label: 'Blog Posts',
      count: blogCount ?? 0,
      href: '/admin/blog',
      description: 'Manage blog articles',
    },
  ]

  /** Navigation links to every content section — Requirement 14.2 */
  const navLinks = [
    { label: 'Services', href: '/admin/services' },
    { label: 'Portfolio', href: '/admin/portfolio' },
    { label: 'Team', href: '/admin/team' },
    { label: 'Blog', href: '/admin/blog' },
    { label: 'Settings', href: '/admin/settings' },
    { label: 'Media', href: '/admin/media' },
    ...(user.role === 'admin' ? [{ label: 'Users', href: '/admin/users' }] : []),
  ]

  return (
    <div className="space-y-8">
      {/* ── Welcome header ─────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Welcome back,{' '}
          <span className="font-medium text-[var(--text-color)]">
            {user.email}
          </span>
        </p>
      </div>

      {/* ── Stat cards — Requirement 14.1 ──────────────────────────── */}
      <section aria-labelledby="stats-heading">
        <h2
          id="stats-heading"
          className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]"
        >
          Content Overview
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--text-color)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-color)]"
            >
              <p className="text-3xl font-bold tabular-nums text-[var(--text-color)]">
                {card.count}
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--text-color)] group-hover:underline">
                {card.label}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                {card.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Navigation links — Requirement 14.2 ────────────────────── */}
      <section aria-labelledby="nav-heading">
        <h2
          id="nav-heading"
          className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]"
        >
          Content Sections
        </h2>
        <nav aria-label="Admin content sections">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center justify-between rounded-lg border border-[var(--border-color)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--text-color)] transition-colors hover:border-[var(--text-color)] hover:bg-[var(--background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-color)]"
                >
                  {link.label}
                  {/* Chevron icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-[var(--muted)]"
                    aria-hidden="true"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </div>
  )
}
