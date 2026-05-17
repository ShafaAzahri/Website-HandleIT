'use client'

/**
 * ServicesTable — client wrapper around DataTable for the services list.
 *
 * Handles:
 * - Edit: navigates to /admin/services/{id}/edit via useRouter
 * - Delete: calls deleteService server action, then refreshes the page
 *
 * Requirements: 15.1, 15.4
 */

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import DataTable, { type Column } from '@/components/admin/DataTable'
import { deleteService } from '@/actions/services'
import type { ServiceRecord } from '@/lib/types'

const columns: Column<ServiceRecord>[] = [
  {
    key: 'name',
    header: 'Name',
  },
  {
    key: 'category',
    header: 'Category',
  },
  {
    key: 'price_min',
    header: 'Price',
    render: (row) =>
      `mulai dari Rp ${Number(row.price_min).toLocaleString('id-ID')}`,
  },
  {
    key: 'is_published',
    header: 'Published',
    sortable: false,
    render: (row) =>
      row.is_published ? (
        <span className="inline-flex items-center rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-400">
          Published
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full bg-zinc-500/15 px-2 py-0.5 text-xs font-medium text-zinc-400">
          Draft
        </span>
      ),
  },
  {
    key: 'is_featured',
    header: 'Featured',
    sortable: false,
    render: (row) =>
      row.is_featured ? (
        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-400">
          Featured
        </span>
      ) : (
        <span className="text-xs text-[var(--muted)]">—</span>
      ),
  },
]

interface ServicesTableProps {
  data: ServiceRecord[]
}

export default function ServicesTable({ data }: ServicesTableProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const handleEdit = (row: ServiceRecord) => {
    router.push(`/admin/services/${row.id}/edit`)
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteService(id)
      router.refresh()
    })
  }

  return (
    <DataTable
      columns={columns}
      data={data}
      onEdit={handleEdit}
      onDelete={handleDelete}
      emptyMessage="No services found. Create your first service."
    />
  )
}
