import { Capacitor } from '@capacitor/core'
import type { User } from '@supabase/supabase-js'
import { isLocalMode } from '../lib/dataMode'
import type { AppUser } from '../lib/types'
import {
  getLocalUser,
  localSignInWithApple,
  localSignInWithEmailOtp,
  localSignOut,
  localVerifyEmailOtp,
  onLocalAuthChange,
} from '../local/auth'
import { getSupabase } from '../lib/supabase'

function toAppUser(user: User | null): AppUser | null {
  if (!user) return null
  return { id: user.id, email: user.email }
}

export async function getSession(): Promise<{ user: AppUser | null } | null> {
  if (isLocalMode()) {
    const user = getLocalUser()
    return user ? { user } : null
  }
  const supabase = getSupabase()
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  if (!data.session) return null
  return { user: toAppUser(data.session.user) }
}

export function onAuthStateChange(
  callback: (user: AppUser | null) => void,
): () => void {
  if (isLocalMode()) {
    callback(getLocalUser())
    return onLocalAuthChange(callback)
  }

  const supabase = getSupabase()
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(toAppUser(session?.user ?? null))
  })
  return () => data.subscription.unsubscribe()
}

export async function signInWithEmailOtp(email: string): Promise<void> {
  if (isLocalMode()) {
    await localSignInWithEmailOtp(email)
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true },
  })
  if (error) throw error
}

export async function verifyEmailOtp(
  email: string,
  token: string,
): Promise<AppUser> {
  if (isLocalMode()) {
    return localVerifyEmailOtp(email, token)
  }
  const supabase = getSupabase()
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email',
  })
  if (error) throw error
  if (!data.session?.user) throw new Error('No session returned')
  return toAppUser(data.session.user)!
}

export async function signInWithApple(): Promise<void> {
  if (isLocalMode()) {
    await localSignInWithApple()
    return
  }

  if (!Capacitor.isNativePlatform()) {
    throw new Error('Sign in with Apple is available on iOS only')
  }

  const { SignInWithApple } = await import('@capacitor-community/apple-sign-in')
  const result = await SignInWithApple.authorize({
    clientId: 'app.graze.mvp',
    redirectURI: `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/callback`,
    scopes: 'email name',
  })

  const identityToken = result.response.identityToken
  if (!identityToken) throw new Error('No identity token from Apple')

  const supabase = getSupabase()
  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: identityToken,
  })
  if (error) throw error
}

export async function signOut(): Promise<void> {
  if (isLocalMode()) {
    await localSignOut()
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
