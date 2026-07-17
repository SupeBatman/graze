import { isLocalMode } from '../lib/dataMode'
import { getSupabase } from '../lib/supabase'
import type { Meal } from '../lib/types'
import {
  filterMeals,
  getAllMeals,
  getMealsByHour as getLocalMealsByHour,
  getMealById as getLocalMealById,
} from '../local/db'

export { filterMeals, getAllMeals }

export async function getMealsByHour(hour: number): Promise<Meal[]> {
  if (isLocalMode()) {
    return getLocalMealsByHour(hour)
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('hour', hour)
    .order('name')
  if (error) throw error
  return (data ?? []) as Meal[]
}

export async function getMealsByPeriod(period: string): Promise<Meal[]> {
  if (isLocalMode()) {
    const all = await getAllMeals()
    return all.filter((m) => m.period === period).sort((a, b) => a.hour - b.hour)
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('period', period)
    .order('hour')
    .order('name')
  if (error) throw error
  return (data ?? []) as Meal[]
}

export async function getMealById(id: string): Promise<Meal | null> {
  if (isLocalMode()) {
    return getLocalMealById(id)
  }
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return (data as Meal | null) ?? null
}
