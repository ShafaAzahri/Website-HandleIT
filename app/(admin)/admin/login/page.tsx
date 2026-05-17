import type { Metadata } from 'next'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign in',
}

/**
 * Admin login page — Requirements 12.1, 12.2, 12.3
 *
 * Server Component: reads `returnTo` from searchParams and passes it to the
 * LoginForm client component, which wires the form to the `login` server
 * action via `useActionState`.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>
}) {
  const { returnTo } = await searchParams

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-sm">
        {/* Brand mark */}
        <div className="mb-8 text-center">
          <span className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
            HandleIT
          </span>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Sign in to the admin panel
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-8">
          <LoginForm returnTo={returnTo} />
        </div>
      </div>
    </div>
  )
}
