import { createClient } from '@supabase/supabase-js'

const getSupabaseClient = () => {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

  if (!serviceRole) {
    // Return a dummy client during build
    return null
  }

  return createClient(url, serviceRole)
}

export const supabase = getSupabaseClient()
