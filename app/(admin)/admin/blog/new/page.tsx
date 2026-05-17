import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import BlogPostForm from '../BlogPostForm'

export const metadata: Metadata = {
  title: 'New Blog Post — HandleIT CMS',
}

/**
 * Admin new blog post page — Server Component shell.
 *
 * Authenticates the user then renders the BlogPostForm client component
 * in "create" mode.
 *
 * Requirements: 18.2, 18.5, 18.6
 */
export default async function AdminBlogNewPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/admin/login')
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
            New Blog Post
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            Create a new article.
          </p>
        </div>
      </div>

      {/* ── Form ─────────────────────────────────────────────────── */}
      <BlogPostForm mode="create" />
    </div>
  )
}
