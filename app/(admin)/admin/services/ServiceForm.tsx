'use client'

/**
 * ServiceForm — shared Client Component for create and edit service forms.
 *
 * Uses useActionState to wire to either createService or updateService.
 * Displays all validation errors simultaneously (Requirement 22.4).
 * On success the parent action redirects server-side, so no client redirect
 * is needed here.
 *
 * Requirements: 15.2, 15.3, 15.5, 22.3, 22.4
 */

import { useActionState } from 'react'
import FormField from '@/components/admin/FormField'
import type { ActionResult } from '@/actions/services'
import type { ServiceRecord } from '@/lib/types'

// Input class shared across all text inputs / textareas / selects
const inputClass =
  'w-full rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-color)] placeholder-[var(--muted)] outline-none transition focus:border-[var(--text-color)] focus:ring-1 focus:ring-[var(--text-color)] disabled:opacity-50'

/**
 * The underlying server action shape — accepts only FormData.
 * ServiceForm wraps it to satisfy useActionState's (prevState, formData) signature.
 */
type ServerAction = (formData: FormData) => Promise<ActionResult>

interface ServiceFormProps {
  /** The server action to call on submit (createService or updateService.bind(null, id)) */
  action: ServerAction
  /** Pre-populated values for the edit form */
  defaultValues?: Partial<ServiceRecord>
  /** Label for the submit button */
  submitLabel?: string
}

export default function ServiceForm({
  action,
  defaultValues,
  submitLabel = 'Save',
}: ServiceFormProps) {
  // Wrap the server action to satisfy useActionState's (prevState, formData) signature.
  async function wrappedAction(
    _prevState: ActionResult | undefined,
    formData: FormData
  ): Promise<ActionResult> {
    return action(formData)
  }

  const [state, formAction, pending] = useActionState<ActionResult | undefined, FormData>(
    wrappedAction,
    undefined
  )

  const errors = state?.success === false ? state.errors : undefined
  const globalError = state?.success === false && !state.errors ? state.error : undefined

  return (
    <form action={formAction} noValidate className="space-y-5">
      {/* Global / DB error */}
      {globalError && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
        >
          {globalError}
        </p>
      )}

      {/* Name */}
      <FormField
        label="Name"
        htmlFor="name"
        required
        error={errors?.name?.[0]}
      >
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={defaultValues?.name ?? ''}
          placeholder="e.g. Website Development"
          className={inputClass}
          aria-describedby={errors?.name ? 'name-error' : undefined}
        />
      </FormField>

      {/* Description */}
      <FormField
        label="Description"
        htmlFor="description"
        required
        error={errors?.description?.[0]}
      >
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={defaultValues?.description ?? ''}
          placeholder="Describe the service offering…"
          className={inputClass}
          aria-describedby={errors?.description ? 'description-error' : undefined}
        />
      </FormField>

      {/* Category */}
      <FormField
        label="Category"
        htmlFor="category"
        required
        error={errors?.category?.[0]}
      >
        <input
          id="category"
          name="category"
          type="text"
          defaultValue={defaultValues?.category ?? ''}
          placeholder="e.g. Web, IoT, Consulting"
          className={inputClass}
          aria-describedby={errors?.category ? 'category-error' : undefined}
        />
      </FormField>

      {/* Price minimum */}
      <FormField
        label="Minimum Price (Rp)"
        htmlFor="price_min"
        required
        error={errors?.price_min?.[0]}
      >
        <input
          id="price_min"
          name="price_min"
          type="number"
          min="0"
          step="1000"
          defaultValue={defaultValues?.price_min ?? ''}
          placeholder="e.g. 500000"
          className={inputClass}
          aria-describedby={errors?.price_min ? 'price_min-error' : undefined}
        />
      </FormField>

      {/* Checkboxes row */}
      <div className="flex flex-wrap gap-6">
        {/* is_published */}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-color)]">
          <input
            type="checkbox"
            name="is_published"
            value="on"
            defaultChecked={defaultValues?.is_published ?? false}
            className="h-4 w-4 rounded border-[var(--border-color)] accent-[var(--text-color)]"
          />
          Published
        </label>

        {/* is_featured */}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-color)]">
          <input
            type="checkbox"
            name="is_featured"
            value="on"
            defaultChecked={defaultValues?.is_featured ?? false}
            className="h-4 w-4 rounded border-[var(--border-color)] accent-[var(--text-color)]"
          />
          Featured
        </label>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-[var(--text-color)] px-5 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Saving…' : submitLabel}
        </button>
        <a
          href="/admin/services"
          className="text-sm text-[var(--muted)] hover:text-[var(--text-color)] transition-colors"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
