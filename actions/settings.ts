'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import { getSession } from '@/lib/auth'
import { SettingsSchema } from '@/lib/validations/settings'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ActionResult = {
  /** Present when the action succeeds */
  success?: boolean
  /** Top-level (non-field) error message, e.g. DB failure with correlation ID */
  error?: string
  /** Field-level validation errors keyed by field name */
  fieldErrors?: Partial<Record<string, string[]>>
}

// ---------------------------------------------------------------------------
// updateSettings
// ---------------------------------------------------------------------------

/**
 * Persists updated Site_Settings to the database.
 *
 * - Validates all fields with SettingsSchema (Zod).
 * - Returns field-level errors for invalid WhatsApp number or email.
 * - Uses upsert because site_settings always has exactly one row.
 * - On success, revalidates all public pages and the settings cache tag so
 *   ISR-cached pages pick up the new values within the 5-minute window
 *   (or immediately via on-demand revalidation).
 *
 * Requirements: 19.2, 19.3, 19.4, 19.5, 19.6, 19.7, 22.1
 */
export async function updateSettings(formData: FormData): Promise<ActionResult> {
  // ------------------------------------------------------------------
  // 1. Parse raw FormData values
  // ------------------------------------------------------------------
  const rawWhatsapp = formData.get('whatsapp_number')
  const rawEmail = formData.get('contact_email')
  const rawLocation = formData.get('location_text')
  const rawSocialLinks = formData.get('social_links')
  const rawValuesContent = formData.get('values_content')
  const rawBlogEnabled = formData.get('blog_enabled')

  // social_links is serialised as a JSON string by the form
  let parsedSocialLinks: Record<string, string> = {}
  if (typeof rawSocialLinks === 'string' && rawSocialLinks.trim() !== '') {
    try {
      parsedSocialLinks = JSON.parse(rawSocialLinks)
    } catch {
      return {
        fieldErrors: {
          social_links: ['Social links must be valid JSON'],
        },
      }
    }
  }

  // blog_enabled is a checkbox — present means true, absent means false
  const parsedBlogEnabled = rawBlogEnabled === 'true' || rawBlogEnabled === 'on'

  // ------------------------------------------------------------------
  // 2. Validate with SettingsSchema
  // ------------------------------------------------------------------
  const parsed = SettingsSchema.safeParse({
    whatsapp_number: typeof rawWhatsapp === 'string' ? rawWhatsapp : '',
    contact_email: typeof rawEmail === 'string' ? rawEmail : '',
    location_text: typeof rawLocation === 'string' ? rawLocation : '',
    social_links: parsedSocialLinks,
    values_content: typeof rawValuesContent === 'string' ? rawValuesContent : '',
    blog_enabled: parsedBlogEnabled,
  })

  if (!parsed.success) {
    // Flatten Zod errors into field-keyed arrays (Req 22.3, 22.4)
    const fieldErrors: Partial<Record<string, string[]>> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as string
      if (!fieldErrors[key]) fieldErrors[key] = []
      fieldErrors[key]!.push(issue.message)
    }
    return { fieldErrors }
  }

  const data = parsed.data

  // ------------------------------------------------------------------
  // 2.5 Verify session (must be authenticated)
  // ------------------------------------------------------------------
  const session = await getSession()
  if (!session) {
    return { error: 'Unauthorized' }
  }

  // ------------------------------------------------------------------
  // 3. Upsert to database (service role bypasses RLS — auth is handled above)
  // ------------------------------------------------------------------
  try {
    const supabase = createServiceRoleClient()

    // Fetch the existing row id so we can upsert by primary key.
    // site_settings always has exactly one row.
    const { data: existing, error: fetchError } = await supabase
      .from('site_settings')
      .select('id')
      .limit(1)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') {
      // PGRST116 = "no rows returned" — acceptable on first run
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(fetchError),
          context: 'updateSettings:fetch',
        })
      )
      return { error: `Something went wrong. Reference: ${correlationId}` }
    }

    const upsertPayload = {
      ...(existing?.id ? { id: existing.id } : {}),
      whatsapp_number: data.whatsapp_number,
      contact_email: data.contact_email,
      location_text: data.location_text,
      social_links: data.social_links,
      values_content: data.values_content,
      blog_enabled: data.blog_enabled,
      updated_at: new Date().toISOString(),
    }

    const { error: upsertError } = await supabase
      .from('site_settings')
      .upsert(upsertPayload, { onConflict: 'id' })

    if (upsertError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(upsertError),
          context: 'updateSettings:upsert',
        })
      )
      return { error: `Something went wrong. Reference: ${correlationId}` }
    }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(err),
        context: 'updateSettings',
      })
    )
    return { error: `Something went wrong. Reference: ${correlationId}` }
  }

  // ------------------------------------------------------------------
  // 4. Revalidate ISR caches for all public pages (Req 19.6)
  //    and the settings cache tag so any fetch(..., { next: { tags: ['site_settings'] } })
  //    is also invalidated.
  // ------------------------------------------------------------------
  revalidatePath('/', 'page')
  revalidatePath('/services', 'page')
  revalidatePath('/portfolio', 'page')
  revalidatePath('/about', 'page')
  revalidatePath('/contact', 'page')
  revalidatePath('/blog', 'page')
  revalidatePath('/admin/settings', 'page')
  revalidateTag('site_settings', {})

  return { success: true }
}
