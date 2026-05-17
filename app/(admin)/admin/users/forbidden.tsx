import Link from 'next/link'

/**
 * Forbidden page — rendered when `forbidden()` is called from the users page.
 * Next.js returns HTTP 403 and renders this component.
 *
 * Requirement 13.3: Editor role requesting /admin/users receives HTTP 403.
 */
export default function UsersForbidden() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p
        className="mb-2 text-6xl font-bold tabular-nums"
        style={{ color: 'var(--muted)' }}
        aria-hidden="true"
      >
        403
      </p>
      <h1
        className="mb-2 text-xl font-semibold"
        style={{ color: 'var(--text-color)' }}
      >
        Access Denied
      </h1>
      <p className="mb-6 max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
        You don&apos;t have permission to manage users. This section is
        restricted to admin accounts.
      </p>
      <Link
        href="/admin"
        className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          borderColor: 'var(--border-color)',
          color: 'var(--text-color)',
          backgroundColor: 'transparent',
        }}
      >
        Back to Dashboard
      </Link>
    </div>
  )
}
