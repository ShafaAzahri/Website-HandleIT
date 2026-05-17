import type { MetadataRoute } from 'next'

// Requirements: 9.5
// Allows crawling of all public paths and disallows /admin/** (Protected_Routes).

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? 'https://handleit.id'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin',
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
