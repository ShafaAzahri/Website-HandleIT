import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import ServicesTable from './ServicesTable'
import type { ServiceRecord } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Services — HandleIT CMS',
}

/**
 * Admin services list page — Server Component.
 *
 * Fetches all Service_Record entries and renders them in a DataTable with
 * name, category, price_min (formatted), is_published badge, is_featured
 * badge, and edit/delete actions.
 *
 * Requirements: 15.1, 15.4
 */
export default async function AdminServicesPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(error), context: 'AdminServicesPage' })
    )
  }

  const services: ServiceRecord[] = data ?? []

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
            Services
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage your service offerings
          </p>
        </div>
        <Link
          href="/admin/services/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-color)] px-4 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          New Service
        </Link>
      </div>

      {/* ── Services table ───────────────────────────────────────────── */}
      <ServicesTable data={services} />
    </div>
  )
}
