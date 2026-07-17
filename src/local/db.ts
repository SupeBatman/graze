import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { SEED_MEALS } from '../data/seedMeals'
import type { Meal, MealPlanItem, MealSeed, Profile, SuggestionDismissal, SuggestionGeneration, SuggestionOverride } from '../lib/types'

const DB_NAME = 'graze-local'
const DB_VERSION = 3

interface GrazeDB extends DBSchema {
  meals: {
    key: string
    value: Meal
    indexes: { hour: number }
  }
  profiles: {
    key: string
    value: Profile
  }
  meal_plan_items: {
    key: string
    value: MealPlanItem
    indexes: { 'by_user_date': [string, string] }
  }
  suggestion_overrides: {
    key: string
    value: SuggestionOverride
    indexes: { 'by_user_hour': [string, number] }
  }
  suggestion_dismissals: {
    key: string
    value: SuggestionDismissal
    indexes: { 'by_user_hour': [string, number]; 'by_user_hour_meal': [string, number, string] }
  }
  suggestion_generations: {
    key: string
    value: SuggestionGeneration
    indexes: { 'by_user_hour': [string, number] }
  }
}

let dbPromise: Promise<IDBPDatabase<GrazeDB>> | null = null

function mealFromSeed(seed: MealSeed): Meal {
  return {
    id: crypto.randomUUID(),
    hour: seed.hour,
    period: seed.period,
    name: seed.name,
    description: seed.description,
    tags: seed.tags,
  }
}

async function seedMealsIfEmpty(db: IDBPDatabase<GrazeDB>) {
  const count = await db.count('meals')
  if (count > 0) return

  const tx = db.transaction('meals', 'readwrite')
  for (const seed of SEED_MEALS) {
    await tx.store.add(mealFromSeed(seed))
  }
  await tx.done
}

export async function getLocalDb(): Promise<IDBPDatabase<GrazeDB>> {
  if (!dbPromise) {
    dbPromise = openDB<GrazeDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, _newVersion, transaction) {
        if (oldVersion < 1) {
          const meals = db.createObjectStore('meals', { keyPath: 'id' })
          meals.createIndex('hour', 'hour')
          db.createObjectStore('profiles', { keyPath: 'id' })
          const plans = db.createObjectStore('meal_plan_items', { keyPath: 'id' })
          plans.createIndex('by_user_date', ['user_id', 'plan_date'])
        }
        if (oldVersion < 2) {
          if (!db.objectStoreNames.contains('suggestion_overrides')) {
            const overrides = db.createObjectStore('suggestion_overrides', {
              keyPath: 'id',
            })
            overrides.createIndex('by_user_hour', ['user_id', 'hour'])
          }
        }
        if (oldVersion < 3) {
          if (!db.objectStoreNames.contains('suggestion_dismissals')) {
            const dismissals = db.createObjectStore('suggestion_dismissals', {
              keyPath: 'id',
            })
            dismissals.createIndex('by_user_hour', ['user_id', 'hour'])
            dismissals.createIndex('by_user_hour_meal', [
              'user_id',
              'hour',
              'meal_id',
            ])
          }
          if (!db.objectStoreNames.contains('suggestion_generations')) {
            const generations = db.createObjectStore('suggestion_generations', {
              keyPath: 'id',
            })
            generations.createIndex('by_user_hour', ['user_id', 'hour'])
          }
        }
        void transaction
      },
    }).then(async (db) => {
      await seedMealsIfEmpty(db)
      return db
    })
  }
  return dbPromise
}

export async function getAllMeals(): Promise<Meal[]> {
  const db = await getLocalDb()
  return db.getAll('meals')
}

export async function getMealsByHour(hour: number): Promise<Meal[]> {
  const db = await getLocalDb()
  return db.getAllFromIndex('meals', 'hour', hour)
}

export function filterMeals(meals: Meal[], restrictions: string[]): Meal[] {
  if (restrictions.length === 0) return meals
  const filtered = meals.filter((m) =>
    restrictions.every((r) => m.tags.includes(r)),
  )
  return filtered.length > 0 ? filtered : meals
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const db = await getLocalDb()
  return (await db.get('profiles', userId)) ?? null
}

