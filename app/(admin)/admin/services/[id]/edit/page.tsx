import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { updateService } from '@/actions/services'
import ServiceForm from '../../ServiceForm'
import type { ServiceRecord } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Edit Service — HandleIT CMS',
}

/**
 * Edit service page — Server Component shell, Client Component form.
 *
 * Fetches the existing Service_Record by ID and pre-populates ServiceForm.
 * The form is wired to updateService.bind(null, id) via useActionState.
 * On success, updateService calls redirect('/admin/services') server-side.
 *
 * Requirements: 15.3, 15.5, 22.3, 22.4
 */
export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')

  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    notFound()
  }

  const service = data as ServiceRecord

  // Bind the service id so the action signature becomes (formData) => Promise<ActionResult>
  const updateServiceWithId = updateService.bind(null, id)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* ── Breadcrumb / header ──────────────────────────────────────── */}
      <div>
        <nav aria-label="Breadcrumb" className="mb-1 flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Link href="/admin/services" className="hover:text-[var(--text-color)] transition-colors">
            Services
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate max-w-[200px]">{service.name}</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          Edit Service
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Update the details for{' '}
          <span className="font-medium text-[var(--text-color)]">{service.name}</span>.
        </p>
      </div>

      {/* ── Card ────────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-6">
        <ServiceForm
          action={updateServiceWithId}
          defaultValues={service}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  )
}
