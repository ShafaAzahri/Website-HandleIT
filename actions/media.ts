'use server'

import { createServiceRoleClient } from '@/lib/supabase/admin'
import { getSession } from '@/lib/auth'
import { MediaUploadSchema } from '@/lib/validations/media'
import type { MediaAsset } from '@/lib/types'

// ---------------------------------------------------------------------------
// ActionResult type
// ---------------------------------------------------------------------------

export type ActionResult = {
  /** Non-technical error message with correlation ID for unexpected failures */
  error?: string
  /** Per-field validation errors keyed by field name */
  fieldErrors?: Partial<Record<string, string[]>>
}

// ---------------------------------------------------------------------------
// getMediaAssets
// ---------------------------------------------------------------------------

/**
 * Fetches all media assets from the database.
 *
 * Used by MediaPicker to populate the gallery modal.
 * Requirements: 20.1, 20.7
 */
export async function getMediaAssets(): Promise<{
  assets?: MediaAsset[]
  error?: string
}> {
  try {
    const supabase = createServiceRoleClient()

    const { data, error } = await supabase
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({ correlationId, error: String(error), context: 'getMediaAssets' })
      )
      return { error: `Failed to load media. Reference: ${correlationId}` }
    }

    return { assets: (data ?? []) as MediaAsset[] }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({ correlationId, error: String(err), context: 'getMediaAssets' })
    )
    return { error: `Failed to load media. Reference: ${correlationId}` }
  }
}

// ---------------------------------------------------------------------------
// uploadMedia
// ---------------------------------------------------------------------------

/**
 * Uploads an image file to Supabase Storage and records a Media_Asset row.
 *
 * Validates the file against MediaUploadSchema (MIME type + size). On
 * validation failure returns inline field errors. On Storage error assigns
 * a correlation ID, logs structured JSON, and returns a sanitised message.
 *
 * Requirements: 20.2, 20.3, 20.4, 22.2
 */
export async function uploadMedia(
  formData: FormData
): Promise<ActionResult & { asset?: MediaAsset }> {
  // ------------------------------------------------------------------
  // 1. Extract file from FormData
  // ------------------------------------------------------------------
  const rawFile = formData.get('file')

  if (!(rawFile instanceof File)) {
    return { fieldErrors: { file: ['No file provided'] } }
  }

  // ------------------------------------------------------------------
  // 2. Validate with MediaUploadSchema
  // ------------------------------------------------------------------
  const parsed = MediaUploadSchema.safeParse({ file: rawFile })
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Partial<Record<string, string[]>> }
  }

  const file = parsed.data.file

  // ------------------------------------------------------------------
  // 3. Resolve authenticated user (for uploaded_by)
  // ------------------------------------------------------------------
  const session = await getSession()

  // ------------------------------------------------------------------
  // 4. Build a unique storage path: {userId}/{timestamp}-{filename}
  // ------------------------------------------------------------------
  const timestamp = Date.now()
  const safeFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const userId = session?.userId ?? 'anonymous'
  const storagePath = `${userId}/${timestamp}-${safeFilename}`

  // ------------------------------------------------------------------
  // 5. Upload to Supabase Storage `media` bucket
  // ------------------------------------------------------------------
  const supabase = createServiceRoleClient()

  const { error: storageError } = await supabase.storage
    .from('media')
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    })

  if (storageError) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(storageError),
        context: 'uploadMedia:storage',
        storagePath,
      })
    )
    return { error: `Upload failed. Reference: ${correlationId}` }
  }

  // ------------------------------------------------------------------
  // 6. Get public URL
  // ------------------------------------------------------------------
  const { data: urlData } = supabase.storage
    .from('media')
    .getPublicUrl(storagePath)

  const publicUrl = urlData.publicUrl

  // ------------------------------------------------------------------
  // 7. Insert media_assets row
  // ------------------------------------------------------------------
  try {
    const { data: assetData, error: dbError } = await supabase
      .from('media_assets')
      .insert({
        filename: file.name,
        storage_path: storagePath,
        public_url: publicUrl,
        mime_type: file.type,
        size_bytes: file.size,
        uploaded_by: session?.userId ?? null,
      })
      .select()
      .single()

    if (dbError) {
      // Storage upload succeeded but DB insert failed — log and return error.
      // The orphaned Storage object will need manual cleanup; correlation ID
      // allows support to trace it.
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(dbError),
          context: 'uploadMedia:db',
          storagePath,
        })
      )
      return { error: `Upload failed. Reference: ${correlationId}` }
    }

    return { asset: assetData as MediaAsset }
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(err),
        context: 'uploadMedia:db',
        storagePath,
      })
    )
    return { error: `Upload failed. Reference: ${correlationId}` }
  }
}

// ---------------------------------------------------------------------------
// deleteMedia
// ---------------------------------------------------------------------------

/**
 * Deletes a Media_Asset from Supabase Storage and removes the database row.
 *
 * Fetches the `storage_path` from `media_assets` first, then removes the
 * file from Storage, then deletes the DB row. On Storage error assigns a
 * correlation ID, logs structured JSON, and returns a sanitised message.
 *
 * Requirements: 20.5, 22.2
 */
export async function deleteMedia(id: string): Promise<ActionResult> {
  const supabase = createServiceRoleClient()

  // ------------------------------------------------------------------
  // 1. Fetch the media_assets row to get storage_path
  // ------------------------------------------------------------------
  const { data: asset, error: fetchError } = await supabase
    .from('media_assets')
    .select('storage_path')
    .eq('id', id)
    .single()

  if (fetchError || !asset) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: fetchError ? String(fetchError) : 'Asset not found',
        context: 'deleteMedia:fetch',
        id,
      })
    )
    return { error: `Delete failed. Reference: ${correlationId}` }
  }

  // ------------------------------------------------------------------
  // 2. Remove file from Storage
  // ------------------------------------------------------------------
  const { error: storageError } = await supabase.storage
    .from('media')
    .remove([asset.storage_path])

  if (storageError) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(storageError),
        context: 'deleteMedia:storage',
        storagePath: asset.storage_path,
      })
    )
    return { error: `Delete failed. Reference: ${correlationId}` }
  }

  // ------------------------------------------------------------------
  // 3. Delete the media_assets row
  // ------------------------------------------------------------------
  try {
    const { error: dbError } = await supabase
      .from('media_assets')
      .delete()
      .eq('id', id)

    if (dbError) {
      const correlationId = crypto.randomUUID()
      console.error(
        JSON.stringify({
          correlationId,
          error: String(dbError),
          context: 'deleteMedia:db',
          id,
        })
      )
      return { error: `Delete failed. Reference: ${correlationId}` }
    }

    return {}
  } catch (err) {
    const correlationId = crypto.randomUUID()
    console.error(
      JSON.stringify({
        correlationId,
        error: String(err),
        context: 'deleteMedia:db',
        id,
      })
    )
    return { error: `Delete failed. Reference: ${correlationId}` }
  }
}
