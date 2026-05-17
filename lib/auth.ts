import 'server-only'
import { cookies } from 'next/headers'
import { decrypt, type SessionPayload } from '@/lib/session'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { CmsUser } from '@/lib/types'

// ---------------------------------------------------------------------------
// getSession
// ---------------------------------------------------------------------------

/**
 * Reads the `session` HttpOnly cookie and decrypts it.
 *
 * Returns the verified `SessionPayload` when a valid, non-expired session
 * exists, or `null` when the cookie is absent, malformed, or expired.
 *
 * Requirements: 13.2, 13.4
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  return decrypt(token)
}

// ---------------------------------------------------------------------------
// getCurrentUser
// ---------------------------------------------------------------------------

/**
 * Resolves the currently authenticated CMS user.
 *
 * 1. Reads and decrypts the session cookie via `getSession()`.
 * 2. Queries the `user_roles` table to confirm the role stored in the DB
 *    (the source of truth for authorization — not the JWT claim alone).
 * 3. Returns a `CmsUser` object combining the session identity with the
 *    DB-resolved role, or `null` if there is no valid session or no matching
 *    role record.
 *
 * Used by all admin Server Components to enforce role-based rendering.
 *
 * Requirements: 13.2, 13.3, 13.4
 */
export async function getCurrentUser(): Promise<CmsUser | null> {
  const session = await getSession()
  if (!session) return null

  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('user_roles')
    .select('role, created_at')
    .eq('user_id', session.userId)
    .single()

  if (error || !data) return null

  return {
    id: session.userId,
    email: session.email,
    role: data.role as CmsUser['role'],
    created_at: data.created_at,
  }
}
