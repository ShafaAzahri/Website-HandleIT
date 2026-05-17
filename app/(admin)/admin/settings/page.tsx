import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { SiteSettings } from '@/lib/types'
import SettingsForm from './SettingsForm'

export const metadata: Metadata = {
  title: 'Settings — HandleIT CMS',
}

/**
 * Settings admin page — Server Component.
 *
 * Fetches the current `site_settings` row and passes it to the
 * `SettingsForm` client component for pre-population.
 *
 * Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7, 22.3, 22.4
 */
export default async function SettingsPage() {
  const user = await getCurrentUser()

  // Proxy handles unauthenticated redirects, but guard here as a safety net.
  if (!user) {
    redirect('/admin/login')
  }

  const supabase = await createServerSupabaseClient()

  // Fetch the single site_settings row (may not exist on first run).
  const { data } = await supabase
    .from('site_settings')
    .select('*')
    .limit(1)
    .maybeSingle()

  // Provide safe defaults when no row exists yet.
  const settings: Partial<SiteSettings> = data ?? {
    whatsapp_number: '',
    contact_email: '',
    location_text: '',
    social_links: {},
    values_content: '',
    blog_enabled: false,
  }

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-color)]">
          Site Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Update the public-facing contact details, social links, and feature
          flags. Changes take effect on the public site within five minutes.
        </p>
      </div>

      {/* ── Settings form card ──────────────────────────────────────── */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--surface)] p-6">
        <SettingsForm settings={settings} />
      </div>
    </div>
  )
}
