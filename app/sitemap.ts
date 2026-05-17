import type { MetadataRoute } from 'next'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { PortfolioItem, BlogPost, SiteSettings } from '@/lib/types'

// Requirements: 9.4, 9.5
// Generates a dynamic sitemap listing all published public pages.
// Blog entries are only included when site_settings.blog_enabled = true.

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? 'https://handleit.id'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createServerSupabaseClient()
  const now = new Date()

  // Static pages — always included
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/services`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/portfolio`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ]

  // Dynamic: published portfolio items
  const { data: portfolioItems } = await supabase
    .from('portfolio_items')
    .select('slug, updated_at')
    .eq('is_published', true)

  const portfolioUrls: MetadataRoute.Sitemap = (
    (portfolioItems as Pick<PortfolioItem, 'slug' | 'updated_at'>[] | null) ?? []
  ).map((item) => ({
    url: `${BASE_URL}/portfolio/${item.slug}`,
    lastModified: new Date(item.updated_at),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  // Check blog_enabled from site_settings
  const { data: settingsRow } = await supabase
    .from('site_settings')
    .select('blog_enabled')
    .limit(1)
    .single()

  const blogEnabled =
    (settingsRow as Pick<SiteSettings, 'blog_enabled'> | null)?.blog_enabled ?? false

  if (!blogEnabled) {
    return [...staticUrls, ...portfolioUrls]
  }

  // Blog index
  const blogIndexUrl: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ]

  // Dynamic: published blog posts
  const { data: blogPosts } = await supabase
    .from('blog_posts')
    .select('slug, updated_at')
    .eq('publish_state', 'published')

  const blogUrls: MetadataRoute.Sitemap = (
    (blogPosts as Pick<BlogPost, 'slug' | 'updated_at'>[] | null) ?? []
  ).map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  return [...staticUrls, ...portfolioUrls, ...blogIndexUrl, ...blogUrls]
}
