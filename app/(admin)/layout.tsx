import { getCurrentUser } from '@/lib/auth'
import AdminSidebarNav from '@/components/admin/AdminSidebarNav'
import AdminMobileMenuToggle from '@/components/admin/AdminMobileMenuToggle'
import AdminLogoutButton from '@/components/admin/AdminLogoutButton'
import type { CmsUser } from '@/lib/types'

/**
 * Admin route group layout — Server Component.
 *
 * Resolves the current CMS user server-side and renders the admin shell:
 * - Persistent sidebar with role-filtered navigation (desktop)
 * - Collapsible mobile menu (mobile)
 * - Header with user email and logout button
 *
 * The login page is nested inside this layout but renders without the shell
 * because `proxy.ts` redirects unauthenticated requests before this layout
 * runs for protected routes. The login page itself does not need the shell.
 *
 * Requirements: 13.2, 14.2
 */

/** Base nav items visible to all CMS users */
const BASE_NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Services', href: '/admin/services' },
  { label: 'Portfolio', href: '/admin/portfolio' },
  { label: 'Team', href: '/admin/team' },
  { label: 'Blog', href: '/admin/blog' },
  { label: 'Settings', href: '/admin/settings' },
  { label: 'Media', href: '/admin/media' },
]

/** Nav item only visible to admin role */
const ADMIN_ONLY_NAV_ITEM = { label: 'Users', href: '/admin/users' }

function buildNavItems(user: CmsUser | null) {
  if (!user) return BASE_NAV_ITEMS
  return user.role === 'admin'
    ? [...BASE_NAV_ITEMS, ADMIN_ONLY_NAV_ITEM]
    : BASE_NAV_ITEMS
}

export default async function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  const navItems = buildNavItems(user)

  // Login page: no shell — render children directly.
  // The login route is /admin/login; we detect it by the absence of a user
  // AND by the fact that the login page itself doesn't need the shell.
  // However, since proxy.ts handles auth redirects, by the time we reach
  // here for protected routes the user will be present. For the login page
  // specifically, we still render children directly (no shell needed).
  if (!user) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      {/* ── Desktop sidebar ─────────────────────────────────────────── */}
      <aside
        className="hidden md:flex md:w-56 md:flex-col md:shrink-0 border-r border-[var(--border-color)] bg-[var(--surface)]"
        aria-label="Admin sidebar"
      >
        {/* Brand */}
        <div className="flex h-14 items-center border-b border-[var(--border-color)] px-4">
          <span className="text-sm font-bold tracking-tight text-[var(--text-color)]">
            HandleIT CMS
          </span>
        </div>

        {/* Nav links */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <AdminSidebarNav items={navItems} />
        </div>

        {/* User info at bottom of sidebar */}
        <div className="border-t border-[var(--border-color)] px-4 py-3">
          <p className="truncate text-xs text-[var(--muted)]" title={user.email}>
            {user.email}
          </p>
          <p className="mt-0.5 text-xs font-medium text-[var(--muted)] capitalize">
            {user.role}
          </p>
        </div>
      </aside>

      {/* ── Main content area ────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <header className="relative flex h-14 items-center justify-between border-b border-[var(--border-color)] bg-[var(--surface)] px-4">
          {/* Mobile: brand + hamburger */}
          <div className="flex items-center gap-3 md:hidden">
            <span className="text-sm font-bold tracking-tight text-[var(--text-color)]">
              HandleIT CMS
            </span>
            <AdminMobileMenuToggle items={navItems} />
          </div>

          {/* Desktop: empty left side (sidebar has brand) */}
          <div className="hidden md:block" />

          {/* Right side: user email + logout */}
          <div className="flex items-center gap-3">
            <span
              className="hidden max-w-[200px] truncate text-xs text-[var(--muted)] sm:block"
              title={user.email}
            >
              {user.email}
            </span>
            <AdminLogoutButton />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
