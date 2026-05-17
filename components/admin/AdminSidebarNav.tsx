'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  label: string
  href: string
}

interface AdminSidebarNavProps {
  items: NavItem[]
}

/**
 * Client Component — uses `usePathname` to highlight the active sidebar link.
 * Rendered inside the Server Component admin layout.
 */
export default function AdminSidebarNav({ items }: AdminSidebarNavProps) {
  const pathname = usePathname()

  return (
    <nav aria-label="Admin navigation">
      <ul className="space-y-1">
        {items.map((item) => {
          // Exact match for dashboard (/admin), prefix match for everything else
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname === item.href || pathname.startsWith(item.href + '/')

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={[
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[var(--border-color)] text-[var(--text-color)]'
                    : 'text-[var(--muted)] hover:bg-[var(--border-color)] hover:text-[var(--text-color)]',
                ].join(' ')}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
