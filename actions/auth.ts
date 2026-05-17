'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { encrypt, getSessionExpiry } from '@/lib/session'
import type { UserRole } from '@/lib/session'

// ---------------------------------------------------------------------------
// login
// ---------------------------------------------------------------------------

/**
 * Authenticates a CMS user with email and password.
 *
 * On success: encrypts a session JWT into an HttpOnly cookie and redirects
 * to `returnTo` (if provided and safe) or `/admin`.
 *
 * On failure: returns `{ error }` without establishing any session.
 *
 * Requirements: 12.2, 12.3
 */
export async function login(
  formData: FormData
): Promise<{ error?: string }> {
  const email = formData.get('email')
  const password = formData.get('password')
  const returnTo = formData.get('returnTo')

  // Basic presence check — the form should enforce this, but guard here too
  if (typeof email !== 'string' || typeof password !== 'string') {
    return { error: 'Invalid email or password' }
  }

  const supabase = await createServerSupabaseClient()

  // Attempt Supabase Auth sign-in
  const { data, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError || !data.user) {
    // Never expose internal Supabase error messages to the client
    return { error: 'Invalid email or password' }
  }

  // Resolve the user's CMS role from the database (source of truth)
  const { data: roleData, error: roleError } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', data.user.id)
    .single()

  if (roleError || !roleData) {
    // Authenticated in Supabase Auth but has no CMS role — deny access
    return { error: 'Invalid email or password' }
  }

  // Build and encrypt the session JWT
  const sessionToken = await encrypt({
    userId: data.user.id,
    email: data.user.email ?? email,
    role: roleData.role as UserRole,
  })

  // Persist the session in an HttpOnly cookie
  const cookieStore = await cookies()
  cookieStore.set('session', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: getSessionExpiry(),
    path: '/',
  })

  // Determine redirect destination — only allow relative paths to prevent
  // open-redirect attacks
  const destination =
    typeof returnTo === 'string' &&
    returnTo.startsWith('/') &&
    !returnTo.startsWith('//')
      ? returnTo
      : '/admin'

  // redirect() throws internally — must be called outside try/catch
  redirect(destination)
}

// ---------------------------------------------------------------------------
// logout
// ---------------------------------------------------------------------------

/**
 * Terminates the current CMS session by deleting the session cookie and
 * redirecting to the login page.
 *
 * Requirements: 12.4
 */
export async function logout(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('session')

  // redirect() throws internally — must be called outside try/catch
  redirect('/admin/login')
}
