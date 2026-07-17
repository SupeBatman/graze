export type DataMode = 'local' | 'supabase'

export function getDataMode(): DataMode {
  const explicit = import.meta.env.VITE_DATA_MODE
  if (explicit === 'supabase') return 'supabase'
  if (explicit === 'local') return 'local'
  if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) {
    return 'supabase'
  }
  return 'local'
}

export function isLocalMode(): boolean {
  return getDataMode() === 'local'
}

export function isBackendConfigured(): boolean {
  if (isLocalMode()) return true
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY,
  )
}

export const LOCAL_DEV_OTP = '123456'
