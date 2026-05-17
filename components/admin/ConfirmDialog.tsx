'use client'

/**
 * ConfirmDialog — accessible modal for confirming destructive actions.
 *
 * Requirements 22.3, 22.4 — used by DataTable row delete actions.
 *
 * Accessibility:
 * - role="dialog" + aria-modal="true" on the panel
 * - aria-labelledby / aria-describedby wired to title/description
 * - Focus trap: Tab/Shift+Tab cycle only within the dialog
 * - Escape key closes the dialog (calls onCancel)
 * - Scroll lock on body while open
 */

import { useEffect, useRef, useId } from 'react'

interface ConfirmDialogProps {
  /** Whether the dialog is visible. */
  open: boolean
  /** Called when the user confirms the action. */
  onConfirm: () => void
  /** Called when the user cancels or dismisses the dialog. */
  onCancel: () => void
  /** Short title shown at the top of the dialog. */
  title: string
  /** Longer description explaining what will happen. */
  description: string
  /** Label for the confirm button. Defaults to "Confirm". */
  confirmLabel?: string
  /** Label for the cancel button. Defaults to "Cancel". */
  cancelLabel?: string
}

export default function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
}: ConfirmDialogProps) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  // Focus the cancel button when the dialog opens
  useEffect(() => {
    if (open) {
      cancelBtnRef.current?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Escape key handler
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCancel()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onCancel])

  // Focus trap: keep Tab/Shift+Tab inside the dialog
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

  if (!open) return null

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={onCancel}
      aria-hidden="true"
    >
      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="relative w-full max-w-md rounded-xl border p-6 shadow-xl"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-color)',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <h2
          id={titleId}
          className="mb-2 text-lg font-semibold"
          style={{ color: 'var(--text-color)' }}
        >
          {title}
        </h2>
        <p
          id={descId}
          className="mb-6 text-sm"
          style={{ color: 'var(--muted)' }}
        >
          {description}
        </p>

        <div className="flex justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-color)',
              backgroundColor: 'transparent',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: '#dc2626' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
