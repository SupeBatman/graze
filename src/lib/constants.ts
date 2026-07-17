export const DIETARY_OPTIONS = [
  'Vegetarian',
  'Vegan',
  'Gluten-free',
  'Dairy-free',
  'Nut-free',
  'Keto',
  'Low-carb',
] as const

export type DietaryOption = (typeof DIETARY_OPTIONS)[number]

/** Hours 6 AM through 11 PM (18 slots) */
export const DAY_HOURS = Array.from({ length: 18 }, (_, i) => i + 6)

export function hourToIndex(hour: number): number {
  if (hour >= 6) return Math.min(hour - 6, DAY_HOURS.length - 1)
  return DAY_HOURS.length - 1
}

export function indexToHour(index: number): number {
  return DAY_HOURS[Math.max(0, Math.min(index, DAY_HOURS.length - 1))]
}

export function currentHourIndex(now = new Date()): number {
  return hourToIndex(now.getHours())
}

export function formatHourLabel(hour: number): string {
  if (hour === 0) return '12 AM'
  if (hour < 12) return `${hour} AM`
  if (hour === 12) return '12 PM'
  return `${hour - 12} PM`
}

export function todayDateString(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export const LEGACY_STORAGE_KEY = 'graze-mvp-v1'

/** Top suggestions shown before "Show more" */
export const PRIMARY_SUGGESTION_COUNT = 3

