'use client'

/**
 * PortfolioListClient — client wrapper for the portfolio DataTable.
 *
 * Handles row-level edit navigation and delete action calls.
 *
 * Requirements: 16.1, 16.4
 */

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import DataTable, { type Column } from '@/components/admin/DataTable'
import { deletePortfolioItem } from '@/actions/portfolio'
import type { PortfolioItem } from '@/lib/types'

interface Props {
  items: PortfolioItem[]
}

const columns: Column<PortfolioItem>[] = [
  {
    key: 'title',
    header: 'Title',
  },
  {
    key: 'category',
    header: 'Category',
  },
  {
    key: 'slug',
    header: 'Slug',
    render: (row) => (
      <code
        className="rounded px-1.5 py-0.5 text-xs font-mono"
        style={{ backgroundColor: 'var(--background)', color: 'var(--muted)' }}
      >
        {row.slug}
      </code>
    ),
  },
  {
    key: 'is_published',
    header: 'Published',
    render: (row) =>
      row.is_published ? (
        <span className="inline-flex items-center rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-500">
          Published
        </span>
      ) : (
        <span
          className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
          style={{ backgroundColor: 'var(--background)', color: 'var(--muted)' }}
        >
          Draft
        </span>
      ),
  },
]

export default function PortfolioListClient({ items }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const handleEdit = (row: PortfolioItem) => {
    router.push(`/admin/portfolio/${row.id}/edit`)
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deletePortfolioItem(id)
      router.refresh()
    })
  }

  return (
    <DataTable
      columns={columns}
      data={items}
      onEdit={handleEdit}
      onDelete={handleDelete}
      emptyMessage="No portfolio items yet. Create your first one."
    />
  )
}
