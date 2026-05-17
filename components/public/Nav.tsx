import Link from 'next/link'
import ThemeToggle from '@/components/public/ThemeToggle'
import MobileMenu from '@/components/public/MobileMenu'

export const navLinks = [
  { href: '/#hero', label: 'Home' },
  { href: '/#why', label: 'Tentang Kami' },
  { href: '/#services', label: 'Layanan' },
  { href: '/#portfolio', label: 'Portofolio' },
]

/**
 * Nav — floating pill navigation bar.
 *
 * Sticks to top with 16px gap, compact width (only fits content), rounded
 * full pill with border and backdrop blur. Adapts to light/dark mode.
 */
export default function Nav() {
  return (
    <div className="sticky top-4 z-50 flex justify-center px-4">
      <header
        className="flex h-12 items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--background)]/80 px-2 shadow-lg backdrop-blur-md sm:gap-2 sm:px-3"
        style={{
          boxShadow:
            '0 4px 20px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        {/* Brand */}
        <Link
          href="/#hero"
          className="rounded-full px-3 py-1.5 text-sm font-bold tracking-tight text-[var(--text-color)] transition-opacity hover:opacity-80"
        >
          HandleIT
        </Link>

        {/* Separator */}
        <div className="hidden h-5 w-px bg-[var(--border-color)] md:block" />

        {/* Desktop nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex md:items-center md:gap-0.5"
        >
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-[var(--muted)] transition-all hover:bg-[var(--surface)] hover:text-[var(--text-color)]"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Separator */}
        <div className="hidden h-5 w-px bg-[var(--border-color)] md:block" />

        {/* Right controls */}
        <div className="flex items-center gap-1">
          <ThemeToggle />

          <Link
            href="/#contact"
            className="hidden rounded-full bg-[#25D366] px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-all hover:scale-105 hover:shadow-md md:inline-block"
          >
            Kontak
          </Link>

          <MobileMenu />
        </div>
      </header>
    </div>
  )
}
