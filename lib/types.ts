// Mirrors DB rows — used across Server Components and Server Actions

export type ServiceRecord = {
  id: string
  name: string
  description: string
  category: string
  price_min: number
  is_published: boolean
  is_featured: boolean
  created_at: string
  updated_at: string
}

export type PortfolioItem = {
  id: string
  title: string
  slug: string
  category: string
  problem: string
  solution: string
  result: string
  images: string[]
  live_url: string | null
  is_published: boolean
  is_featured: boolean
  created_at: string
  updated_at: string
}

export type TeamMember = {
  id: string
  name: string
  role: string
  bio: string
  photo_url: string
  is_published: boolean
  sort_order: number
}

export type BlogPost = {
  id: string
  title: string
  slug: string
  content: string
  author_id: string
  publish_state: 'draft' | 'published'
  published_at: string | null
  cover_image: string | null
  created_at: string
  updated_at: string
}

export type SiteSettings = {
  id: string
  whatsapp_number: string
  contact_email: string
  location_text: string
  social_links: Record<string, string>
  values_content: string
  blog_enabled: boolean
  updated_at: string
}

export type MediaAsset = {
  id: string
  filename: string
  storage_path: string
  public_url: string
  mime_type: string
  size_bytes: number
  uploaded_by: string | null
  created_at: string
}

export type UserRole = 'admin' | 'editor'

export type CmsUser = {
  id: string
  email: string
  role: UserRole
  created_at: string
}
