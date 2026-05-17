'use client'

import { useActionState } from 'react'
import { login } from '@/actions/auth'

// useActionState requires the action to accept (prevState, formData).
// The login server action only accepts (formData), so we wrap it here on
// the client side — the wrapper is never serialised to the server.
type LoginState = { error?: string } | undefined

async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  // login() either redirects (success) or returns { error } (failure).
  return login(formData)
}

interface LoginFormProps {
  returnTo?: string
}

export default function LoginForm({ returnTo }: LoginFormProps) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    loginAction,
    undefined
  )

  return (
    <form action={formAction} noValidate>
      {/* Hidden field so the server action can redirect back to the original page */}
      {returnTo && (
        <input type="hidden" name="returnTo" value={returnTo} />
      )}

      <div className="mb-5">
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-[var(--text-color)]"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-color)] placeholder-[var(--muted)] outline-none transition focus:border-[var(--text-color)] focus:ring-1 focus:ring-[var(--text-color)] disabled:opacity-50"
          placeholder="you@handleit.id"
        />
      </div>

      <div className="mb-6">
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-[var(--text-color)]"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-color)] placeholder-[var(--muted)] outline-none transition focus:border-[var(--text-color)] focus:ring-1 focus:ring-[var(--text-color)] disabled:opacity-50"
          placeholder="••••••••"
        />
      </div>

      {/* Inline error — shown only on failed login (Requirement 12.3) */}
      {state?.error && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[var(--text-color)] px-4 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
