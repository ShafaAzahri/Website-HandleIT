'use server'

import { getCurrentUser } from '@/lib/auth'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import type { UserRole } from '@/lib/types'

// ---------------------------------------------------------------------------
// Shared result type
// ---------------------------------------------------------------------------

export type ActionResult = {
  success: boolean
  error?: string
}

// ---------------------------------------------------------------------------
// inviteUser
// ---------------------------------------------------------------------------

/**
 * Provisions a new CMS user via the Supabase Auth admin API and assigns
 * the specified role in the `user_roles` table.
 *
 * Caller must have the `admin` role; returns a 403-equivalent error otherwise.
 *
 * Requirements: 21.2, 13.3, 13.4
 */
export async function inviteUser(formData: FormData): Promise<ActionResult> {
  // 1. Verify caller is admin
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== 'admin') {
    return { success: false, error: 'Forbidden' }
  }

  // 2. Extract and validate inputs
  const email = formData.get('email')
  const role = formData.get('role')

  if (typeof email !== 'string' || !email.trim()) {
    return { success: false, error: 'Email is required' }
  }
  if (role !== 'admin' && role !== 'editor') {
    return { success: false, error: 'Role must be "admin" or "editor"' }
  }

  const adminClient = createServiceRoleClient()

  try {
    // 3. Provision the user via Supabase Auth admin invite API
    const { data: inviteData, error: inviteError } =
      await adminClient.auth.admin.inviteUserByEmail(email.trim())

    if (inviteError || !inviteData.user) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(inviteError),
          context: 'inviteUser.inviteUserByEmail',
        })
      )
      return {
        success: false,
        error: `Failed to invite user. Reference: ${correlationId}`,
      }
    }

    // 4. Insert the role record
    const supabase = createServiceRoleClient()
    const { error: roleError } = await supabase.from('user_roles').insert({
      user_id: inviteData.user.id,
      role: role as UserRole,
    })

    if (roleError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(roleError),
          context: 'inviteUser.insertRole',
        })
      )
      // Best-effort: attempt to clean up the Auth user so we don't leave an
      // orphaned account without a role record.
      await adminClient.auth.admin.deleteUser(inviteData.user.id)
      return {
        success: false,
        error: `Failed to assign role. Reference: ${correlationId}`,
      }
    }

    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'inviteUser' })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }
}

// ---------------------------------------------------------------------------
// changeUserRole
// ---------------------------------------------------------------------------

/**
 * Updates the role of an existing CMS user.
 *
 * Rejects the operation if it would leave zero users with the `admin` role
 * (Property 9 — at least one admin must remain at all times).
 *
 * Caller must have the `admin` role; returns a 403-equivalent error otherwise.
 *
 * Requirements: 21.3, 21.6, 21.7, 13.3, 13.4
 */
export async function changeUserRole(
  userId: string,
  newRole: UserRole
): Promise<ActionResult> {
  // 1. Verify caller is admin
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== 'admin') {
    return { success: false, error: 'Forbidden' }
  }

  // 2. Validate inputs
  if (!userId) {
    return { success: false, error: 'User ID is required' }
  }
  if (newRole !== 'admin' && newRole !== 'editor') {
    return { success: false, error: 'Role must be "admin" or "editor"' }
  }

  const supabase = createServiceRoleClient()

  try {
    // 3. If demoting to non-admin, ensure at least one other admin remains
    if (newRole !== 'admin') {
      const { count, error: countError } = await supabase
        .from('user_roles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'admin')

      if (countError) {
        const correlationId = crypto.randomUUID()
        console.error(
          JSON.stringify({
            correlationId,
            error: String(countError),
            context: 'changeUserRole.countAdmins',
          })
        )
        return {
          success: false,
          error: `Something went wrong. Reference: ${correlationId}`,
        }
      }

      // If there is only 1 admin and we are demoting that admin, reject
      if ((count ?? 0) <= 1) {
        return {
          success: false,
          error: 'Cannot remove the last admin',
        }
      }
    }

    // 4. Update the role
    const { error: updateError } = await supabase
      .from('user_roles')
      .update({ role: newRole })
      .eq('user_id', userId)

    if (updateError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(updateError),
          context: 'changeUserRole.update',
        })
      )
      return {
        success: false,
        error: `Failed to update role. Reference: ${correlationId}`,
      }
    }

    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'changeUserRole' })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }
}

// ---------------------------------------------------------------------------
// removeUser
// ---------------------------------------------------------------------------

/**
 * Removes a CMS user from both the `user_roles` table and Supabase Auth.
 *
 * Rejects self-removal (Requirement 21.5) and rejects removal of the last
 * admin (Property 9 / Requirements 21.6).
 *
 * Caller must have the `admin` role; returns a 403-equivalent error otherwise.
 *
 * Requirements: 21.4, 21.5, 21.6, 13.3, 13.4
 */
export async function removeUser(userId: string): Promise<ActionResult> {
  // 1. Verify caller is admin
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== 'admin') {
    return { success: false, error: 'Forbidden' }
  }

  // 2. Reject self-removal
  if (userId === currentUser.id) {
    return {
      success: false,
      error: 'Self-removal is not permitted. Ask another admin to remove your account.',
    }
  }

  const supabase = createServiceRoleClient()

  try {
    // 3. Fetch the target user's current role to check last-admin guard
    const { data: targetRole, error: fetchError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .single()

    if (fetchError || !targetRole) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(fetchError),
          context: 'removeUser.fetchRole',
        })
      )
      return {
        success: false,
        error: `User not found. Reference: ${correlationId}`,
      }
    }

    // 4. If the target is an admin, ensure at least one other admin remains
    if (targetRole.role === 'admin') {
      const { count, error: countError } = await supabase
        .from('user_roles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'admin')

      if (countError) {
        const correlationId = crypto.randomUUID()
        console.error(
          JSON.stringify({
            correlationId,
            error: String(countError),
            context: 'removeUser.countAdmins',
          })
        )
        return {
          success: false,
          error: `Something went wrong. Reference: ${correlationId}`,
        }
      }

      if ((count ?? 0) <= 1) {
        return {
          success: false,
          error: 'Cannot remove the last admin',
        }
      }
    }

    // 5. Delete the role record first (FK cascade will also handle this, but
    //    being explicit keeps the intent clear and avoids race conditions)
    const { error: deleteRoleError } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)

    if (deleteRoleError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(deleteRoleError),
          context: 'removeUser.deleteRole',
        })
      )
      return {
        success: false,
        error: `Failed to remove user. Reference: ${correlationId}`,
      }
    }

    // 6. Delete from Supabase Auth (requires service role)
    const adminClient = createServiceRoleClient()
    const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(userId)

    if (deleteAuthError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(deleteAuthError),
          context: 'removeUser.deleteAuth',
        })
      )
      return {
        success: false,
        error: `Failed to delete user from Auth. Reference: ${correlationId}`,
      }
    }

    return { success: true }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'removeUser' })
    )
    return {
      success: false,
      error: `Something went wrong. Reference: ${correlationId}`,
    }
  }
}
