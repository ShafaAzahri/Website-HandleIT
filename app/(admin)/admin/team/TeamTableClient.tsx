'use client'

/**
 * TeamTableClient — Client Component wrapping DataTable for team members.
 *
 * Handles Edit navigation and Delete action (calls deleteTeamMember server
 * action on confirmation via DataTable's built-in ConfirmDialog).
 *
 * Requirements: 17.1, 17.4
 */

import { useRouter } from 'next/navigation'
import Image from 'next/image'
import DataTable, { type Column } from '@/components/admin/DataTable'
import { deleteTeamMember } from '@/actions/team'
import type { TeamMember } from '@/lib/types'

interface TeamTableClientProps {
  members: TeamMember[]
}

export default function TeamTableClient({ members }: TeamTableClientProps) {
  const router = useRouter()

  const columns: Column<TeamMember>[] = [
    {
      key: 'photo_url',
      header: 'Photo',
      sortable: false,
      render: (row) =>
        row.photo_url ? (
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[var(--border-color)]">
            <Image
              src={row.photo_url}
              alt={row.name}
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
        ) : (
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full border text-xs"
            style={{ borderColor: 'var(--border-color)', color: 'var(--muted)' }}
            aria-label="No photo"
          >
            —
          </div>
        ),
    },
    {
      key: 'name',
      header: 'Name',
    },
    {
      key: 'role',
      header: 'Role',
    },
    {
      key: 'sort_order',
      header: 'Order',
    },
    {
      key: 'is_published',
      header: 'Published',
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
  ]

  const handleEdit = (row: TeamMember) => {
    router.push(`/admin/team/${row.id}/edit`)
  }

  const handleDelete = async (id: string) => {
    await deleteTeamMember(id)
    router.refresh()
  }

  return (
    <DataTable
      columns={columns}
      data={members}
      onEdit={handleEdit}
      onDelete={handleDelete}
      emptyMessage="No team members yet. Add your first team member."
    />
  )
}
