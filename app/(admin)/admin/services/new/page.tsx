import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createService } from '@/actions/services'
import ServiceForm from '../ServiceForm'

export const metadata: Metadata = {
  title: 'New Service — HandleIT CMS',
}

/**
 * Create service page — Server Component shell, Client Component form.
 *
 * The ServiceForm client component wires to createService via useActionState.
 * On success, createService calls redirect('/admin/services') server-side.
 *
 * Requirements: 15.2, 15.5, 22.3, 22.4
 */
export default async function NewServicePage() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* ── Breadcrumb / header ──────────────────────────────────────── */}
      <div>
        <nav aria-label="Breadcrumb" className="mb-1 flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Link href="/admin/services" className="hover:text-[var(--text-color)] transition-colors">
            Services
          </Link>
          <span aria-hidden="true">/</span>
          <span>New</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          New Service
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Add a new service offering to the public site.
        </p>
      </div>

      {/* ── Card ────────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-6">
        <ServiceForm action={createService} submitLabel="Create Service" />
      </div>
    </div>
  )
}
