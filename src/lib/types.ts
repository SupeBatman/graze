export type MealSeed = {
  hour: number
  period: string
  name: string
  description: string
  tags: string[]
}

export type AppUser = {
  id: string
  email?: string
}

export type Profile = {
  id: string
  dietary_restrictions: string[]
  notifications_enabled: boolean
  onboarding_complete: boolean
  created_at: string
}

export type Meal = {
  id: string
  hour: number
  period: string
  name: string
  description: string
  tags: string[]
}

export type HourSlot = {
  hour: number
  period: string
  label: string
}

export type MealPlanItem = {
  id: string
  user_id: string
  plan_date: string
  time_label: string
  period: string
  meal_name: string
  meal_id: string | null
  sort_order: number
}

export type PlanItemInput = {
  time_label: string
  period: string
  meal_name: string
  meal_id?: string | null
}

export type LegacyPersisted = {
  dietary?: string[]
  mealPlan?: { time: string; period: string; name: string }[]
  notificationsEnabled?: boolean
  onboardingComplete?: boolean
}

export type SuggestionOverride = {
  id: string
  user_id: string
  hour: number
  slot_index: number
  meal_id: string | null
  custom_name: string | null
  custom_description: string | null
  updated_at?: string
}

export type SuggestionSlotInput = {
  slot_index: number
  meal_id?: string | null
  custom_name?: string
  custom_description?: string
}

export type SuggestionDismissal = {
  id: string
  user_id: string
  hour: number
  meal_id: string
  created_at?: string
}

export type SuggestionGeneration = {
  id: string
  user_id: string
  hour: number
  name: string
  description: string
  created_at?: string
}
