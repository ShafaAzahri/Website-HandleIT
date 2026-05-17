import { z } from 'zod'

export const SettingsSchema = z.object({
  whatsapp_number: z
    .string()
    .regex(/^\+?[1-9]\d{7,14}$/, {
      message: 'WhatsApp number must be in international format',
    }),
  contact_email: z.string().email({ message: 'Contact email must be a valid email address' }),
  location_text: z.string().min(1, { message: 'Location text is required' }),
  social_links: z.record(
    z.string().url({ message: 'Each social link must be a valid URL' })
  ),
  values_content: z.string(),
  blog_enabled: z.boolean(),
})

export type SettingsInput = z.infer<typeof SettingsSchema>
