import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { BlogPost, SiteSettings } from '@/lib/types'
import AnimatedSection from '@/components/public/AnimatedSection'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Baca artikel terbaru dari HandleIT tentang teknologi, tutorial, dan tips bisnis digital untuk UMKM Indonesia.',
  openGraph: {
    title: 'Blog HandleIT',
    description:
      'Baca artikel terbaru dari HandleIT tentang teknologi, tutorial, dan tips bisnis digital untuk UMKM Indonesia.',
    url: '/blog',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Blog HandleIT' }],
  },
}

export default async function BlogIndexPage() {
  const supabase = await createServerSupabaseClient()

  const { data: settingsData } = await supabase.from('site_settings').select('*').limit(1).maybeSingle()
  const settings = (settingsData ?? null) as SiteSettings | null

  if (!settings?.blog_enabled) {
    notFound()
  }

  const { data: postsData } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('publish_state', 'published')
    .order('published_at', { ascending: false })

  const posts: BlogPost[] = (postsData ?? []) as BlogPost[]

  return (
    <div className="py-16 sm:py-24">
      {/* Page header */}
      <AnimatedSection>
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Blog
          </h1>
          <p className="mt-4 text-lg text-[var(--muted)]">
            Artikel, tutorial, dan insight dari tim HandleIT
          </p>
        </div>
      </AnimatedSection>

      {/* Posts list — Requirement 6.1 */}
      {posts.length === 0 ? (
        <AnimatedSection delay={100}>
          <p className="text-center text-[var(--muted)]">
            Belum ada artikel yang dipublikasikan.
          </p>
        </AnimatedSection>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <AnimatedSection key={post.id} delay={index * 80}>
              <BlogPostCard post={post} />
            </AnimatedSection>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Blog post card sub-component
// ---------------------------------------------------------------------------

function BlogPostCard({ post }: { post: BlogPost }) {
  const publishDate = post.published_at
    ? new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(post.published_at))
    : null

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--muted)]"
    >
      {post.cover_image ? (
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--border)]">
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 420px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="aspect-video w-full bg-[var(--border)]" />
      )}
      <div className="flex flex-col gap-2 p-5">
        {publishDate && (
          <time
            dateTime={post.published_at ?? undefined}
            className="text-xs text-[var(--muted)]"
          >
            {publishDate}
          </time>
        )}
        <h2 className="font-semibold leading-snug text-[var(--text-color)] group-hover:underline">
          {post.title}
        </h2>
        {/* Excerpt — first 150 chars of content (Requirement 6.1) */}
        <p className="text-sm leading-relaxed text-[var(--muted)] line-clamp-3">
          {post.content.length > 150
            ? post.content.slice(0, 150).trimEnd() + '…'
            : post.content}
        </p>
      </div>
    </Link>
  )
}
