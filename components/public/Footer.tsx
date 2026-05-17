import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { SiteSettings } from '@/lib/types'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

const navLinks = [
  { href: '/#hero', label: 'Home' },
  { href: '/#why', label: 'Kenapa Kami' },
  { href: '/#services', label: 'Layanan' },
  { href: '/#portfolio', label: 'Portofolio' },
  { href: '/#contact', label: 'Kontak' },
]

/**
 * Footer — public site footer (Server Component).
 *
 * 3-column layout on desktop, stacked on mobile:
 *   1. Brand + tagline + social icons
 *   2. Navigation links (sync with Nav)
 *   3. Quick contact (WhatsApp + email)
 */
export default async function Footer() {
  const year = new Date().getFullYear()

  const supabase = await createServerSupabaseClient()
  const { data } = await supabase
    .from('site_settings')
    .select('*')
    .limit(1)
    .maybeSingle()
  const settings = (data ?? null) as SiteSettings | null

  const whatsappNumber = settings?.whatsapp_number ?? ''
  const isValidWa = /^\+?[1-9]\d{7,14}$/.test(whatsappNumber)
  const waHref = isValidWa
    ? buildWhatsAppUrl(
        whatsappNumber,
        'Halo HandleIT, saya ingin berkonsultasi tentang proyek',
      )
    : '#contact'

  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--surface)]">
      <div className="mx-auto max-w-[1280px] px-4 py-16">
        <div className="grid gap-12 md:grid-cols-3">
          {/* ── Brand ─────────────────────────────────────────────── */}
          <div className="space-y-4">
            <Link
              href="/#hero"
              className="inline-flex items-center text-2xl font-bold tracking-tight text-[var(--text-color)] transition-opacity hover:opacity-80"
            >
              <span>Handle</span>
              <span className="bg-gradient-to-r from-[var(--accent-green)] to-[var(--accent-emerald)] bg-clip-text text-transparent">
                IT
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--muted)]">
              Solusi teknologi untuk UMKM dan bisnis modern Indonesia. Website,
              IoT, dan transformasi digital yang tepat sasaran.
            </p>

            {/* Social icons */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {settings?.social_links?.instagram && (
                <a
                  href={settings.social_links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--background)] text-[var(--muted)] transition-all hover:scale-110 hover:border-[#E1306C] hover:text-[#E1306C]"
                >
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
              )}
              {settings?.social_links?.tiktok && (
                <a
                  href={settings.social_links.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--background)] text-[var(--muted)] transition-all hover:scale-110 hover:border-[var(--text-color)] hover:text-[var(--text-color)]"
                >
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
                  </svg>
                </a>
              )}
              {settings?.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  aria-label="Email"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--background)] text-[var(--muted)] transition-all hover:scale-110 hover:border-[#25D366] hover:text-[#25D366]"
                >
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
                      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* ── Navigation ────────────────────────────────────────── */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--text-color)]">
              Navigasi
            </h3>
            <nav aria-label="Footer navigation">
              <ul className="space-y-2">
                {navLinks.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--text-color)]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* ── Quick Contact ─────────────────────────────────────── */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--text-color)]">
              Hubungi Kami
            </h3>
            <div className="space-y-3">
              {isValidWa && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:scale-105 hover:shadow-md"
                >
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Chat WhatsApp
                </a>
              )}
              {settings?.contact_email && (
                <p className="text-sm text-[var(--muted)]">
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="transition-colors hover:text-[var(--text-color)]"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}
              <p className="text-xs text-[var(--muted)]">
                Senin–Jumat, 08.00–17.00 WIB
              </p>
            </div>
          </div>
        </div>

        {/* ── Bottom row ───────────────────────────────────────── */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-color)] pt-6 sm:flex-row">
          <p className="text-xs text-[var(--muted)]">
            &copy; {year} HandleIT. All rights reserved.
          </p>
          <p className="text-xs text-[var(--muted)]">
            Made with{' '}
            <span className="text-[#25D366]" aria-hidden="true">
              ♥
            </span>{' '}
            in Indonesia
          </p>
        </div>
      </div>
    </footer>
  )
}
