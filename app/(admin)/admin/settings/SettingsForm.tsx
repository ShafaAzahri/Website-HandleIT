'use client'

import { useActionState } from 'react'
import { updateSettings, type ActionResult } from '@/actions/settings'
import FormField from '@/components/admin/FormField'
import type { SiteSettings } from '@/lib/types'

async function settingsAction(
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  // Build social_links JSON from individual fields before sending to server
  const social: Record<string, string> = {}
  const instagram = formData.get('instagram')
  const tiktok = formData.get('tiktok')
  const facebook = formData.get('facebook')
  const linkedin = formData.get('linkedin')

  if (typeof instagram === 'string' && instagram.trim()) social.instagram = instagram.trim()
  if (typeof tiktok === 'string' && tiktok.trim()) social.tiktok = tiktok.trim()
  if (typeof facebook === 'string' && facebook.trim()) social.facebook = facebook.trim()
  if (typeof linkedin === 'string' && linkedin.trim()) social.linkedin = linkedin.trim()

  formData.set('social_links', JSON.stringify(social))
  return updateSettings(formData)
}

const inputClass =
  'w-full rounded-md border border-[var(--border-color)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--text-color)] placeholder-[var(--muted)] outline-none transition focus:border-[var(--text-color)] focus:ring-1 focus:ring-[var(--text-color)] disabled:opacity-50'

interface SettingsFormProps {
  settings: Partial<SiteSettings>
}

export default function SettingsForm({ settings }: SettingsFormProps) {
  const [state, formAction, pending] = useActionState<
    ActionResult | undefined,
    FormData
  >(settingsAction, undefined)

  const social = settings.social_links ?? {}

  return (
    <form action={formAction} noValidate className="space-y-6">
      {/* Success banner */}
      {state?.success && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-md border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400"
        >
          Settings saved successfully.
        </div>
      )}

      {/* Top-level error */}
      {state?.error && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {state.error}
        </div>
      )}

      <FormField
        label="WhatsApp Number"
        htmlFor="whatsapp_number"
        required
        error={state?.fieldErrors?.whatsapp_number?.[0]}
      >
        <input
          id="whatsapp_number"
          name="whatsapp_number"
          type="tel"
          defaultValue={settings.whatsapp_number ?? ''}
          placeholder="+628123456789"
          autoComplete="off"
          className={inputClass}
        />
      </FormField>

      <FormField
        label="Contact Email"
        htmlFor="contact_email"
        required
        error={state?.fieldErrors?.contact_email?.[0]}
      >
        <input
          id="contact_email"
          name="contact_email"
          type="email"
          defaultValue={settings.contact_email ?? ''}
          placeholder="hello@handleit.id"
          autoComplete="off"
          className={inputClass}
        />
      </FormField>

      <FormField
        label="Location Text"
        htmlFor="location_text"
        required
        error={state?.fieldErrors?.location_text?.[0]}
      >
        <input
          id="location_text"
          name="location_text"
          type="text"
          defaultValue={settings.location_text ?? ''}
          placeholder="Jl. Contoh No. 1, Kota, Provinsi"
          autoComplete="off"
          className={inputClass}
        />
      </FormField>

      {/* ── Social Media Links ──────────────────────────────────────── */}
      <fieldset className="space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--background)] p-5">
        <legend className="px-2 text-sm font-semibold text-[var(--text-color)]">
          Media Sosial
        </legend>
        <p className="text-xs text-[var(--muted)]">
          Masukkan URL lengkap (harus diawali <code className="font-mono">https://</code>).
          Kosongkan jika tidak digunakan — hanya yang terisi yang akan ditampilkan.
        </p>

        <FormField
          label="Instagram"
          htmlFor="instagram"
          error={state?.fieldErrors?.social_links?.[0]}
        >
          <input
            id="instagram"
            name="instagram"
            type="url"
            defaultValue={social.instagram ?? ''}
            placeholder="https://instagram.com/handleit"
            autoComplete="off"
            className={inputClass}
          />
        </FormField>

        <FormField label="TikTok" htmlFor="tiktok">
          <input
            id="tiktok"
            name="tiktok"
            type="url"
            defaultValue={social.tiktok ?? ''}
            placeholder="https://tiktok.com/@handleit"
            autoComplete="off"
            className={inputClass}
          />
        </FormField>

        <FormField label="Facebook" htmlFor="facebook">
          <input
            id="facebook"
            name="facebook"
            type="url"
            defaultValue={social.facebook ?? ''}
            placeholder="https://facebook.com/handleit"
            autoComplete="off"
            className={inputClass}
          />
        </FormField>

        <FormField label="LinkedIn" htmlFor="linkedin">
          <input
            id="linkedin"
            name="linkedin"
            type="url"
            defaultValue={social.linkedin ?? ''}
            placeholder="https://linkedin.com/company/handleit"
            autoComplete="off"
            className={inputClass}
          />
        </FormField>
      </fieldset>

      <FormField
        label="Values & Approach"
        htmlFor="values_content"
        error={state?.fieldErrors?.values_content?.[0]}
      >
        <textarea
          id="values_content"
          name="values_content"
          rows={6}
          defaultValue={settings.values_content ?? ''}
          placeholder="Describe HandleIT's values and working approach…"
          className={`${inputClass} resize-y`}
        />
        <p className="text-xs text-[var(--muted)]">
          Displayed on the About page values section.
        </p>
      </FormField>

      <div className="flex items-start gap-3 rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-4 py-3">
        <input
          id="blog_enabled"
          name="blog_enabled"
          type="checkbox"
          defaultChecked={settings.blog_enabled ?? false}
          value="on"
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border border-[var(--border-color)] accent-[var(--text-color)]"
        />
        <div>
          <label
            htmlFor="blog_enabled"
            className="cursor-pointer text-sm font-medium text-[var(--text-color)]"
          >
            Enable Blog
          </label>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            When enabled, the public <code className="font-mono">/blog</code>{' '}
            route becomes accessible. When disabled, all blog paths return 404.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[var(--border-color)] pt-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-[var(--text-color)] px-5 py-2 text-sm font-semibold text-[var(--background)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </form>
  )
}
