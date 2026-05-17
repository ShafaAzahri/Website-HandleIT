'use client'

/**
 * BlogPostForm — shared client component for creating and editing blog posts.
 *
 * Uses React's useActionState to wire up the server action and display
 * inline field-level validation errors via FormField.
 *
 * In "create" mode it calls createBlogPost.
 * In "edit" mode it calls updateBlogPost bound to the post id.
 *
 * Requirements: 18.2, 18.3, 18.5, 18.6, 22.3, 22.4
 */

import { useActionState, useState, useId, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import FormField from '@/components/admin/FormField'
import MediaPicker from '@/components/admin/MediaPicker'
import { createBlogPost, updateBlogPost, type ActionResult } from '@/actions/blog'
import type { BlogPost } from '@/lib/types'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CreateMode = {
  mode: 'create'
  post?: undefined
}

type EditMode = {
  mode: 'edit'
  post: BlogPost
}

type BlogPostFormProps = CreateMode | EditMode

// useActionState requires the action signature: (prevState: S, formData: FormData) => Promise<S>
// The underlying server actions don't have prevState, so we wrap them here.
type FormAction = (prevState: ActionResult, formData: FormData) => Promise<ActionResult>

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

const initialState: ActionResult = { success: false }

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BlogPostForm({ mode, post }: BlogPostFormProps) {
  const router = useRouter()

  // ── Cover image state (controlled outside FormData) ───────────────────────
  const [coverImage, setCoverImage] = useState<string>(post?.cover_image ?? '')

  // ── Wrap the server action to match useActionState's expected signature ────
  // useMemo ensures the same function reference is used across renders so
  // useActionState doesn't reset on every render.
  const action: FormAction = useMemo(() => {
    if (mode === 'edit') {
      return (_prevState: ActionResult, formData: FormData) =>
        updateBlogPost(post.id, formData)
    }
    return (_prevState: ActionResult, formData: FormData) =>
      createBlogPost(formData)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, mode === 'edit' ? post.id : null])

  const [state, formAction, pending] = useActionState(action, initialState)

  // ── Redirect to list on success ───────────────────────────────────────────
  useEffect(() => {
    if (state.success) {
      router.push('/admin/blog')
      router.refresh()
    }
  }, [state.success, router])

  // ── Unique ids for accessibility ──────────────────────────────────────────
  const titleId = useId()
  const slugId = useId()
  const contentId = useId()
  const publishStateId = useId()
  const publishedAtId = useId()

  return (
    <form action={formAction} className="space-y-6">
      {/* Hidden field for cover_image (controlled by MediaPicker) */}
      <input type="hidden" name="cover_image" value={coverImage} />

      {/* ── Global error ─────────────────────────────────────────── */}
      {!state.success && state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400"
        >
          {state.error}
        </div>
      )}

      {/* ── Card wrapper ─────────────────────────────────────────── */}
      <div
        className="rounded-xl border p-6 space-y-5"
        style={{
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--surface)',
        }}
      >
        {/* Title */}
        <FormField
          label="Title"
          htmlFor={titleId}
          required
          error={state.errors?.title?.[0]}
        >
          <input
            id={titleId}
            name="title"
            type="text"
            defaultValue={post?.title ?? ''}
            required
            placeholder="My awesome post"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          />
        </FormField>

        {/* Slug */}
        <FormField
          label="Slug"
          htmlFor={slugId}
          required
          error={state.errors?.slug?.[0]}
        >
          <input
            id={slugId}
            name="slug"
            type="text"
            defaultValue={post?.slug ?? ''}
            required
            placeholder="my-awesome-post"
            pattern="[a-z0-9\-]+"
            title="Lowercase letters, numbers, and hyphens only"
            className="w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          />
        </FormField>

        {/* Content */}
        <FormField
          label="Content"
          htmlFor={contentId}
          required
          error={state.errors?.content?.[0]}
        >
          <textarea
            id={contentId}
            name="content"
            defaultValue={post?.content ?? ''}
            required
            rows={12}
            placeholder="Write your post content here…"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 resize-y"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          />
        </FormField>

        {/* Publish state */}
        <FormField
          label="Publish State"
          htmlFor={publishStateId}
          required
          error={state.errors?.publish_state?.[0]}
        >
          <select
            id={publishStateId}
            name="publish_state"
            defaultValue={post?.publish_state ?? 'draft'}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </FormField>

        {/* Published at (optional) */}
        <FormField
          label="Published Date (optional)"
          htmlFor={publishedAtId}
          error={state.errors?.published_at?.[0]}
        >
          <input
            id={publishedAtId}
            name="published_at"
            type="datetime-local"
            defaultValue={
              post?.published_at
                ? post.published_at.slice(0, 16) // "YYYY-MM-DDTHH:mm"
                : ''
            }
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: 'var(--background)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
            }}
          />
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Leave blank to use the current time when publishing.
          </p>
        </FormField>

        {/* Cover image */}
        <FormField
          label="Cover Image"
          error={state.errors?.cover_image?.[0]}
        >
          <MediaPicker
            value={coverImage || undefined}
            onSelect={setCoverImage}
            label="Choose cover image"
          />
        </FormField>
      </div>

      {/* ── Actions ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--text-color)',
            color: 'var(--background)',
          }}
        >
          {pending
            ? mode === 'create'
              ? 'Creating…'
              : 'Saving…'
            : mode === 'create'
              ? 'Create Post'
              : 'Save Changes'}
        </button>

        <a
          href="/admin/blog"
          className="text-sm text-[var(--muted)] hover:text-[var(--text-color)] transition-colors"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
