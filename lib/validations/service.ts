import { z } from 'zod'

export const ServiceSchema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  description: z.string().min(1, { message: 'Description is required' }),
  category: z.string().min(1, { message: 'Category is required' }),
  price_min: z
    .number({ invalid_type_error: 'Price must be a number' })
    .nonnegative({ message: 'Price must be zero or greater' }),
  is_published: z.boolean(),
  is_featured: z.boolean(),
})

export type ServiceInput = z.infer<typeof ServiceSchema>
