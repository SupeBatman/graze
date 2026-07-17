import { PRIMARY_SUGGESTION_COUNT } from '../lib/constants'
import { isLocalMode } from '../lib/dataMode'
import { getSupabase } from '../lib/supabase'
import type { Meal, SuggestionOverride, SuggestionSlotInput } from '../lib/types'
import {
  deleteOverrideForHour as deleteLocalOverridesForHour,
  deleteOverrideSlot as deleteLocalOverrideSlot,
  getOverridesForHour as getLocalOverridesForHour,
  putOverride as putLocalOverride,
} from '../local/db'
import { filterMeals, getMealById, getMealsByHour, getMealsByPeriod } from './mealsCatalog'
import {
  generationToMeal,
  getDismissedMealIds,
  getMoreGenerations,
} from './suggestionActions'

async function resolveOverrideMeal(
  o: SuggestionOverride,
  hour: number,
  period: string,
): Promise<Meal | null> {
  if (o.meal_id) {
    const meal = await getMealById(o.meal_id)
    if (meal) return meal
  }
  if (o.custom_name) {
    return {
      id: o.id,
      hour,
      period,
      name: o.custom_name,
      description: o.custom_description ?? '',
      tags: [],
    }
  }
  return null
}

export async function fetchOverridesForHour(
  userId: string,
  hour: number,
): Promise<SuggestionOverride[]> {
  if (isLocalMode()) {
    return getLocalOverridesForHour(userId, hour)
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('suggestion_overrides')
    .select('*')
    .eq('user_id', userId)
    .eq('hour', hour)
    .order('slot_index')
  if (error) throw error
  return (data ?? []) as SuggestionOverride[]
}

export async function fetchSuggestionsForUser(
  userId: string,
  hour: number,
  period: string,
  restrictions: string[],
): Promise<Meal[]> {
  const dismissed = await getDismissedMealIds(userId, hour)
  const catalog = filterMeals(await getMealsByHour(hour), restrictions).filter(
    (m) => !dismissed.has(m.id),
  )
  const overrides = await fetchOverridesForHour(userId, hour)

  const primary: Meal[] = catalog.slice(0, PRIMARY_SUGGESTION_COUNT)

  for (const o of overrides) {
    if (o.slot_index < 0 || o.slot_index >= PRIMARY_SUGGESTION_COUNT) continue
    const meal = await resolveOverrideMeal(o, hour, period)
    if (meal) primary[o.slot_index] = meal
  }

  return primary.filter((m) => !dismissed.has(m.id))
}

export async function fetchMoreSuggestionsForUser(
  userId: string,
  hour: number,
  period: string,
  restrictions: string[],
): Promise<Meal[]> {
  const dismissed = await getDismissedMealIds(userId, hour)
  const primary = await fetchSuggestionsForUser(
    userId,
    hour,
    period,
    restrictions,
  )
  const shown = new Set(primary.map((m) => m.id))

  const hourCatalog = filterMeals(await getMealsByHour(hour), restrictions).filter(
    (m) => !dismissed.has(m.id),
  )
  const periodCatalog = filterMeals(await getMealsByPeriod(period), restrictions).filter(
    (m) => !dismissed.has(m.id),
  )

  const more: Meal[] = []
  for (const meal of [...hourCatalog.slice(PRIMARY_SUGGESTION_COUNT), ...periodCatalog]) {
    if (shown.has(meal.id)) continue
    shown.add(meal.id)
    more.push(meal)
  }

  const generations = await getMoreGenerations(userId, hour)
  for (const generation of generations) {
    if (dismissed.has(generation.id)) continue
    if (shown.has(generation.id)) continue
    shown.add(generation.id)
    more.push(generationToMeal(generation, hour, period))
  }

  return more
}

export async function fetchAlternativesForHour(
  hour: number,
  restrictions: string[],
  excludeIds: string[],
): Promise<Meal[]> {
  const meals = filterMeals(await getMealsByHour(hour), restrictions)
  const excluded = new Set(excludeIds)
  return meals.filter((m) => !excluded.has(m.id))
}

export async function collectVisibleMealNames(
  userId: string,
  hour: number,
  period: string,
  restrictions: string[],
): Promise<string[]> {
  const primary = await fetchSuggestionsForUser(userId, hour, period, restrictions)
  const more = await fetchMoreSuggestionsForUser(userId, hour, period, restrictions)
  return [...primary, ...more].map((m) => m.name)
}

export async function setSuggestionOverride(
  userId: string,
  hour: number,
  input: SuggestionSlotInput,
): Promise<void> {
  if (isLocalMode()) {
    await putLocalOverride({
      id: crypto.randomUUID(),
      user_id: userId,
      hour,
      slot_index: input.slot_index,
      meal_id: input.meal_id ?? null,
      custom_name: input.custom_name ?? null,
      custom_description: input.custom_description ?? null,
      updated_at: new Date().toISOString(),
    })
    return
  }

  const supabase = getSupabase()
  const { error } = await supabase.from('suggestion_overrides').upsert(
    {
      user_id: userId,
      hour,
      slot_index: input.slot_index,
      meal_id: input.meal_id ?? null,
      custom_name: input.custom_name ?? null,
      custom_description: input.custom_description ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,hour,slot_index' },
  )
  if (error) throw error
}

export async function resetSuggestionsForHour(
  userId: string,
  hour: number,
): Promise<void> {
  if (isLocalMode()) {
    await deleteLocalOverridesForHour(userId, hour)
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase
    .from('suggestion_overrides')
    .delete()
    .eq('user_id', userId)
    .eq('hour', hour)
  if (error) throw error
}

export async function clearSuggestionSlot(
  userId: string,
  hour: number,
  slotIndex: number,
): Promise<void> {
  if (isLocalMode()) {
    await deleteLocalOverrideSlot(userId, hour, slotIndex)
    return
  }
  const supabase = getSupabase()
  const { error } = await supabase
    .from('suggestion_overrides')
    .delete()
    .eq('user_id', userId)
    .eq('hour', hour)
    .eq('slot_index', slotIndex)
  if (error) throw error
}

export async function hasOverridesForHour(
  userId: string,
  hour: number,
): Promise<boolean> {
  const rows = await fetchOverridesForHour(userId, hour)
  return rows.length > 0
}

export async function countMoreSuggestions(
  userId: string,
  hour: number,
  period: string,
  restrictions: string[],
): Promise<number> {
  const more = await fetchMoreSuggestionsForUser(
    userId,
    hour,
    period,
    restrictions,
  )
  return more.length
}
