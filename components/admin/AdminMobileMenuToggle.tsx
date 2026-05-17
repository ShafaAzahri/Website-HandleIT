'use client'

import { useState } from 'react'
import AdminSidebarNav from './AdminSidebarNav'

interface NavItem {
  label: string
  href: string
}

interface AdminMobileMenuToggleProps {
  items: NavItem[]
}

/**
 * Client Component — renders the hamburger button and collapsible sidebar
 * for mobile viewports. Hidden on md+ where the static sidebar is shown.
 */
export default function AdminMobileMenuToggle({
  items,
}: AdminMobileMenuToggleProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="md:hidden">
      {/* Hamburger button */}
      <button
        type="button"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        aria-controls="mobile-sidebar"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--muted)] hover:text-[var(--text-color)] transition-colors"
      >
        {open ? (
          /* X icon */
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
        ) : (
          /* Hamburger icon */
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
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        )}
      </button>

      {/* Collapsible mobile nav */}
      {open && (
        <div
          id="mobile-sidebar"
          className="absolute left-0 right-0 top-[57px] z-50 border-b border-[var(--border-color)] bg-[var(--surface)] px-4 py-4"
        >
          <AdminSidebarNav items={items} />
        </div>
      )}
    </div>
  )
}
