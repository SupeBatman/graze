import { formatHourLabel } from '../lib/constants'
import { isLocalMode } from '../lib/dataMode'
import { getSupabase } from '../lib/supabase'
import type { HourSlot, Meal } from '../lib/types'
import {
  filterMeals,
  getAllMeals,
  getMealsByHour,
} from '../local/db'

export async function fetchHourSlots(): Promise<HourSlot[]> {
  if (isLocalMode()) {
    const meals = await getAllMeals()
    const byHour = new Map<number, string>()
    for (const m of meals) {
      if (!byHour.has(m.hour)) byHour.set(m.hour, m.period)
    }
    return [...byHour.entries()]
      .sort(([a], [b]) => a - b)
      .map(([hour, period]) => ({
        hour,
        period,
        label: formatHourLabel(hour),
      }))
  }

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('hour_slots')
    .select('hour, period')
    .order('hour')

  if (error) throw error

  return (data ?? []).map((row) => ({
    hour: row.hour,
    period: row.period,
    label: formatHourLabel(row.hour),
  }))
}

export async function fetchSuggestions(
  hour: number,
  restrictions: string[],
): Promise<Meal[]> {
  if (isLocalMode()) {
    const meals = await getMealsByHour(hour)
    return filterMeals(meals, restrictions)
  }

  const supabase = getSupabase()
  const { data, error } = await supabase.rpc('get_suggestions', {
    p_hour: hour,
    p_restrictions: restrictions,
  })

  if (error) throw error
  return (data ?? []) as Meal[]
}
