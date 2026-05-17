'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import { getSession } from '@/lib/auth'
import { ServiceSchema } from '@/lib/validations/service'

// ---------------------------------------------------------------------------
// ActionResult
// ---------------------------------------------------------------------------

/**
 * Unified return type for all service Server Actions.
 *
 * - `success: true`  — operation completed; no errors
 * - `success: false, errors` — Zod validation failed; field-level errors
 * - `success: false, error`  — DB/unexpected error; sanitised message with
 *   correlation ID for server-side tracing
 *
 * Requirements: 22.1, 22.3, 22.4
 */
export type ActionResult = {
  success: boolean
  errors?: Record<string, string[]>
  error?: string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Parses a FormData value as a number.
 * Returns NaN when the field is absent or not numeric.
 */
function parseNumber(value: FormDataEntryValue | null): number {
  if (value === null) return NaN
  return Number(value)
}

/**
 * Parses a FormData checkbox/boolean field.
 * HTML checkboxes submit "on" when checked and are absent when unchecked.
 */
function parseBoolean(value: FormDataEntryValue | null): boolean {
  return value === 'true' || value === 'on' || value === '1'
}

/**
 * Revalidates both the public services page and the admin services list so
 * that ISR caches are invalidated immediately after any mutation.
 *
 * Requirements: 15.2, 15.3, 15.4, 15.6
 */
function revalidateServicePaths(): void {
  revalidatePath('/services')
  revalidatePath('/admin/services')
}

// ---------------------------------------------------------------------------
// createService
// ---------------------------------------------------------------------------

/**
 * Creates a new Service_Record in the database.
 *
 * Validates the submitted FormData against `ServiceSchema`. Returns inline
 * field errors on validation failure. On DB error, logs a structured JSON
 * entry with a correlation ID and returns a sanitised message.
 *
 * Requirements: 15.2, 15.5, 22.1, 22.3, 22.4
 */
export async function createService(formData: FormData): Promise<ActionResult> {
  // Parse raw form values
  const raw = {
    name: formData.get('name'),
    description: formData.get('description'),
    category: formData.get('category'),
    price_min: parseNumber(formData.get('price_min')),
    is_published: parseBoolean(formData.get('is_published')),
    is_featured: parseBoolean(formData.get('is_featured')),
  }

  // Validate with Zod
  const parsed = ServiceSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const supabase = createServiceRoleClient()

  try {
    const { error } = await supabase.from('services').insert({
      name: parsed.data.name,
      description: parsed.data.description,
      category: parsed.data.category,
      price_min: parsed.data.price_min,
      is_published: parsed.data.is_published,
      is_featured: parsed.data.is_featured,
    })

    if (error) throw error

    revalidateServicePaths()
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'createService' })
    )
    return {
      success: false,
      error: `Operation failed. Reference: ${correlationId}`,
    }
  }

  // redirect() throws internally — must be called outside try/catch
  redirect('/admin/services')
}

// ---------------------------------------------------------------------------
// updateService
// ---------------------------------------------------------------------------

/**
 * Updates an existing Service_Record identified by `id`.
 *
 * Validates the submitted FormData against `ServiceSchema`. Returns inline
 * field errors on validation failure. On DB error, logs a structured JSON
 * entry with a correlation ID and returns a sanitised message.
 *
 * Requirements: 15.3, 15.5, 22.1, 22.3, 22.4
 */
export async function updateService(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  // Parse raw form values
  const raw = {
    name: formData.get('name'),
    description: formData.get('description'),
    category: formData.get('category'),
    price_min: parseNumber(formData.get('price_min')),
    is_published: parseBoolean(formData.get('is_published')),
    is_featured: parseBoolean(formData.get('is_featured')),
  }

  // Validate with Zod
  const parsed = ServiceSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const supabase = createServiceRoleClient()

  try {
    const { error } = await supabase
      .from('services')
      .update({
        name: parsed.data.name,
        description: parsed.data.description,
        category: parsed.data.category,
        price_min: parsed.data.price_min,
        is_published: parsed.data.is_published,
        is_featured: parsed.data.is_featured,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) throw error

    revalidateServicePaths()
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'updateService' })
    )
    return {
      success: false,
      error: `Operation failed. Reference: ${correlationId}`,
    }
  }

  // redirect() throws internally — must be called outside try/catch
  redirect('/admin/services')
}

// ---------------------------------------------------------------------------
// deleteService
// ---------------------------------------------------------------------------

/**
 * Deletes a Service_Record identified by `id`.
 *
 * On DB error, logs a structured JSON entry with a correlation ID and returns
 * a sanitised message.
 *
 * Requirements: 15.4, 22.1
 */
export async function deleteService(id: string): Promise<ActionResult> {
  const supabase = createServiceRoleClient()

  try {
    const { error } = await supabase.from('services').delete().eq('id', id)

    if (error) throw error

    revalidateServicePaths()
    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'deleteService' })
    )
    return {
      success: false,
      error: `Operation failed. Reference: ${correlationId}`,
    }
  }
}

// ---------------------------------------------------------------------------
// toggleFeatured
// ---------------------------------------------------------------------------

/**
 * Toggles the `is_featured` flag on a Service_Record identified by `id`.
 *
 * On DB error, logs a structured JSON entry with a correlation ID and returns
 * a sanitised message.
 *
 * Requirements: 15.6, 22.1
 */
export async function toggleFeatured(
  id: string,
  isFeatured: boolean
): Promise<ActionResult> {
  const supabase = createServiceRoleClient()

  try {
    const { error } = await supabase
      .from('services')
      .update({
        is_featured: isFeatured,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) throw error

    revalidateServicePaths()
    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'toggleFeatured' })
    )
    return {
      success: false,
      error: `Operation failed. Reference: ${correlationId}`,
    }
  }
}
