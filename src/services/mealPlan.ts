import { todayDateString } from '../lib/constants'
import { isLocalMode } from '../lib/dataMode'
import { getSupabase } from '../lib/supabase'
import type { MealPlanItem, PlanItemInput } from '../lib/types'
import {
  deletePlanItem as deleteLocalPlanItem,
  getPlanItems,
  putPlanItem,
} from '../local/db'

function sortOrder(timeLabel: string): number {
  const m = timeLabel.match(/(\d+)\s*(AM|PM)/i)
  if (!m) return 0
  let h = Number(m[1])
  if (m[2].toUpperCase() === 'PM' && h !== 12) h += 12
  if (m[2].toUpperCase() === 'AM' && h === 12) h = 0
  return h
}

export async function fetchTodayPlan(userId: string): Promise<MealPlanItem[]> {
  const planDate = todayDateString()

  if (isLocalMode()) {
    return getPlanItems(userId, planDate)
  }

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('meal_plan_items')
    .select('*')
    .eq('user_id', userId)
    .eq('plan_date', planDate)
    .order('sort_order')

  if (error) throw error
  return (data ?? []) as MealPlanItem[]
}

export async function upsertPlanItem(
  userId: string,
  item: PlanItemInput,
): Promise<MealPlanItem> {
  const planDate = todayDateString()

  if (isLocalMode()) {
    const row: MealPlanItem = {
      id: crypto.randomUUID(),
      user_id: userId,
      plan_date: planDate,
      time_label: item.time_label,
      period: item.period,
      meal_name: item.meal_name,
      meal_id: item.meal_id ?? null,
      sort_order: sortOrder(item.time_label),
    }
    return putPlanItem(row)
  }

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('meal_plan_items')
    .upsert(
      {
        user_id: userId,
        plan_date: planDate,
        time_label: item.time_label,
        period: item.period,
        meal_name: item.meal_name,
        meal_id: item.meal_id ?? null,
        sort_order: sortOrder(item.time_label),
      },
      { onConflict: 'user_id,plan_date,time_label' },
    )
    .select('*')
    .single()

  if (error) throw error
  return data as MealPlanItem
}

export async function upsertPlanItems(
  userId: string,
  items: PlanItemInput[],
): Promise<void> {
  for (const item of items) {
    await upsertPlanItem(userId, item)
  }
}

export async function removePlanItem(
  userId: string,
  itemId: string,
): Promise<void> {
  if (isLocalMode()) {
    await deleteLocalPlanItem(itemId)
    return
  }

  const supabase = getSupabase()
  const { error } = await supabase
    .from('meal_plan_items')
    .delete()
    .eq('user_id', userId)
    .eq('id', itemId)

  if (error) throw error
}

export function planToShareText(items: MealPlanItem[]): string {
  const lines = items.map(
    (item) => `${item.time_label} — ${item.meal_name} (${item.period})`,
  )
  return `My Graze plan for today\n\n${lines.join('\n')}`
}
