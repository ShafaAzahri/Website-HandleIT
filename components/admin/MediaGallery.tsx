'use client'

/**
 * MediaGallery — client component for the /admin/media page.
 *
 * Features:
 * - Gallery grid: thumbnail (next/image), filename, size in KB/MB
 * - Upload button: file input that calls uploadMedia via form action
 * - Inline error display for rejected MIME type or oversized file
 * - Click on asset: opens full-size preview modal
 * - Delete button on each asset: calls deleteMedia with confirmation
 * - Optimistic UI: add/remove assets from local state on upload/delete
 *
 * Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7
 *
 * Accessibility:
 * - Preview modal: role="dialog" + aria-modal + focus trap + Escape key
 * - Each asset tile has an accessible label
 * - Upload errors announced via role="alert"
 */

import { useState, useRef, useId, useEffect, useCallback, useTransition } from 'react'
import Image from 'next/image'
import { uploadMedia, deleteMedia } from '@/actions/media'
import ConfirmDialog from '@/components/admin/ConfirmDialog'
import type { MediaAsset } from '@/lib/types'

// ---------------------------------------------------------------------------
// Constants (mirrors lib/validations/media.ts — kept here for client-side
// pre-validation so the user gets instant feedback without a round-trip)
// ---------------------------------------------------------------------------
const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Format bytes as "X KB" or "X.X MB". */
function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MediaGalleryProps {
  initialAssets: MediaAsset[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function MediaGallery({ initialAssets }: MediaGalleryProps) {
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isUploading, startUploadTransition] = useTransition()

  // Preview modal state
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null)

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null)
  const [isDeleting, startDeleteTransition] = useTransition()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadButtonRef = useRef<HTMLButtonElement>(null)

  // ── Upload handler ──────────────────────────────────────────────────────

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Client-side pre-validation for instant feedback
    if (!(ACCEPTED_MIME_TYPES as readonly string[]).includes(file.type)) {
      setUploadError(
        `Invalid file type "${file.type}". Accepted types: ${ACCEPTED_MIME_TYPES.join(', ')}`
      )
      // Reset input so the same file can be re-selected after fixing
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError(
        `File is too large (${formatSize(file.size)}). Maximum size is 5 MB.`
      )
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setUploadError(null)

    const formData = new FormData()
    formData.append('file', file)

    startUploadTransition(async () => {
      const result = await uploadMedia(formData)

      if (result.error) {
        setUploadError(result.error)
      } else if (result.fieldErrors?.file) {
        // Server-side validation error (e.g. MIME or size)
        setUploadError(result.fieldErrors.file.join(' '))
      } else if (result.asset) {
        // Optimistic: prepend the new asset to the list
        setAssets((prev) => [result.asset!, ...prev])
      }

      // Reset input so the same file can be uploaded again if needed
      if (fileInputRef.current) fileInputRef.current.value = ''
    })
  }

  // ── Delete handler ──────────────────────────────────────────────────────

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    const targetId = deleteTarget.id
    // Optimistic: remove from list immediately
    setAssets((prev) => prev.filter((a) => a.id !== targetId))
    setDeleteTarget(null)

    startDeleteTransition(async () => {
      const result = await deleteMedia(targetId)
      if (result.error) {
        // Rollback: re-fetch would be ideal, but for now surface the error
        // and restore the asset to the list
        setAssets((prev) => {
          // Only restore if not already present (avoid duplicates)
          if (prev.some((a) => a.id === targetId)) return prev
          return [deleteTarget, ...prev]
        })
        setUploadError(result.error)
      }
    })
  }

  // ── Preview modal ───────────────────────────────────────────────────────

  const closePreview = useCallback(() => setPreviewAsset(null), [])

  // Escape key closes preview
  useEffect(() => {
    if (!previewAsset) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closePreview()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [previewAsset, closePreview])

  // Scroll lock while preview is open
  useEffect(() => {
    if (previewAsset) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [previewAsset])

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Upload section ──────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            id="media-upload-input"
            accept={ACCEPTED_MIME_TYPES.join(',')}
            className="sr-only"
            aria-label="Upload image file"
            onChange={handleFileChange}
            disabled={isUploading}
          />

          {/* Visible upload button */}
          <button
            ref={uploadButtonRef}
            type="button"
            onClick={() => {
              setUploadError(null)
              fileInputRef.current?.click()
            }}
            disabled={isUploading}
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
              backgroundColor: 'var(--surface)',
            }}
            aria-busy={isUploading}
          >
            {/* Upload icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            {isUploading ? 'Uploading…' : 'Upload image'}
          </button>

          <span className="text-xs" style={{ color: 'var(--muted)' }}>
            JPEG, PNG, WebP · max 5 MB
          </span>
        </div>

        {/* Inline upload error — Requirement 20.3, 20.4 */}
        {uploadError && (
          <p
            role="alert"
            aria-live="assertive"
            className="text-sm text-red-500"
          >
            {uploadError}
          </p>
        )}
      </div>

      {/* ── Gallery grid — Requirement 20.1 ─────────────────────────── */}
      {assets.length === 0 ? (
        <p className="py-12 text-center text-sm" style={{ color: 'var(--muted)' }}>
          No media assets yet. Upload your first image above.
        </p>
      ) : (
        <div
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          role="list"
          aria-label="Media assets"
        >
          {assets.map((asset) => (
            <AssetTile
              key={asset.id}
              asset={asset}
              onPreview={() => setPreviewAsset(asset)}
              onDeleteRequest={() => setDeleteTarget(asset)}
            />
          ))}
        </div>
      )}

      {/* ── Full-size preview modal — Requirement 20.6 ──────────────── */}
      {previewAsset && (
        <PreviewModal asset={previewAsset} onClose={closePreview} />
      )}

      {/* ── Delete confirmation dialog — Requirement 20.5 ───────────── */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete media asset"
        description={`"${deleteTarget?.filename}" will be permanently removed from storage and the database. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// AssetTile
// ---------------------------------------------------------------------------

interface AssetTileProps {
  asset: MediaAsset
  onPreview: () => void
  onDeleteRequest: () => void
}

function AssetTile({ asset, onPreview, onDeleteRequest }: AssetTileProps) {
  return (
    <div
      role="listitem"
      className="group relative flex flex-col overflow-hidden rounded-xl border transition-colors"
      style={{
        borderColor: 'var(--border-color)',
        backgroundColor: 'var(--surface)',
      }}
    >
      {/* Thumbnail — click opens full-size preview */}
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Preview ${asset.filename}`}
        className="relative aspect-square w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: 'var(--text-color)' }}
      >
        <Image
          src={asset.public_url}
          alt={asset.filename}
          fill
          className="object-cover transition-transform duration-200 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
        />
      </button>

      {/* Metadata + delete */}
      <div className="flex items-start justify-between gap-1 px-2 py-2">
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-xs font-medium"
            style={{ color: 'var(--text-color)' }}
            title={asset.filename}
          >
            {asset.filename}
          </p>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            {formatSize(asset.size_bytes)}
          </p>
        </div>

        {/* Delete button */}
        <button
          type="button"
          onClick={onDeleteRequest}
          aria-label={`Delete ${asset.filename}`}
          className="shrink-0 rounded p-1 text-red-500 opacity-0 transition-opacity hover:opacity-80 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 group-hover:opacity-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// PreviewModal
// ---------------------------------------------------------------------------

interface PreviewModalProps {
  asset: MediaAsset
  onClose: () => void
}

function PreviewModal({ asset, onClose }: PreviewModalProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  // Focus the close button when the modal opens
  useEffect(() => {
    closeBtnRef.current?.focus()
  }, [])

  // Focus trap
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !panelRef.current) return
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}
      onClick={onClose}
      aria-hidden="true"
    >
      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-color)',
          maxHeight: '90vh',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-3"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="truncate text-sm font-semibold"
              style={{ color: 'var(--text-color)' }}
              title={asset.filename}
            >
              {asset.filename}
            </h2>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {asset.mime_type} · {formatSize(asset.size_bytes)}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="ml-4 shrink-0 rounded-md p-1.5 transition-colors hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
            style={{ color: 'var(--muted)' }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Full-size image */}
        <div className="relative flex-1 overflow-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.public_url}
            alt={asset.filename}
            className="mx-auto block max-h-[75vh] w-auto max-w-full object-contain p-4"
          />
        </div>
      </div>
    </div>
  )
}
