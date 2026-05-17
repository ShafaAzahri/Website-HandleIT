import { z } from 'zod'

export const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export const MediaUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine(
      (f) => (ACCEPTED_MIME_TYPES as readonly string[]).includes(f.type),
      {
        message: `Accepted types: ${ACCEPTED_MIME_TYPES.join(', ')}`,
      }
    )
    .refine(
      (f) => f.size <= MAX_FILE_SIZE_BYTES,
      {
        message: 'File must be 5 MB or smaller',
      }
    ),
})

export type MediaUploadInput = z.infer<typeof MediaUploadSchema>
