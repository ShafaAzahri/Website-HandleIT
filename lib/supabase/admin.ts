import 'server-only'
import { createClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase admin client using the service role key.
 * This client bypasses Row Level Security (RLS) and must ONLY be used
 * in trusted server-side contexts (Server Actions, Route Handlers).
 *
 * The `server-only` import at the top of this file ensures that bundling
 * this module in a Client Component will throw a build-time error.
 *
 * Requirements: 12.2, 13.1
 */
export function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl) {
    throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_URL')
  }
  if (!serviceRoleKey) {
    throw new Error('Missing environment variable: SUPABASE_SERVICE_ROLE_KEY')
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      // Disable auto-refresh and session persistence for server-side admin usage
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
