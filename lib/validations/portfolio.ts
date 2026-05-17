import { z } from 'zod'

export const PortfolioSchema = z.object({
  title: z.string().min(1, { message: 'Title is required' }),
  slug: z
    .string()
    .min(1, { message: 'Slug is required' })
    .regex(/^[a-z0-9-]+$/, {
      message: 'Slug may only contain lowercase letters, numbers, and hyphens',
    }),
  category: z.string().min(1, { message: 'Category is required' }),
  problem: z.string().min(1, { message: 'Problem description is required' }),
  solution: z.string().min(1, { message: 'Solution description is required' }),
  result: z.string().min(1, { message: 'Result description is required' }),
  images: z
    .array(z.string().url({ message: 'Each image must be a valid URL' }))
    .min(1, { message: 'At least one image is required' }),
  live_url: z
    .string()
    .url({ message: 'Live URL must be a valid HTTP or HTTPS URL' })
    .nullable()
    .optional(),
  is_published: z.boolean(),
  is_featured: z.boolean(),
})

export type PortfolioInput = z.infer<typeof PortfolioSchema>
