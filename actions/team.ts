'use server'

import { revalidatePath } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import { TeamMemberSchema } from '@/lib/validations/team'

// ---------------------------------------------------------------------------
// ActionResult type
// ---------------------------------------------------------------------------

export type ActionResult = {
  /** Non-technical error message with correlation ID for DB/unexpected failures */
  error?: string
  /** Per-field validation errors keyed by field name */
  fieldErrors?: Partial<Record<string, string[]>>
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Parses a FormData object into the shape expected by TeamMemberSchema.
 * `sort_order` is coerced to an integer; `is_published` is coerced to boolean.
 */
function parseTeamFormData(formData: FormData) {
  return {
    name: formData.get('name'),
    role: formData.get('role'),
    bio: formData.get('bio') ?? '',
    photo_url: formData.get('photo_url'),
    is_published: formData.get('is_published') === 'true',
    sort_order: parseInt(String(formData.get('sort_order') ?? '0'), 10),
  }
}

// ---------------------------------------------------------------------------
// createTeamMember
// ---------------------------------------------------------------------------

/**
 * Creates a new Team_Member_Record in the database.
 *
 * Validates the submitted FormData against TeamMemberSchema. Returns inline
 * field errors on validation failure. On DB error, returns a sanitised
 * message with a correlation ID.
 *
 * Calls revalidatePath for '/about' and '/admin/team' on success.
 *
 * Requirements: 17.2, 17.5, 22.1
 */
export async function createTeamMember(
  formData: FormData
): Promise<ActionResult> {
  const raw = parseTeamFormData(formData)

  const parsed = TeamMemberSchema.safeParse(raw)
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors }
  }

  try {
    const supabase = createServiceRoleClient()

    const { error } = await supabase.from('team_members').insert({
      name: parsed.data.name,
      role: parsed.data.role,
      bio: parsed.data.bio,
      photo_url: parsed.data.photo_url,
      is_published: parsed.data.is_published,
      sort_order: parsed.data.sort_order,
    })

    if (error) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(error),
          context: 'createTeamMember',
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
        context: 'createTeamMember',
      })
    )
    return { error: `Something went wrong. Reference: ${correlationId}` }
  }

  revalidatePath('/about')
  revalidatePath('/admin/team')

  return {}
}

// ---------------------------------------------------------------------------
// updateTeamMember
// ---------------------------------------------------------------------------

/**
 * Updates an existing Team_Member_Record identified by `id`.
 *
 * Validates the submitted FormData against TeamMemberSchema. Returns inline
 * field errors on validation failure. On DB error, returns a sanitised
 * message with a correlation ID.
 *
 * Calls revalidatePath for '/about' and '/admin/team' on success.
 *
 * Requirements: 17.3, 17.5, 22.1
 */
export async function updateTeamMember(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const raw = parseTeamFormData(formData)

  const parsed = TeamMemberSchema.safeParse(raw)
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors }
  }

  try {
    const supabase = createServiceRoleClient()

    const { error } = await supabase
      .from('team_members')
      .update({
        name: parsed.data.name,
        role: parsed.data.role,
        bio: parsed.data.bio,
        photo_url: parsed.data.photo_url,
        is_published: parsed.data.is_published,
        sort_order: parsed.data.sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(error),
          context: 'updateTeamMember',
          id,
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
        context: 'updateTeamMember',
        id,
      })
    )
    return { error: `Something went wrong. Reference: ${correlationId}` }
  }

  revalidatePath('/about')
  revalidatePath('/admin/team')

  return {}
}

// ---------------------------------------------------------------------------
// deleteTeamMember
// ---------------------------------------------------------------------------

/**
 * Deletes a Team_Member_Record identified by `id`.
 *
 * On DB error, returns a sanitised message with a correlation ID.
 * Calls revalidatePath for '/about' and '/admin/team' on success.
 *
 * Requirements: 17.4, 22.1
 */
export async function deleteTeamMember(id: string): Promise<ActionResult> {
  try {
    const supabase = createServiceRoleClient()

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', id)

    if (error) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(error),
          context: 'deleteTeamMember',
          id,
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
        context: 'deleteTeamMember',
        id,
      })
    )
    return { error: `Something went wrong. Reference: ${correlationId}` }
  }

  revalidatePath('/about')
  revalidatePath('/admin/team')

  return {}
}
