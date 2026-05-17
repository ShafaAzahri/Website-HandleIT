'use client'

/**
 * WhatsAppCTA — WhatsApp call-to-action link component.
 *
 * Validates the phone number against the international format pattern
 * `^\+?[1-9]\d{7,14}$` (Requirement 19.3 / 23.4).
 *
 * - If the number is empty or invalid: renders nothing visible but includes a
 *   visually-hidden fallback directing the visitor to the contact page
 *   (Requirement 23.4).
 * - If the number is valid: renders an anchor tag built with `buildWhatsAppUrl`
 *   (Requirements 23.1, 23.2, 23.3).
 *
 * Variants:
 *   'primary'  — large prominent button
 *   'floating' — fixed bottom-right floating button with WhatsApp icon
 *   'inline'   — text link style
 */

import Link from 'next/link'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/** Matches the same pattern used in lib/validations/settings.ts */
const WHATSAPP_NUMBER_REGEX = /^\+?[1-9]\d{7,14}$/

interface WhatsAppCTAProps {
  /** The WhatsApp phone number sourced from Site_Settings. */
  phoneNumber: string
  /** Pre-filled message text (will be URL-encoded internally). */
  message: string
  /** Visual variant of the CTA. */
  variant?: 'primary' | 'floating' | 'inline'
  /** Accessible label for the link. Defaults to "Chat on WhatsApp". */
  label?: string
}

/** Simple WhatsApp icon as an inline SVG (24×24). */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      width="24"
      height="24"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

export default function WhatsAppCTA({
  phoneNumber,
  message,
  variant = 'primary',
  label = 'Chat on WhatsApp',
}: WhatsAppCTAProps) {
  const isValid = Boolean(phoneNumber) && WHATSAPP_NUMBER_REGEX.test(phoneNumber)

  // Invalid / empty number — render nothing visible but keep an accessible
  // fallback for screen readers and users who inspect the DOM (Requirement 23.4).
  if (!isValid) {
    return (
      <>
        {/* Visually hidden fallback — visible to screen readers and search engines */}
        <span className="sr-only">
          WhatsApp contact is currently unavailable. Please visit our{' '}
          <Link href="/contact">contact page</Link> for other ways to reach us.
        </span>
      </>
    )
  }

  const href = buildWhatsAppUrl(phoneNumber, message)

  if (variant === 'floating') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    )
  }

  if (variant === 'inline') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="inline-flex items-center gap-1.5 text-sm text-[#25D366] underline-offset-4 hover:underline"
      >
        <WhatsAppIcon className="h-4 w-4" />
        {label}
      </a>
    )
  }

  // Default: 'primary' — large button
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 text-base font-semibold text-white shadow-md transition-colors hover:bg-[#1ebe5d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <WhatsAppIcon className="h-5 w-5" />
      {label}
    </a>
  )
}
