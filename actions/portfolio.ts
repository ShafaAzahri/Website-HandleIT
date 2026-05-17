'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import { PortfolioSchema } from '@/lib/validations/portfolio'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ActionResult =
  | { success: true }
  | { success: false; errors: Record<string, string[]> }
  | { success: false; error: string }

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Parses a FormData object into a plain object suitable for Zod validation.
 * Handles the `images` array field and boolean checkboxes.
 */
function parsePortfolioFormData(formData: FormData): Record<string, unknown> {
  return {
    title: formData.get('title'),
    slug: formData.get('slug'),
    category: formData.get('category'),
    problem: formData.get('problem'),
    solution: formData.get('solution'),
    result: formData.get('result'),
    // images may be submitted as multiple values under the same key
    images: formData.getAll('images').filter(Boolean),
    // live_url: treat empty string as null
    live_url: (formData.get('live_url') as string | null) || null,
    is_published: formData.get('is_published') === 'true',
    is_featured: formData.get('is_featured') === 'true',
  }
}

/**
 * Revalidates all ISR paths and tags related to portfolio content.
 * Called after every successful mutation.
 *
 * Requirements: 22.1 (cache invalidation within five minutes via on-demand revalidation)
 */
function revalidatePortfolioCache(): void {
  revalidatePath('/portfolio')
  revalidatePath('/portfolio/[slug]', 'page')
  revalidateTag('portfolio', {})
}

// ---------------------------------------------------------------------------
// createPortfolioItem
// ---------------------------------------------------------------------------

/**
 * Creates a new portfolio item.
 *
 * - Validates input with PortfolioSchema (Req 16.2, 16.7)
 * - Enforces slug uniqueness via DB unique constraint (Req 16.5, 16.6)
 * - Validates live_url as HTTP/HTTPS when provided (Req 16.7)
 * - Revalidates ISR cache on success (Req 22.1)
 *
 * Requirements: 16.2, 16.5, 16.6, 16.7, 22.1
 */
export async function createPortfolioItem(
  formData: FormData
): Promise<ActionResult> {
  // 1. Validate
  const raw = parsePortfolioFormData(formData)
  const parsed = PortfolioSchema.safeParse(raw)

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const payload = parsed.data

  // 2. Persist
  try {
    const supabase = createServiceRoleClient()

    const { error } = await supabase.from('portfolio_items').insert({
      title: payload.title,
      slug: payload.slug,
      category: payload.category,
      problem: payload.problem,
      solution: payload.solution,
      result: payload.result,
      images: payload.images,
      live_url: payload.live_url ?? null,
      is_published: payload.is_published,
      is_featured: payload.is_featured,
    })

    if (error) {
      // Postgres unique constraint violation (Req 16.5, 16.6)
      if (error.code === '23505') {
        return {
          success: false,
          errors: { slug: ['Slug already exists'] },
        }
      }

      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(error),
          context: 'createPortfolioItem',
        })
      )
      return {
        success: false,
        error: `Something went wrong. Reference: ${correlationId}`,
      }
    }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(err),
        context: 'createPortfolioItem',
      })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }

  // 3. Revalidate ISR cache (Req 22.1)
  revalidatePortfolioCache()

  return { success: true }
}

// ---------------------------------------------------------------------------
// updatePortfolioItem
// ---------------------------------------------------------------------------

/**
 * Updates an existing portfolio item by ID.
 *
 * - Validates input with PortfolioSchema (Req 16.3, 16.7)
 * - Enforces slug uniqueness — allows the item to keep its own slug (Req 16.5, 16.6)
 * - Validates live_url as HTTP/HTTPS when provided (Req 16.7)
 * - Revalidates ISR cache on success (Req 22.1)
 *
 * Requirements: 16.3, 16.5, 16.6, 16.7, 22.1
 */
export async function updatePortfolioItem(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  // 1. Validate
  const raw = parsePortfolioFormData(formData)
  const parsed = PortfolioSchema.safeParse(raw)

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const payload = parsed.data

  // 2. Persist
  try {
    const supabase = createServiceRoleClient()

    const { error } = await supabase
      .from('portfolio_items')
      .update({
        title: payload.title,
        slug: payload.slug,
        category: payload.category,
        problem: payload.problem,
        solution: payload.solution,
        result: payload.result,
        images: payload.images,
        live_url: payload.live_url ?? null,
        is_published: payload.is_published,
        is_featured: payload.is_featured,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      // Postgres unique constraint violation (Req 16.5, 16.6)
      if (error.code === '23505') {
        return {
          success: false,
          errors: { slug: ['Slug already exists'] },
        }
      }

      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(error),
          context: 'updatePortfolioItem',
          id,
        })
      )
      return {
        success: false,
        error: `Something went wrong. Reference: ${correlationId}`,
      }
    }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(err),
        context: 'updatePortfolioItem',
        id,
      })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }

  // 3. Revalidate ISR cache (Req 22.1)
  revalidatePortfolioCache()

  return { success: true }
}

// ---------------------------------------------------------------------------
// deletePortfolioItem
// ---------------------------------------------------------------------------

/**
 * Deletes a portfolio item by ID.
 *
 * - Revalidates ISR cache on success (Req 22.1)
 *
 * Requirements: 16.4, 22.1
 */
export async function deletePortfolioItem(id: string): Promise<ActionResult> {
  try {
    const supabase = createServiceRoleClient()

    const { error } = await supabase
      .from('portfolio_items')
      .delete()
      .eq('id', id)

    if (error) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(error),
          context: 'deletePortfolioItem',
          id,
        })
      )
      return {
        success: false,
        error: `Something went wrong. Reference: ${correlationId}`,
      }
    }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(err),
        context: 'deletePortfolioItem',
        id,
      })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }

  // Revalidate ISR cache (Req 22.1)
  revalidatePortfolioCache()

  return { success: true }
}
