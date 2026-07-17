import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { SEED_MEALS } from '../data/seedMeals'
import type { Meal, MealPlanItem, MealSeed, Profile } from '../lib/types'

const DB_NAME = 'graze-local'
const DB_VERSION = 1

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
      upgrade(db) {
        const meals = db.createObjectStore('meals', { keyPath: 'id' })
        meals.createIndex('hour', 'hour')

        db.createObjectStore('profiles', { keyPath: 'id' })

        const plans = db.createObjectStore('meal_plan_items', { keyPath: 'id' })
        plans.createIndex('by_user_date', ['user_id', 'plan_date'])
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
