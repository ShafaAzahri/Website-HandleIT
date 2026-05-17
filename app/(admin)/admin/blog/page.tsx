import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { BlogPost } from '@/lib/types'
import BlogPostsTable from './BlogPostsTable'

export const metadata: Metadata = {
  title: 'Blog Posts — HandleIT CMS',
}

/**
 * Admin blog list page — Server Component.
 *
 * Fetches all blog posts ordered by updated_at DESC and renders them in a
 * DataTable with title, slug, publish_state badge, and updated_at columns.
 *
 * Requirements: 18.1, 18.4
 */
export default async function AdminBlogPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/admin/login')
  }

  const supabase = await createServerSupabaseClient()

  const { data: posts, error } = await supabase
    .from('blog_posts')
    .select('id, title, slug, author_id, publish_state, published_at, cover_image, content, created_at, updated_at')
    .order('updated_at', { ascending: false })

  if (error) {
    console.error(JSON.stringify({ error: String(error), context: 'AdminBlogPage' }))
  }

  return (
    <div className="space-y-6">
      {/* ── Page header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
            Blog Posts
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage blog articles and their publish state.
          </p>
        </div>
        <Link
          href="/admin/blog/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--text-color)] px-4 py-2 text-sm font-medium text-[var(--background)] transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span aria-hidden="true">+</span>
          New Blog Post
        </Link>
      </div>

      {/* ── Table ────────────────────────────────────────────────── */}
      <BlogPostsTable posts={posts ?? []} />
    </div>
  )
}
