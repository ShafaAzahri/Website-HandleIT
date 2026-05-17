'use client'

/**
 * TeamMemberForm — shared Client Component for create and edit flows.
 *
 * Uses useActionState to wire the form to the appropriate server action
 * (createTeamMember or updateTeamMember). Displays inline field errors via
 * FormField and uses MediaPicker for the photo_url field.
 *
 * The server actions accept (formData) / (id, formData) respectively.
 * useActionState requires (prevState, formData), so we wrap each action
 * in a local adapter — the adapter is never serialised to the server.
 *
 * Requirements: 17.2, 17.3, 17.5, 22.3, 22.4
 */

import { useActionState, useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/admin/FormField'
import MediaPicker from '@/components/admin/MediaPicker'
import { createTeamMember, updateTeamMember, type ActionResult } from '@/actions/team'
import type { TeamMember } from '@/lib/types'

// ── Types ──────────────────────────────────────────────────────────────────

type FormState = ActionResult | undefined

interface TeamMemberFormProps {
  mode: 'create'
  member?: undefined
}

interface TeamMemberEditFormProps {
  mode: 'edit'
  member: TeamMember
}

type Props = TeamMemberFormProps | TeamMemberEditFormProps

// ── Input class helper ─────────────────────────────────────────────────────

const inputClass =
  'w-full rounded-md border border-[var(--border-color)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--text-color)] placeholder-[var(--muted)] outline-none transition focus:border-[var(--text-color)] focus:ring-1 focus:ring-[var(--text-color)] disabled:opacity-50'

// ── Component ──────────────────────────────────────────────────────────────

export default function TeamMemberForm({ mode, member }: Props) {
  const router = useRouter()

  // Track photo_url in state so MediaPicker can update it and we can
  // include it as a hidden input for the form submission.
  const [photoUrl, setPhotoUrl] = useState<string>(member?.photo_url ?? '')

  // ── Action adapters ──────────────────────────────────────────────────────

  async function createAction(
    _prevState: FormState,
    formData: FormData
  ): Promise<FormState> {
    const result = await createTeamMember(formData)
    if (!result.error && !result.fieldErrors) {
      router.push('/admin/team')
    }
    return result
  }

  async function editAction(
    _prevState: FormState,
    formData: FormData
  ): Promise<FormState> {
    const result = await updateTeamMember(member!.id, formData)
    if (!result.error && !result.fieldErrors) {
      router.push('/admin/team')
    }
    return result
  }

  const action = mode === 'create' ? createAction : editAction

  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    undefined
  )

  const fieldErrors = state?.fieldErrors ?? {}

  return (
    <form action={formAction} noValidate className="space-y-5">
      {/* ── Top-level error ──────────────────────────────────────── */}
      {state?.error && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
        >
          {state.error}
        </p>
      )}

      {/* ── Name ─────────────────────────────────────────────────── */}
      <FormField
        label="Name"
        htmlFor="name"
        required
        error={fieldErrors.name?.[0]}
      >
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={member?.name ?? ''}
          placeholder="e.g. Budi Santoso"
          required
          className={inputClass}
        />
      </FormField>

      {/* ── Role ─────────────────────────────────────────────────── */}
      <FormField
        label="Role"
        htmlFor="role"
        required
        error={fieldErrors.role?.[0]}
      >
        <input
          id="role"
          name="role"
          type="text"
          defaultValue={member?.role ?? ''}
          placeholder="e.g. Lead Developer"
          required
          className={inputClass}
        />
      </FormField>

      {/* ── Bio ──────────────────────────────────────────────────── */}
      <FormField
        label="Bio"
        htmlFor="bio"
        error={fieldErrors.bio?.[0]}
      >
        <textarea
          id="bio"
          name="bio"
          rows={4}
          defaultValue={member?.bio ?? ''}
          placeholder="A short bio about this team member…"
          className={inputClass}
          style={{ resize: 'vertical' }}
        />
      </FormField>

      {/* ── Photo ────────────────────────────────────────────────── */}
      <FormField
        label="Photo"
        htmlFor="photo_url"
        required
        error={fieldErrors.photo_url?.[0]}
      >
        {/* Hidden input carries the URL value into FormData */}
        <input type="hidden" name="photo_url" value={photoUrl} />
        <MediaPicker
          value={photoUrl || undefined}
          onSelect={(url) => setPhotoUrl(url)}
          label="Choose photo"
        />
      </FormField>

      {/* ── Published ────────────────────────────────────────────── */}
      <FormField
        label="Published"
        htmlFor="is_published"
        error={fieldErrors.is_published?.[0]}
      >
        <div className="flex items-center gap-3">
          <select
            id="is_published"
            name="is_published"
            defaultValue={member ? String(member.is_published) : 'false'}
            className={inputClass}
            style={{ width: 'auto' }}
          >
            <option value="false">Draft</option>
            <option value="true">Published</option>
          </select>
        </div>
      </FormField>

      {/* ── Sort order ───────────────────────────────────────────── */}
      <FormField
        label="Sort Order"
        htmlFor="sort_order"
        error={fieldErrors.sort_order?.[0]}
      >
        <input
          id="sort_order"
          name="sort_order"
          type="number"
          min={0}
          step={1}
          defaultValue={member?.sort_order ?? 0}
          className={inputClass}
          style={{ width: '8rem' }}
        />
      </FormField>

      {/* ── Actions ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-[var(--text-color)] px-5 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending
            ? mode === 'create'
              ? 'Creating…'
              : 'Saving…'
            : mode === 'create'
              ? 'Create Team Member'
              : 'Save Changes'}
        </button>
        <a
          href="/admin/team"
          className="rounded-lg border border-[var(--border-color)] px-5 py-2 text-sm font-medium text-[var(--text-color)] transition hover:opacity-80"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
