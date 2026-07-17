import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isLocalMode } from './dataMode'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!client) {
    if (!url || !anonKey) {
      throw new Error('Supabase is not configured')
    }
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return client
}

export function isSupabaseConfigured(): boolean {
  if (isLocalMode()) return false
  return Boolean(url && anonKey)
}
