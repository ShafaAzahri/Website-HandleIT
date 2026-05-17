'use client'

/**
 * PortfolioForm — shared Client Component form for creating and editing
 * portfolio items.
 *
 * Uses useActionState to wire up the server action and display inline
 * field-level validation errors via FormField.
 *
 * Requirements: 16.2, 16.3, 16.5, 16.6, 16.7, 22.3, 22.4
 */

import { useActionState, useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/admin/FormField'
import MediaPicker from '@/components/admin/MediaPicker'
import type { ActionResult } from '@/actions/portfolio'
import type { PortfolioItem } from '@/lib/types'

// ── Input class shared across all text inputs / textareas ─────────────────
const inputClass =
  'w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 disabled:opacity-50'
const inputStyle = {
  backgroundColor: 'var(--surface)',
  borderColor: 'var(--border-color)',
  color: 'var(--text-color)',
}

// ── Types ──────────────────────────────────────────────────────────────────

type FormState =
  | { success: true }
  | { success: false; errors: Record<string, string[]> }
  | { success: false; error: string }
  | undefined

interface PortfolioFormProps {
  /**
   * The server action to call on submit.
   * Accepts the raw server action signature (formData only) — the form
   * wraps it internally to satisfy useActionState's (prevState, formData) shape.
   */
  action: (formData: FormData) => Promise<ActionResult>
  /** Pre-populated values for the edit form. */
  defaultValues?: Partial<PortfolioItem>
  /** Submit button label. */
  submitLabel?: string
}

// ── Component ──────────────────────────────────────────────────────────────

export default function PortfolioForm({
  action,
  defaultValues,
  submitLabel = 'Save',
}: PortfolioFormProps) {
  const router = useRouter()

  // Images are managed as local state so MediaPicker can add/remove URLs.
  const [images, setImages] = useState<string[]>(defaultValues?.images ?? [])

  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (_prevState, formData) => {
      // Inject the images array into the FormData before submitting.
      // Each URL is appended under the key "images".
      images.forEach((url) => formData.append('images', url))
      const result = await action(formData)
      if (result.success) {
        router.push('/admin/portfolio')
      }
      return result
    },
    undefined
  )

  // Helper: extract first error string for a field
  const fieldError = (key: string): string | undefined => {
    if (!state || state.success) return undefined
    if ('errors' in state) return state.errors[key]?.[0]
    return undefined
  }

  const addImage = (url: string) => {
    setImages((prev) => (prev.includes(url) ? prev : [...prev, url]))
  }

  const removeImage = (url: string) => {
    setImages((prev) => prev.filter((u) => u !== url))
  }

  return (
    <form action={formAction} noValidate className="space-y-6">
      {/* ── Global error ─────────────────────────────────────────── */}
      {state && !state.success && 'error' in state && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {state.error}
        </p>
      )}

      {/* ── Title ────────────────────────────────────────────────── */}
      <FormField label="Title" required error={fieldError('title')} htmlFor="title">
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={defaultValues?.title ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="My Awesome Project"
        />
      </FormField>

      {/* ── Slug ─────────────────────────────────────────────────── */}
      <FormField
        label="Slug"
        required
        error={fieldError('slug')}
        htmlFor="slug"
      >
        <input
          id="slug"
          name="slug"
          type="text"
          required
          defaultValue={defaultValues?.slug ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="my-awesome-project"
        />
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          Lowercase letters, numbers, and hyphens only. Must be unique.
        </p>
      </FormField>

      {/* ── Category ─────────────────────────────────────────────── */}
      <FormField label="Category" required error={fieldError('category')} htmlFor="category">
        <input
          id="category"
          name="category"
          type="text"
          required
          defaultValue={defaultValues?.category ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="e.g. Web Development, IoT"
        />
      </FormField>

      {/* ── Problem ──────────────────────────────────────────────── */}
      <FormField label="Problem" required error={fieldError('problem')} htmlFor="problem">
        <textarea
          id="problem"
          name="problem"
          required
          rows={4}
          defaultValue={defaultValues?.problem ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="Describe the client's problem or challenge…"
        />
      </FormField>

      {/* ── Solution ─────────────────────────────────────────────── */}
      <FormField label="Solution" required error={fieldError('solution')} htmlFor="solution">
        <textarea
          id="solution"
          name="solution"
          required
          rows={4}
          defaultValue={defaultValues?.solution ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="Describe the solution HandleIT delivered…"
        />
      </FormField>

      {/* ── Result ───────────────────────────────────────────────── */}
      <FormField label="Result" required error={fieldError('result')} htmlFor="result">
        <textarea
          id="result"
          name="result"
          required
          rows={4}
          defaultValue={defaultValues?.result ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="Describe the measurable outcome or impact…"
        />
      </FormField>

      {/* ── Images (MediaPicker) ──────────────────────────────────── */}
      <FormField
        label="Images"
        required
        error={fieldError('images')}
      >
        <div className="space-y-3">
          {/* Selected images list */}
          {images.length > 0 && (
            <ul className="flex flex-wrap gap-3" aria-label="Selected images">
              {images.map((url) => (
                <li key={url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt="Portfolio image"
                    className="h-20 w-20 rounded-lg border object-cover"
                    style={{ borderColor: 'var(--border-color)' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    aria-label="Remove image"
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white hover:bg-red-600 focus-visible:outline focus-visible:outline-2"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}

          <MediaPicker
            label="Add image"
            value={undefined}
            onSelect={addImage}
          />

          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            At least one image is required.
          </p>
        </div>
      </FormField>

      {/* ── Live URL ─────────────────────────────────────────────── */}
      <FormField label="Live URL" error={fieldError('live_url')} htmlFor="live_url">
        <input
          id="live_url"
          name="live_url"
          type="url"
          defaultValue={defaultValues?.live_url ?? ''}
          disabled={pending}
          className={inputClass}
          style={inputStyle}
          placeholder="https://example.com (optional)"
        />
      </FormField>

      {/* ── Flags ────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-6">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-color)]">
          <input
            type="checkbox"
            name="is_published"
            value="true"
            defaultChecked={defaultValues?.is_published ?? false}
            disabled={pending}
            className="h-4 w-4 rounded border accent-[var(--text-color)]"
            style={{ borderColor: 'var(--border-color)' }}
          />
          Published
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-color)]">
          <input
            type="checkbox"
            name="is_featured"
            value="true"
            defaultChecked={defaultValues?.is_featured ?? false}
            disabled={pending}
            className="h-4 w-4 rounded border accent-[var(--text-color)]"
            style={{ borderColor: 'var(--border-color)' }}
          />
          Featured
        </label>
      </div>

      {/* ── Actions ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-[var(--text-color)] px-5 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Saving…' : submitLabel}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => router.push('/admin/portfolio')}
          className="rounded-lg border px-5 py-2 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-color)' }}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
