import { isLocalMode } from '../lib/dataMode'
import { getSupabase } from '../lib/supabase'
import type { Meal, SuggestionDismissal, SuggestionGeneration } from '../lib/types'
import {
  addDismissal as addLocalDismissal,
  addGeneration as addLocalGeneration,
  deleteGeneration as deleteLocalGeneration,
  getDismissalsForHour as getLocalDismissalsForHour,
  getGenerationsForHour as getLocalGenerationsForHour,
  updateGeneration as updateLocalGeneration,
} from '../local/db'

export async function getDismissedMealIds(
  userId: string,
  hour: number,
): Promise<Set<string>> {
  if (isLocalMode()) {
    const rows = await getLocalDismissalsForHour(userId, hour)
    return new Set(rows.map((r) => r.meal_id))
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('suggestion_dismissals')
    .select('meal_id')
    .eq('user_id', userId)
    .eq('hour', hour)
  if (error) throw error
  return new Set((data ?? []).map((r) => r.meal_id as string))
}

export async function dismissMeal(
  userId: string,
  hour: number,
  mealId: string,
): Promise<void> {
  if (isLocalMode()) {
    await addLocalDismissal({
      id: crypto.randomUUID(),
      user_id: userId,
      hour,
      meal_id: mealId,
      created_at: new Date().toISOString(),
    })
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase.from('suggestion_dismissals').upsert(
    {
      user_id: userId,
      hour,
      meal_id: mealId,
    },
    { onConflict: 'user_id,hour,meal_id' },
  )
  if (error) throw error
}

export async function getMoreGenerations(
  userId: string,
  hour: number,
): Promise<SuggestionGeneration[]> {
  if (isLocalMode()) {
    return getLocalGenerationsForHour(userId, hour)
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('suggestion_generations')
    .select('*')
    .eq('user_id', userId)
    .eq('hour', hour)
    .order('created_at')
  if (error) throw error
  return (data ?? []) as SuggestionGeneration[]
}

export function generationToMeal(
  generation: SuggestionGeneration,
  hour: number,
  period: string,
): Meal {
  return {
    id: generation.id,
    hour,
    period,
    name: generation.name,
    description: generation.description,
    tags: [],
  }
}

export async function addMoreGeneration(
  userId: string,
  hour: number,
  name: string,
  description: string,
): Promise<SuggestionGeneration> {
  const row: SuggestionGeneration = {
    id: crypto.randomUUID(),
    user_id: userId,
    hour,
    name,
    description,
    created_at: new Date().toISOString(),
  }
  if (isLocalMode()) {
    await addLocalGeneration(row)
    return row
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('suggestion_generations')
    .insert(row)
    .select('*')
    .single()
  if (error) throw error
  return data as SuggestionGeneration
}

export async function removeMoreGeneration(
  userId: string,
  hour: number,
  generationId: string,
): Promise<void> {
  if (isLocalMode()) {
    await deleteLocalGeneration(generationId)
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase
    .from('suggestion_generations')
    .delete()
    .eq('id', generationId)
    .eq('user_id', userId)
    .eq('hour', hour)
  if (error) throw error
}

export async function updateMoreGeneration(
  userId: string,
  hour: number,
  generationId: string,
  name: string,
  description: string,
): Promise<void> {
  if (isLocalMode()) {
    const rows = await getLocalGenerationsForHour(userId, hour)
    const row = rows.find((r) => r.id === generationId)
    if (!row) return
    await updateLocalGeneration({
      ...row,
      name,
      description,
    })
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase
    .from('suggestion_generations')
    .update({ name, description })
    .eq('id', generationId)
    .eq('user_id', userId)
    .eq('hour', hour)
  if (error) throw error
}

export async function isGeneratedMealId(
  userId: string,
  hour: number,
  mealId: string,
): Promise<boolean> {
  const rows = await getMoreGenerations(userId, hour)
  return rows.some((r) => r.id === mealId)
}

export type { SuggestionDismissal, SuggestionGeneration }
