/**
 * FormField — label + input wrapper with inline error display.
 *
 * Requirements 22.3, 22.4 — inline validation errors next to the failing field,
 * all errors shown simultaneously.
 *
 * This is a Server Component (no 'use client') because it renders no
 * interactive state itself — the children (inputs) handle their own
 * interactivity. It can be used inside both Server and Client Components.
 */

interface FormFieldProps {
  /** The visible label text. */
  label: string
  /** Validation error message. When provided, shown in red below the field. */
  error?: string
  /** Marks the field as required — appends a red asterisk to the label. */
  required?: boolean
  /** The form control (input, select, textarea, etc.). */
  children: React.ReactNode
  /** Optional id to wire the label's `htmlFor`. */
  htmlFor?: string
  /** Additional CSS classes for the wrapper div. */
  className?: string
}

export default function FormField({
  label,
  error,
  required,
  children,
  htmlFor,
  className,
}: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-1 ${className ?? ''}`}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium"
        style={{ color: 'var(--text-color)' }}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-500">
            *
          </span>
        )}
      </label>

      {children}

      {error && (
        <p
          role="alert"
          aria-live="polite"
          className="text-xs font-medium text-red-500"
        >
          {error}
        </p>
      )}
    </div>
  )
}
