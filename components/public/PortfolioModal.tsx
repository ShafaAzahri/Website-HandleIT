'use client'

/**
 * PortfolioModal — Netflix-style modal for portfolio details.
 *
 * - Scale fade animation (slight slide-up) on open
 * - Click backdrop or X button or press Escape to close
 * - Body scroll locked while open
 * - Renders into a portal so it sits above everything
 */

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import type { PortfolioItem, SiteSettings } from '@/lib/types'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

interface PortfolioModalProps {
  item: PortfolioItem | null
  whatsappNumber: string
  onClose: () => void
}

export default function PortfolioModal({
  item,
  whatsappNumber,
  onClose,
}: PortfolioModalProps) {
  const [mounted, setMounted] = useState(false)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  // Mount portal target
  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body scroll + Escape handler + autofocus
  useEffect(() => {
    if (!item) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    closeBtnRef.current?.focus()

    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [item, onClose])

  if (!mounted || !item) return null

  const isValidWa = /^\+?[1-9]\d{7,14}$/.test(whatsappNumber)
  const waHref = isValidWa
    ? buildWhatsAppUrl(
        whatsappNumber,
        `Halo HandleIT, saya tertarik untuk proyek serupa "${item.title}"`,
      )
    : '#contact'

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`portfolio-title-${item.id}`}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:p-8"
      style={{
        animation: 'modal-fade-in 250ms ease-out',
      }}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Tutup modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Panel */}
      <div
        ref={dialogRef}
        className="relative my-8 w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--background)] shadow-2xl"
        style={{
          animation: 'modal-scale-in 350ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero image */}
        {item.images[0] && (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface)]">
            <Image
              src={item.images[0]}
              alt={item.title}
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
              priority
            />
            {/* Bottom gradient for title contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            {/* Title overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              <span className="mb-2 inline-block rounded-full bg-[#25D366] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white">
                {item.category}
              </span>
              <h2
                id={`portfolio-title-${item.id}`}
                className="text-3xl font-bold tracking-tight text-white drop-shadow-lg sm:text-4xl md:text-5xl"
              >
                {item.title}
              </h2>
            </div>
          </div>
        )}

        {/* Close button */}
        <button
          ref={closeBtnRef}
          type="button"
          aria-label="Tutup"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white shadow-lg backdrop-blur transition-all hover:scale-110 hover:bg-black/80"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Content */}
        <div className="p-6 sm:p-8 md:p-10">
          {/* Description sections */}
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#25D366]">
                Masalah
              </h3>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                {item.problem}
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--accent-blue)]">
                Solusi
              </h3>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                {item.solution}
              </p>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--accent-violet)]">
                Hasil
              </h3>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                {item.result}
              </p>
            </div>
          </div>

          {/* Additional images */}
          {item.images.length > 1 && (
            <div className="mt-10">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--text-color)]">
                Galeri
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {item.images.slice(1).map((src, i) => (
                  <div
                    key={i}
                    className="relative aspect-video overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--surface)]"
                  >
                    <Image
                      src={src}
                      alt={`${item.title} — gambar ${i + 2}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 hover:scale-110"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 border-t border-[var(--border-color)] pt-6">
            {isValidWa && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:scale-105 hover:shadow-lg"
              >
                <svg
                  className="h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Tanya Proyek Serupa
              </a>
            )}

            {item.live_url && (
              <a
                href={item.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--surface)] px-6 py-3 text-sm font-semibold text-[var(--text-color)] transition-all hover:scale-105 hover:shadow-md"
              >
                Lihat Proyek Live
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