export async function putProfile(profile: Profile): Promise<Profile> {
  const db = await getLocalDb()
  await db.put('profiles', profile)
  return profile
}

export async function getPlanItems(
  userId: string,
  planDate: string,
): Promise<MealPlanItem[]> {
  const db = await getLocalDb()
  const items = await db.getAllFromIndex('meal_plan_items', 'by_user_date', [
    userId,
    planDate,
  ])
  return items.sort((a, b) => a.sort_order - b.sort_order)
}

export async function putPlanItem(item: MealPlanItem): Promise<MealPlanItem> {
  const db = await getLocalDb()
  const existing = await db.getAllFromIndex('meal_plan_items', 'by_user_date', [
    item.user_id,
    item.plan_date,
  ])
  const duplicate = existing.find((p) => p.time_label === item.time_label)
  if (duplicate) {
    await db.delete('meal_plan_items', duplicate.id)
  }
  await db.put('meal_plan_items', item)
  return item
}

export async function deletePlanItem(itemId: string): Promise<void> {
  const db = await getLocalDb()
  await db.delete('meal_plan_items', itemId)
}

export async function getMealById(id: string): Promise<Meal | null> {
  const db = await getLocalDb()
  return (await db.get('meals', id)) ?? null
}

export async function getOverridesForHour(
  userId: string,
  hour: number,
): Promise<SuggestionOverride[]> {
  const db = await getLocalDb()
  const rows = await db.getAllFromIndex('suggestion_overrides', 'by_user_hour', [
    userId,
    hour,
  ])
  return rows.sort((a, b) => a.slot_index - b.slot_index)
}

export async function putOverride(row: SuggestionOverride): Promise<void> {
  const db = await getLocalDb()
  const existing = await getOverridesForHour(row.user_id, row.hour)
  const duplicate = existing.find((o) => o.slot_index === row.slot_index)
  if (duplicate) {
    await db.delete('suggestion_overrides', duplicate.id)
  }
  await db.put('suggestion_overrides', row)
}

export async function deleteOverrideForHour(
  userId: string,
  hour: number,
): Promise<void> {
  const db = await getLocalDb()
  const rows = await getOverridesForHour(userId, hour)
  const tx = db.transaction('suggestion_overrides', 'readwrite')
  for (const row of rows) {
    await tx.store.delete(row.id)
  }
  await tx.done
}

export async function deleteOverrideSlot(
  userId: string,
  hour: number,
  slotIndex: number,
): Promise<void> {
  const db = await getLocalDb()
  const rows = await getOverridesForHour(userId, hour)
  const row = rows.find((o) => o.slot_index === slotIndex)
  if (row) await db.delete('suggestion_overrides', row.id)
}

export async function getDismissalsForHour(
  userId: string,
  hour: number,
): Promise<SuggestionDismissal[]> {
  const db = await getLocalDb()
  return db.getAllFromIndex('suggestion_dismissals', 'by_user_hour', [
    userId,
    hour,
  ])
}

export async function addDismissal(row: SuggestionDismissal): Promise<void> {
  const db = await getLocalDb()
  const existing = await db.getAllFromIndex(
    'suggestion_dismissals',
    'by_user_hour_meal',
    [row.user_id, row.hour, row.meal_id],
  )
  if (existing.length > 0) return
  await db.put('suggestion_dismissals', row)
}

export async function getGenerationsForHour(
  userId: string,
  hour: number,
): Promise<SuggestionGeneration[]> {
  const db = await getLocalDb()
  const rows = await db.getAllFromIndex('suggestion_generations', 'by_user_hour', [
    userId,
    hour,
  ])
  return rows.sort(
    (a, b) =>
      new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime(),
  )
}

export async function addGeneration(row: SuggestionGeneration): Promise<void> {
  const db = await getLocalDb()
  await db.put('suggestion_generations', row)
}

export async function deleteGeneration(id: string): Promise<void> {
  const db = await getLocalDb()
  await db.delete('suggestion_generations', id)
}

export async function updateGeneration(row: SuggestionGeneration): Promise<void> {
  const db = await getLocalDb()
  await db.put('suggestion_generations', row)
}

