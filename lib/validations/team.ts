import { z } from 'zod'

export const TeamMemberSchema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  role: z.string().min(1, { message: 'Role is required' }),
  bio: z.string().default(''),
  photo_url: z.string().min(1, { message: 'Photo reference is required' }),
  is_published: z.boolean(),
  sort_order: z.number().int().nonnegative().default(0),
})

export type TeamMemberInput = z.infer<typeof TeamMemberSchema>
