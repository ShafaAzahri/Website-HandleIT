import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { TeamMember } from '@/lib/types'
import TeamTableClient from './TeamTableClient'

export const metadata: Metadata = {
  title: 'Team — HandleIT CMS',
}

/**
 * Admin team list page — Server Component.
 *
 * Fetches all team members ordered by sort_order and renders them in a
 * DataTable with photo thumbnail, name, role, and published state columns.
 *
 * Requirements: 17.1, 17.4
 */
export default async function AdminTeamPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  const supabase = await createServerSupabaseClient()

  const { data: members, error } = await supabase
    .from('team_members')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    console.error(JSON.stringify({ error: String(error), context: 'AdminTeamPage' }))
  }

  const rows: TeamMember[] = members ?? []

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
            Team
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage team member profiles shown on the About page.
          </p>
        </div>
        <Link
          href="/admin/team/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--text-color)] px-4 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span aria-hidden="true">+</span>
          New Team Member
        </Link>
      </div>

      {/* ── Table ──────────────────────────────────────────────────── */}
      <TeamTableClient members={rows} />
    </div>
  )
}
