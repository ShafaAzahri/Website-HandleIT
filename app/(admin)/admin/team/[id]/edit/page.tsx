import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { TeamMember } from '@/lib/types'
import TeamMemberForm from '../../TeamMemberForm'

export const metadata: Metadata = {
  title: 'Edit Team Member — HandleIT CMS',
}

/**
 * Edit team member page — Server Component.
 *
 * Fetches the team member by ID and pre-populates the shared TeamMemberForm
 * client component in "edit" mode.
 *
 * Requirements: 17.3, 17.5
 */
export default async function EditTeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  const { id } = await params

  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    notFound()
  }

  const member = data as TeamMember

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
          Edit Team Member
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Update <span className="font-medium text-[var(--text-color)]">{member.name}</span>'s profile.
        </p>
      </div>

      {/* ── Form card ──────────────────────────────────────────────── */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-6">
        <TeamMemberForm mode="edit" member={member} />
      </div>
    </div>
  )
}
