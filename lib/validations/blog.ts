import { z } from 'zod'

export const BlogPostSchema = z.object({
  title: z.string().min(1, { message: 'Title is required' }),
  slug: z
    .string()
    .min(1, { message: 'Slug is required' })
    .regex(/^[a-z0-9-]+$/, {
      message: 'Slug may only contain lowercase letters, numbers, and hyphens',
    }),
  content: z.string().min(1, { message: 'Content is required' }),
  publish_state: z.enum(['draft', 'published'], {
    errorMap: () => ({ message: "Publish state must be 'draft' or 'published'" }),
  }),
  published_at: z.string().datetime().nullable().optional(),
  cover_image: z.string().nullable().optional(),
})

export type BlogPostInput = z.infer<typeof BlogPostSchema>
