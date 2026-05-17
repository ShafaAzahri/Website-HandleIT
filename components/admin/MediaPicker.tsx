'use client'

/**
 * MediaPicker — opens a modal gallery of media assets and returns the
 * selected asset's public URL.
 *
 * Requirements 20.7 — allows CMS users to select an existing Media_Asset
 * as an image reference when creating or editing content.
 *
 * Accessibility:
 * - role="dialog" + aria-modal on the panel
 * - Focus trap within the modal
 * - Escape key closes the modal
 * - Each asset tile is a button with an accessible label
 */

import { useState, useEffect, useRef, useId, useCallback } from 'react'
import Image from 'next/image'
import { getMediaAssets } from '@/actions/media'
import type { MediaAsset } from '@/lib/types'

interface MediaPickerProps {
  /** Called with the public URL of the selected asset. */
  onSelect: (url: string) => void
  /** Currently selected asset URL (shown as a preview). */
  value?: string
  /** Label shown on the trigger button. Defaults to "Choose image". */
  label?: string
}

export default function MediaPicker({
  onSelect,
  value,
  label = 'Choose image',
}: MediaPickerProps) {
  const [open, setOpen] = useState(false)
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // ── Load assets when modal opens ──────────────────────────────────────────
  useEffect(() => {
    if (!open) return
    setLoading(true)
    setError(null)
    getMediaAssets()
      .then(({ assets: fetched, error: fetchError }) => {
        if (fetchError) {
          setError(fetchError)
        } else {
          setAssets(fetched ?? [])
        }
      })
      .finally(() => setLoading(false))
  }, [open])

  // ── Escape key ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeModal()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Scroll lock ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // ── Focus trap ────────────────────────────────────────────────────────────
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

  const openModal = () => setOpen(true)

  const closeModal = useCallback(() => {
    setOpen(false)
    // Return focus to the trigger button
    triggerRef.current?.focus()
  }, [])

  const handleSelect = (asset: MediaAsset) => {
    onSelect(asset.public_url)
    closeModal()
  }

  return (
    <>
      {/* Trigger area */}
      <div className="flex flex-col gap-2">
        {value && (
          <div
            className="relative h-24 w-24 overflow-hidden rounded-lg border"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <Image
              src={value}
              alt="Selected media"
              fill
              className="object-cover"
              sizes="96px"
            />
          </div>
        )}
        <button
          ref={triggerRef}
          type="button"
          onClick={openModal}
          className="inline-flex w-fit items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            borderColor: 'var(--border-color)',
            color: 'var(--text-color)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <span aria-hidden="true">🖼</span>
          {value ? 'Change image' : label}
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
          onClick={closeModal}
          aria-hidden="true"
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex w-full max-w-3xl flex-col rounded-xl border shadow-2xl"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
              maxHeight: '80vh',
            }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between border-b px-6 py-4"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <h2
                id={titleId}
                className="text-base font-semibold"
                style={{ color: 'var(--text-color)' }}
              >
                Select media
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close media picker"
                className="rounded-md p-1 transition-colors hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
                style={{ color: 'var(--muted)' }}
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && (
                <p className="text-center text-sm" style={{ color: 'var(--muted)' }}>
                  Loading…
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-center text-sm text-red-500"
                >
                  {error}
                </p>
              )}

              {!loading && !error && assets.length === 0 && (
                <p className="text-center text-sm" style={{ color: 'var(--muted)' }}>
                  No media assets found. Upload images in the Media section.
                </p>
              )}

              {!loading && !error && assets.length > 0 && (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {assets.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => handleSelect(asset)}
                      aria-label={`Select ${asset.filename}`}
                      className="group relative aspect-square overflow-hidden rounded-lg border transition-all hover:ring-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{
                        borderColor:
                          value === asset.public_url
                            ? '#3b82f6'
                            : 'var(--border-color)',
                      }}
                    >
                      <Image
                        src={asset.public_url}
                        alt={asset.filename}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 20vw"
                      />
                      {/* Selected indicator */}
                      {value === asset.public_url && (
                        <div className="absolute inset-0 flex items-center justify-center bg-blue-500/30">
                          <span className="text-xl text-white">✓</span>
                        </div>
                      )}
                      {/* Filename tooltip on hover */}
                      <div
                        className="absolute bottom-0 left-0 right-0 translate-y-full truncate px-1 py-0.5 text-xs opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100"
                        style={{ backgroundColor: 'rgba(0,0,0,0.75)', color: '#fff' }}
                      >
                        {asset.filename}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
