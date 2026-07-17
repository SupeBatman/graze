import { LEGACY_STORAGE_KEY } from '../lib/constants'
import { isLocalMode } from '../lib/dataMode'
import { getSupabase } from '../lib/supabase'
import type { LegacyPersisted, Profile } from '../lib/types'
import {
  getProfile as getLocalProfile,
  putProfile as putLocalProfile,
} from '../local/db'
import { upsertPlanItems } from './mealPlan'

function defaultProfile(userId: string): Profile {
  return {
    id: userId,
    dietary_restrictions: [],
    notifications_enabled: true,
    onboarding_complete: false,
    created_at: new Date().toISOString(),
  }
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (isLocalMode()) {
    return getLocalProfile(userId)
  }

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data as Profile | null
}

export async function ensureProfile(userId: string): Promise<Profile> {
  const existing = await fetchProfile(userId)
  if (existing) return existing

  if (isLocalMode()) {
    return putLocalProfile(defaultProfile(userId))
  }

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('profiles')
    .insert({ id: userId })
    .select('*')
    .single()

  if (error) throw error
  return data as Profile
}

async function saveProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
  const current = await ensureProfile(userId)
  const next = { ...current, ...patch, id: userId }

  if (isLocalMode()) {
    return putLocalProfile(next)
  }

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single()

  if (error) throw error
  return data as Profile
}

export async function updateDietaryRestrictions(
  userId: string,
  restrictions: string[],
): Promise<Profile> {
  return saveProfile(userId, { dietary_restrictions: restrictions })
}

export async function completeOnboarding(
  userId: string,
  restrictions: string[],
): Promise<Profile> {
  return saveProfile(userId, {
    dietary_restrictions: restrictions,
    onboarding_complete: true,
  })
}

export async function updateNotificationsEnabled(
  userId: string,
  enabled: boolean,
): Promise<Profile> {
  return saveProfile(userId, { notifications_enabled: enabled })
}

function loadLegacy(): LegacyPersisted | null {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as LegacyPersisted
  } catch {
    return null
  }
}

export async function migrateLegacyData(userId: string): Promise<void> {
  const legacy = loadLegacy()
  if (!legacy) return

  const profile = await ensureProfile(userId)

  if (legacy.dietary?.length || legacy.notificationsEnabled !== undefined) {
    await saveProfile(userId, {
      dietary_restrictions: legacy.dietary ?? profile.dietary_restrictions,
      notifications_enabled:
        legacy.notificationsEnabled ?? profile.notifications_enabled,
      onboarding_complete:
        legacy.onboardingComplete ?? profile.onboarding_complete,
    })
  }

  if (legacy.mealPlan?.length) {
    await upsertPlanItems(
      userId,
      legacy.mealPlan.map((item) => ({
        time_label: item.time,
        period: item.period,
        meal_name: item.name,
      })),
    )
  }

  localStorage.removeItem(LEGACY_STORAGE_KEY)
}
