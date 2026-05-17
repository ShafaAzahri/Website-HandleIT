import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getMediaAssets } from '@/actions/media'
import MediaGallery from '@/components/admin/MediaGallery'

export const metadata: Metadata = {
  title: 'Media — HandleIT CMS',
}

/**
 * Admin media page — Server Component.
 *
 * Fetches all media assets from the database and renders the MediaGallery
 * client component with the initial data.
 *
 * Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7
 */
export default async function AdminMediaPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/admin/login')
  }

  const { assets, error } = await getMediaAssets()

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          Media
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Upload and manage images used across content.
        </p>
      </div>

      {/* ── Gallery ─────────────────────────────────────────────────── */}
      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      ) : (
        <MediaGallery initialAssets={assets ?? []} />
      )}
    </div>
  )
}
