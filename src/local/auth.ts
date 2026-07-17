import type { AppUser } from '../lib/types'
import { LOCAL_DEV_OTP } from '../lib/dataMode'

const SESSION_KEY = 'graze-local-session'
const PENDING_EMAIL_KEY = 'graze-local-pending-email'

type LocalSession = {
  user: AppUser
}

type AuthListener = (user: AppUser | null) => void

const listeners = new Set<AuthListener>()

function notify(user: AppUser | null) {
  listeners.forEach((fn) => fn(user))
}

function loadSession(): LocalSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as LocalSession
  } catch {
    return null
  }
}

function saveSession(user: AppUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user }))
}

function userIdFromEmail(email: string): string {
  let hash = 0
  for (let i = 0; i < email.length; i++) {
    hash = (hash << 5) - hash + email.charCodeAt(i)
    hash |= 0
  }
  return `local-${Math.abs(hash).toString(16).padStart(8, '0')}`
}

export function getLocalUser(): AppUser | null {
  return loadSession()?.user ?? null
}

export function onLocalAuthChange(listener: AuthListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export async function localSignInWithEmailOtp(email: string): Promise<void> {
  localStorage.setItem(PENDING_EMAIL_KEY, email.trim().toLowerCase())
}

export async function localVerifyEmailOtp(
  email: string,
  token: string,
): Promise<AppUser> {
  const normalized = email.trim().toLowerCase()
  const pending = localStorage.getItem(PENDING_EMAIL_KEY)
  if (pending && pending !== normalized) {
    throw new Error('Email does not match the code request')
  }
  if (token.trim() !== LOCAL_DEV_OTP) {
    throw new Error(`Invalid code. Use ${LOCAL_DEV_OTP} in local mode.`)
  }

  const user: AppUser = {
    id: userIdFromEmail(normalized),
    email: normalized,
  }
  saveSession(user)
  localStorage.removeItem(PENDING_EMAIL_KEY)
  notify(user)
  return user
}

export async function localSignInWithApple(): Promise<AppUser> {
  const user: AppUser = {
    id: 'local-apple-user',
    email: 'apple@local.dev',
  }
  saveSession(user)
  notify(user)
  return user
}

export async function localSignOut(): Promise<void> {
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(PENDING_EMAIL_KEY)
  notify(null)
}
