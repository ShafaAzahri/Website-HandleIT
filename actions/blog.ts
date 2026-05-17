'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import { getSession } from '@/lib/auth'
import { BlogPostSchema } from '@/lib/validations/blog'

// ---------------------------------------------------------------------------
// ActionResult type
// ---------------------------------------------------------------------------

export type ActionResult = {
  success: boolean
  errors?: Record<string, string[]>
  error?: string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Revalidates all blog-related cached paths and tags after a mutation. */
function revalidateBlogCache(): void {
  revalidatePath('/blog')
  revalidatePath('/blog/[slug]', 'page')
  revalidateTag('blog', {})
}

// ---------------------------------------------------------------------------
// createBlogPost
// ---------------------------------------------------------------------------

/**
 * Creates a new Blog_Post record in the database.
 *
 * - Validates input with BlogPostSchema.
 * - Records the authenticated user as author_id.
 * - When publish_state is 'published' and no published_at is provided,
 *   sets published_at to the current server time.
 * - On slug uniqueness violation (Postgres code 23505), returns a
 *   field-level error rather than a generic message.
 * - On other DB errors, logs with a correlation ID and returns a
 *   non-technical message.
 *
 * Requirements: 18.2, 18.5, 18.6, 22.1
 */
export async function createBlogPost(formData: FormData): Promise<ActionResult> {
  // 1. Authenticate
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'Unauthorized' }
  }

  // 2. Parse and validate
  const raw = {
    title: formData.get('title'),
    slug: formData.get('slug'),
    content: formData.get('content'),
    publish_state: formData.get('publish_state'),
    published_at: formData.get('published_at') || null,
    cover_image: formData.get('cover_image') || null,
  }

  const parsed = BlogPostSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { title, slug, content, publish_state, published_at, cover_image } = parsed.data

  // 3. Resolve published_at: set to now() when publishing without an explicit date
  const resolvedPublishedAt =
    publish_state === 'published' && !published_at
      ? new Date().toISOString()
      : (published_at ?? null)

  // 4. Persist
  try {
    const supabase = createServiceRoleClient()

    const { error: dbError } = await supabase.from('blog_posts').insert({
      title,
      slug,
      content,
      author_id: session.userId,
      publish_state,
      published_at: resolvedPublishedAt,
      cover_image: cover_image ?? null,
    })

    if (dbError) {
      // Slug uniqueness violation
      if (dbError.code === '23505') {
        return {
          success: false,
          errors: { slug: ['Slug already exists'] },
        }
      }

      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(dbError),
          context: 'createBlogPost',
        })
      )
      return {
        success: false,
        error: `Something went wrong. Reference: ${correlationId}`,
      }
    }

    revalidateBlogCache()
    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'createBlogPost' })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }
}

// ---------------------------------------------------------------------------
// updateBlogPost
// ---------------------------------------------------------------------------

/**
 * Updates an existing Blog_Post record.
 *
 * - Validates input with BlogPostSchema.
 * - When publish_state changes to 'published' and no published_at is
 *   provided, sets published_at to the current server time.
 * - On slug uniqueness violation (Postgres code 23505), returns a
 *   field-level error.
 * - On other DB errors, logs with a correlation ID.
 *
 * Requirements: 18.3, 18.5, 18.6, 22.1
 */
export async function updateBlogPost(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  // 1. Authenticate
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'Unauthorized' }
  }

  // 2. Parse and validate
  const raw = {
    title: formData.get('title'),
    slug: formData.get('slug'),
    content: formData.get('content'),
    publish_state: formData.get('publish_state'),
    published_at: formData.get('published_at') || null,
    cover_image: formData.get('cover_image') || null,
  }

  const parsed = BlogPostSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { title, slug, content, publish_state, published_at, cover_image } = parsed.data

  // 3. Resolve published_at: set to now() when publishing without an explicit date
  const resolvedPublishedAt =
    publish_state === 'published' && !published_at
      ? new Date().toISOString()
      : (published_at ?? null)

  // 4. Persist
  try {
    const supabase = createServiceRoleClient()

    const { error: dbError } = await supabase
      .from('blog_posts')
      .update({
        title,
        slug,
        content,
        publish_state,
        published_at: resolvedPublishedAt,
        cover_image: cover_image ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (dbError) {
      // Slug uniqueness violation
      if (dbError.code === '23505') {
        return {
          success: false,
          errors: { slug: ['Slug already exists'] },
        }
      }

      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(dbError),
          context: 'updateBlogPost',
        })
      )
      return {
        success: false,
        error: `Something went wrong. Reference: ${correlationId}`,
      }
    }

    revalidateBlogCache()
    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'updateBlogPost' })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }
}

// ---------------------------------------------------------------------------
// deleteBlogPost
// ---------------------------------------------------------------------------

/**
 * Deletes a Blog_Post record by ID.
 *
 * - Requires an authenticated session.
 * - On DB error, logs with a correlation ID and returns a non-technical message.
 *
 * Requirements: 18.4, 22.1
 */
export async function deleteBlogPost(id: string): Promise<ActionResult> {
  // 1. Authenticate
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'Unauthorized' }
  }

  // 2. Delete
  try {
    const supabase = createServiceRoleClient()

    const { error: dbError } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id)

    if (dbError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(dbError),
          context: 'deleteBlogPost',
        })
      )
      return {
        success: false,
        error: `Something went wrong. Reference: ${correlationId}`,
      }
    }

    revalidateBlogCache()
    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'deleteBlogPost' })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }
}
