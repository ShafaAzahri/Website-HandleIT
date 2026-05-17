'use client'

/**
 * BlogPostsTable — client wrapper around DataTable for blog posts.
 *
 * Handles Edit navigation (useRouter) and Delete action (deleteBlogPost).
 *
 * Requirements: 18.1, 18.4
 */

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import DataTable, { type Column } from '@/components/admin/DataTable'
import { deleteBlogPost } from '@/actions/blog'
import type { BlogPost } from '@/lib/types'

interface BlogPostsTableProps {
  posts: BlogPost[]
}

const columns: Column<BlogPost>[] = [
  {
    key: 'title',
    header: 'Title',
  },
  {
    key: 'slug',
    header: 'Slug',
    render: (row) => (
      <span className="font-mono text-xs text-[var(--muted)]">{row.slug}</span>
    ),
  },
  {
    key: 'publish_state',
    header: 'State',
    render: (row) => (
      <span
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          row.publish_state === 'published'
            ? 'bg-green-900/40 text-green-400'
            : 'bg-zinc-800 text-zinc-400'
        }`}
      >
        {row.publish_state}
      </span>
    ),
  },
  {
    key: 'updated_at',
    header: 'Updated',
    render: (row) => (
      <span className="text-xs text-[var(--muted)]">
        {new Date(row.updated_at).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })}
      </span>
    ),
  },
]

export default function BlogPostsTable({ posts }: BlogPostsTableProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const handleEdit = (post: BlogPost) => {
    router.push(`/admin/blog/${post.id}/edit`)
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteBlogPost(id)
      router.refresh()
    })
  }

  return (
    <DataTable<BlogPost>
      columns={columns}
      data={posts}
      onEdit={handleEdit}
      onDelete={handleDelete}
      emptyMessage="No blog posts yet. Create your first post."
    />
  )
}
