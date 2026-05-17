import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { forbidden } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import UsersClient from '@/components/admin/UsersClient'
import type { CmsUser } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Users — HandleIT CMS',
}

/**
 * Users admin page — Server Component.
 *
 * - Calls `getCurrentUser()` to resolve the authenticated user and their role.
 * - Returns HTTP 403 via `forbidden()` if the caller is an editor (Req 13.3).
 * - Fetches all CMS users by joining `user_roles` with `auth.users` via the
 *   service-role admin API (bypasses RLS to read auth emails).
 * - Renders `UsersClient` with the user list and current user id.
 *
 * Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7, 13.3
 */
export default async function UsersPage() {
  // 1. Resolve current user — proxy handles unauthenticated redirects, but
  //    guard here as a safety net.
  const currentUser = await getCurrentUser()
  if (!currentUser) {
    redirect('/admin/login')
  }

  // 2. Enforce admin-only access — editors receive HTTP 403 (Req 13.3)
  if (currentUser.role !== 'admin') {
    forbidden()
  }

  // 3. Fetch all users: join user_roles with auth.users to get emails.
  //    The service-role client bypasses RLS and can read auth.users.
  const adminClient = createServiceRoleClient()

  // List all auth users (paginated — default page size is 50; for a CMS
  // team this is more than sufficient, but we handle the full list).
  const { data: authData, error: authError } =
    await adminClient.auth.admin.listUsers({ perPage: 1000 })

  // Fetch all role records
  const { data: roleRows, error: roleError } = await adminClient
    .from('user_roles')
    .select('user_id, role, created_at')
    .order('created_at', { ascending: true })

  if (authError || roleError) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        authError: String(authError),
        roleError: String(roleError),
        context: 'UsersPage.fetchUsers',
      })
    )
    // Render an empty list rather than crashing — the error is logged.
  }

  // Build a lookup map: userId → email
  const emailMap = new Map<string, string>(
    (authData?.users ?? []).map((u) => [u.id, u.email ?? ''])
  )

  // Merge into CmsUser array
  const users: CmsUser[] = (roleRows ?? []).map((row) => ({
    id: row.user_id,
    email: emailMap.get(row.user_id) ?? '(unknown)',
    role: row.role as CmsUser['role'],
    created_at: row.created_at,
  }))

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--text-color)' }}
        >
          Users
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Manage CMS team members and their access roles.
        </p>
      </div>

      {/* ── Interactive section (invite + table) ────────────────────── */}
      <UsersClient users={users} currentUserId={currentUser.id} />
    </div>
  )
}
