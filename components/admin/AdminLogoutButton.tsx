'use client'

import { logout } from '@/actions/auth'

/**
 * Client Component — wraps the `logout` Server Action in a form so it can
 * be triggered from a button inside the admin header.
 *
 * Requirements: 12.4
 */
export default function AdminLogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--muted)] hover:text-[var(--text-color)]"
      >
        Sign out
      </button>
    </form>
  )
}
