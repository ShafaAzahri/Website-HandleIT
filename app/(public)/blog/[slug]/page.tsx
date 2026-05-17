import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import type { BlogPost, SiteSettings } from '@/lib/types'
import AnimatedSection from '@/components/public/AnimatedSection'

export const revalidate = 300

export async function generateStaticParams() {
  // Use service-role client — generateStaticParams runs at build time
  const supabase = createServiceRoleClient()
  const { data } = await supabase.from('blog_posts').select('slug').eq('publish_state', 'published')
  return (data ?? []).map((row) => ({ slug: row.slug as string }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createServerSupabaseClient()
  const { data } = await supabase
    .from('blog_posts').select('*').eq('slug', slug).eq('publish_state', 'published').maybeSingle()
  const post = (data ?? null) as BlogPost | null

  if (!post) return { title: 'Artikel Tidak Ditemukan', description: 'Artikel yang Anda cari tidak tersedia.' }

  const excerpt = post.content.replace(/[#*`>\-_]/g, '').trim().slice(0, 155)
  const ogImage = post.cover_image ?? '/og-image.png'
  return {
    title: post.title,
    description: `${excerpt}…`,
    openGraph: {
      title: post.title,
      description: `${excerpt}…`,
      url: `/blog/${post.slug}`,
      type: 'article',
      ...(post.published_at && { publishedTime: post.published_at }),
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
  }
}

async function getAuthorEmail(authorId: string): Promise<string | null> {
  try {
    const admin = createServiceRoleClient()
    const { data, error } = await admin.auth.admin.getUserById(authorId)
    if (error || !data.user) return null
    return data.user.email ?? null
  } catch {
    return null
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createServerSupabaseClient()

  const [{ data: settingsData }, { data: postData }] = await Promise.all([
    supabase.from('site_settings').select('*').limit(1).maybeSingle(),
    supabase.from('blog_posts').select('*').eq('slug', slug).eq('publish_state', 'published').maybeSingle(),
  ])

  const settings = (settingsData ?? null) as SiteSettings | null
  if (!settings?.blog_enabled) notFound()

  const post = (postData ?? null) as BlogPost | null
  if (!post) notFound()

  const authorEmail = await getAuthorEmail(post.author_id)
  const authorName = authorEmail ? authorEmail.split('@')[0] : null
  const publishDate = post.published_at
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.published_at))
    : null

  return (
    <article className="py-16 sm:py-24">
      {/* Header — Requirement 6.2 */}
      <AnimatedSection>
        <div className="mx-auto mb-10 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            {post.title}
          </h1>
          {publishDate && (
            <time
              dateTime={post.published_at ?? undefined}
              className="mt-4 block text-sm text-[var(--muted)]"
            >
              {publishDate}
            </time>
          )}
          {/* Author name — Requirement 6.2 */}
          {authorName && (
            <p className="mt-1 text-sm text-[var(--muted)]">
              Oleh <span className="font-medium">{authorName}</span>
            </p>
          )}
        </div>
      </AnimatedSection>

      {/* Cover image */}
      {post.cover_image && (
        <AnimatedSection delay={50}>
          <div className="relative mb-12 aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
              preload
            />
          </div>
        </AnimatedSection>
      )}

      {/* Article content — Requirement 6.2 */}
      <AnimatedSection delay={100}>
        <div className="mx-auto max-w-3xl">
          {/* Content is stored as plain text / markdown; render as pre-wrap for now */}
          <div className="prose prose-invert max-w-none whitespace-pre-wrap leading-relaxed text-[var(--text-color)]">
            {post.content}
          </div>
        </div>
      </AnimatedSection>
    </article>
  )
}
