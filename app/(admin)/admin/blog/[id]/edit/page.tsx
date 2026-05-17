import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import BlogPostForm from '../../BlogPostForm'

export const metadata: Metadata = {
  title: 'Edit Blog Post — HandleIT CMS',
}

interface EditBlogPostPageProps {
  params: Promise<{ id: string }>
}

/**
 * Admin edit blog post page — Server Component.
 *
 * Fetches the blog post by ID, pre-populates BlogPostForm in "edit" mode.
 * Returns 404 if the post does not exist.
 *
 * Requirements: 18.3, 18.5, 18.6
 */
export default async function AdminBlogEditPage({ params }: EditBlogPostPageProps) {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/admin/login')
  }

  const { id } = await params

  const supabase = await createServerSupabaseClient()

  const { data: post, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !post) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* ── Page header ──────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/blog"
          className="rounded-md p-1 text-[var(--muted)] transition-colors hover:text-[var(--text-color)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
          aria-label="Back to blog list"
        >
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
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
            Edit Blog Post
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            {post.title}
          </p>
        </div>
      </div>

      {/* ── Form ─────────────────────────────────────────────────── */}
      <BlogPostForm mode="edit" post={post} />
    </div>
  )
}
