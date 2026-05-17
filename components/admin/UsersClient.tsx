'use client'

/**
 * UsersClient — interactive portion of the /admin/users page.
 *
 * Handles:
 * - Invite form (email + role select) wired to `inviteUser` server action
 * - Per-row role change dropdown wired to `changeUserRole`
 * - Per-row remove button with ConfirmDialog before calling `removeUser`
 *
 * Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7
 */

import { useState, useTransition, useActionState } from 'react'
import { inviteUser, changeUserRole, removeUser } from '@/actions/users'
import ConfirmDialog from '@/components/admin/ConfirmDialog'
import type { CmsUser, UserRole } from '@/lib/types'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface UserRow extends CmsUser {
  // email, id, role, created_at all come from CmsUser
}

interface UsersClientProps {
  users: UserRow[]
  currentUserId: string
}

// ---------------------------------------------------------------------------
// Invite form state
// ---------------------------------------------------------------------------

type InviteState = {
  error?: string
  success?: boolean
}

const INVITE_INITIAL: InviteState = {}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function RoleBadge({ role }: { role: UserRole }) {
  const isAdmin = role === 'admin'
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
      style={{
        backgroundColor: isAdmin ? 'rgba(99,102,241,0.15)' : 'rgba(161,161,170,0.15)',
        color: isAdmin ? '#818cf8' : 'var(--muted)',
      }}
    >
      {role}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Invite form — uses useActionState for pending/error feedback
// ---------------------------------------------------------------------------

function InviteForm() {
  const [state, formAction, pending] = useActionState<InviteState, FormData>(
    async (_prev: InviteState, formData: FormData) => {
      const result = await inviteUser(formData)
      if (!result.success) return { error: result.error }
      return { success: true }
    },
    INVITE_INITIAL
  )

  return (
    <section
      aria-labelledby="invite-heading"
      className="rounded-xl border p-5"
      style={{
        borderColor: 'var(--border-color)',
        backgroundColor: 'var(--surface)',
      }}
    >
      <h2
        id="invite-heading"
        className="mb-4 text-sm font-semibold"
        style={{ color: 'var(--text-color)' }}
      >
        Invite New User
      </h2>

      {state.success && (
        <p
          role="status"
          className="mb-3 rounded-lg border border-green-800 bg-green-950/30 px-3 py-2 text-sm text-green-400"
        >
          Invitation sent successfully.
        </p>
      )}

      {state.error && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-800 bg-red-950/30 px-3 py-2 text-sm text-red-400"
        >
          {state.error}
        </p>
      )}

      <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        {/* Email */}
        <div className="flex-1">
          <label
            htmlFor="invite-email"
            className="mb-1 block text-xs font-medium"
            style={{ color: 'var(--muted)' }}
          >
            Email address
          </label>
          <input
            id="invite-email"
            name="email"
            type="email"
            required
            placeholder="team@handleit.id"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          />
        </div>

        {/* Role */}
        <div>
          <label
            htmlFor="invite-role"
            className="mb-1 block text-xs font-medium"
            style={{ color: 'var(--muted)' }}
          >
            Role
          </label>
          <select
            id="invite-role"
            name="role"
            defaultValue="editor"
            className="rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          >
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
          style={{ backgroundColor: '#6366f1' }}
        >
          {pending ? 'Sending…' : 'Send Invite'}
        </button>
      </form>
    </section>
  )
}

// ---------------------------------------------------------------------------
// User row — role change + remove
// ---------------------------------------------------------------------------

interface UserRowActionsProps {
  user: UserRow
  currentUserId: string
}

function UserRowActions({ user, currentUserId }: UserRowActionsProps) {
  const [isPending, startTransition] = useTransition()
  const [roleError, setRoleError] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const isSelf = user.id === currentUserId

  function handleRoleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newRole = e.target.value as UserRole
    setRoleError(null)
    startTransition(async () => {
      const result = await changeUserRole(user.id, newRole)
      if (!result.success) {
        setRoleError(result.error ?? 'Failed to update role')
      }
    })
  }

  function handleRemoveConfirm() {
    setConfirmOpen(false)
    setRemoveError(null)
    startTransition(async () => {
      const result = await removeUser(user.id)
      if (!result.success) {
        setRemoveError(result.error ?? 'Failed to remove user')
      }
    })
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        {/* Role change dropdown */}
        <select
          aria-label={`Change role for ${user.email}`}
          defaultValue={user.role}
          onChange={handleRoleChange}
          disabled={isPending}
          className="rounded-lg border px-2 py-1 text-xs outline-none transition-colors focus:ring-2 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--background)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-color)',
          }}
        >
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
        </select>
        {roleError && (
          <p role="alert" className="text-xs text-red-400">
            {roleError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        {/* Remove button */}
        <button
          type="button"
          disabled={isPending || isSelf}
          onClick={() => setConfirmOpen(true)}
          title={isSelf ? 'You cannot remove your own account' : `Remove ${user.email}`}
          className="rounded-md border border-red-800 px-3 py-1 text-xs font-medium text-red-500 transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove
        </button>
        {removeError && (
          <p role="alert" className="text-xs text-red-400">
            {removeError}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Remove user"
        description={`Remove ${user.email} from the CMS? This action cannot be undone.`}
        confirmLabel="Remove"
        onConfirm={handleRemoveConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

export default function UsersClient({ users, currentUserId }: UsersClientProps) {
  return (
    <div className="space-y-8">
      {/* ── Invite form ─────────────────────────────────────────────── */}
      <InviteForm />

      {/* ── Users table ─────────────────────────────────────────────── */}
      <section aria-labelledby="users-table-heading">
        <h2
          id="users-table-heading"
          className="mb-4 text-sm font-semibold uppercase tracking-wider"
          style={{ color: 'var(--muted)' }}
        >
          Current Users ({users.length})
        </h2>

        <div
          className="overflow-x-auto rounded-xl border"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <table
            className="w-full text-sm"
            style={{ color: 'var(--text-color)' }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: 'var(--surface)',
                }}
              >
                <th
                  scope="col"
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: 'var(--muted)' }}
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: 'var(--muted)' }}
                >
                  Role
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: 'var(--muted)' }}
                >
                  Created
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-medium"
                  style={{ color: 'var(--muted)' }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center"
                    style={{ color: 'var(--muted)' }}
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user, idx) => (
                  <tr
                    key={user.id}
                    style={{
                      borderTop:
                        idx === 0
                          ? undefined
                          : '1px solid var(--border-color)',
                    }}
                    className="transition-colors hover:bg-white/5"
                  >
                    {/* Email */}
                    <td className="px-4 py-3">
                      <span className="font-medium">{user.email}</span>
                      {user.id === currentUserId && (
                        <span
                          className="ml-2 text-xs"
                          style={{ color: 'var(--muted)' }}
                        >
                          (you)
                        </span>
                      )}
                    </td>

                    {/* Role badge */}
                    <td className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </td>

                    {/* Created timestamp */}
                    <td
                      className="px-4 py-3 tabular-nums"
                      style={{ color: 'var(--muted)' }}
                    >
                      {formatDate(user.created_at)}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-start justify-end gap-3">
                        <UserRowActions
                          user={user}
                          currentUserId={currentUserId}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
