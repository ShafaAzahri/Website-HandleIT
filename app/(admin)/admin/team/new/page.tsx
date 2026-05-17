import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import TeamMemberForm from '../TeamMemberForm'

export const metadata: Metadata = {
  title: 'New Team Member — HandleIT CMS',
}

/**
 * New team member page — Server Component shell.
 *
 * Auth-guards the route then renders the shared TeamMemberForm client
 * component in "create" mode.
 *
 * Requirements: 17.2, 17.5
 */
export default async function NewTeamMemberPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div>
        <Link
          href="/admin/team"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--text-color)] transition-colors"
        >
          <span aria-hidden="true">←</span>
          Back to Team
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          New Team Member
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Add a new member to the team shown on the About page.
        </p>
      </div>

      {/* ── Form card ──────────────────────────────────────────────── */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-6">
        <TeamMemberForm mode="create" />
      </div>
    </div>
  )
}
