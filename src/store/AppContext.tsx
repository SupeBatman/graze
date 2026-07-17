import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppUser } from '../lib/types'
import { currentHourIndex, indexToHour } from '../lib/constants'
import { isBackendConfigured } from '../lib/dataMode'
import type { HourSlot, Meal, MealPlanItem, Profile } from '../lib/types'
import {
  onAuthStateChange,
  getSession,
  signInWithApple,
  signInWithEmailOtp,
  signOut as authSignOut,
  verifyEmailOtp,
} from '../services/auth'
import { fetchHourSlots, fetchSuggestions } from '../services/meals'
import {
  countMoreSuggestions,
  collectVisibleMealNames,
  clearSuggestionSlot,
  fetchAlternativesForHour,
  fetchMoreSuggestionsForUser,
  hasOverridesForHour,
  resetSuggestionsForHour,
  setSuggestionOverride,
} from '../services/suggestionOverrides'
import {
  addMoreGeneration,
  dismissMeal,
  isGeneratedMealId,
  removeMoreGeneration,
  updateMoreGeneration,
} from '../services/suggestionActions'
import { generateSuggestion } from '../services/suggestionAi'
import {
  fetchTodayPlan,
  planToShareText,
  removePlanItem,
  upsertPlanItem,
} from '../services/mealPlan'
import {
  completeOnboarding as completeOnboardingApi,
  ensureProfile,
  migrateLegacyData,
  updateDietaryRestrictions,
  updateNotificationsEnabled,
} from '../services/profile'

export type TabId = 'home' | 'plan' | 'settings'
export type Screen = 'sign-in' | 'onboarding' | 'app'

type AppState = {
  screen: Screen
  tab: TabId
  user: AppUser | null
  profile: Profile | null
  authLoading: boolean
  profileLoading: boolean
  configError: string | null
  authError: string | null
  dietary: string[]
  selectedHourIndex: number
  hourSlots: HourSlot[]
  suggestions: Meal[]
  suggestionsLoading: boolean
  suggestionsError: string | null
  mealPlan: MealPlanItem[]
  planLoading: boolean
  planError: string | null
  emailSent: boolean
  setTab: (tab: TabId) => void
  setSelectedHourIndex: (index: number) => void
  signInWithApple: () => Promise<void>
  sendEmailOtp: (email: string) => Promise<void>
  verifyEmailOtp: (email: string, code: string) => Promise<void>
  completeOnboarding: () => Promise<void>
  toggleDietary: (name: string) => Promise<void>
  saveDietary: () => Promise<void>
  toggleNotifications: () => Promise<void>
  signOut: () => Promise<void>
  addToPlan: (item: {
    time_label: string
    period: string
    meal_name: string
    meal_id?: string
  }) => Promise<void>
  removeFromPlan: (itemId: string) => Promise<void>
  sharePlanNative: () => Promise<void>
  refreshSuggestions: () => Promise<void>
  refreshPlan: () => Promise<void>
  changeSuggestion: (
    slotIndex: number,
    update:
      | { meal_id: string }
      | { custom_name: string; custom_description?: string },
  ) => Promise<void>
  resetHourSuggestions: () => Promise<void>
  loadAlternatives: (excludeIds: string[]) => Promise<Meal[]>
  hourHasOverrides: boolean
  moreSuggestionsCount: number
  moreSuggestions: Meal[]
  showMoreSuggestions: boolean
  loadMoreSuggestions: () => Promise<void>
  collapseMoreSuggestions: () => void
  dismissSuggestion: (
    mealId: string,
    source: 'primary' | 'more',
    slotIndex?: number,
  ) => Promise<void>
  regenerateSuggestion: (
    mealId: string,
    source: 'primary' | 'more',
    slotIndex?: number,
  ) => Promise<void>
  changeMoreSuggestion: (
    currentMealId: string,
    update:
      | { meal_id: string; name: string; description: string }
      | { custom_name: string; custom_description?: string },
  ) => Promise<void>
  regeneratingMealId: string | null
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [configError, setConfigError] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState(false)

  const [tab, setTab] = useState<TabId>('home')
  const [selectedHourIndex, setSelectedHourIndex] = useState(currentHourIndex)
  const [dietaryDraft, setDietaryDraft] = useState<string[]>([])

  const [hourSlots, setHourSlots] = useState<HourSlot[]>([])
  const [suggestions, setSuggestions] = useState<Meal[]>([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null)

  const [mealPlan, setMealPlan] = useState<MealPlanItem[]>([])
  const [planLoading, setPlanLoading] = useState(false)
  const [planError, setPlanError] = useState<string | null>(null)
  const [hourHasOverrides, setHourHasOverrides] = useState(false)
  const [moreSuggestionsCount, setMoreSuggestionsCount] = useState(0)
  const [moreSuggestions, setMoreSuggestions] = useState<Meal[]>([])
  const [showMoreSuggestions, setShowMoreSuggestions] = useState(false)
  const [regeneratingMealId, setRegeneratingMealId] = useState<string | null>(null)

  const screen: Screen = useMemo(() => {
    if (!user) return 'sign-in'
    if (!profile?.onboarding_complete) return 'onboarding'
    return 'app'
  }, [user, profile?.onboarding_complete])

  const dietary =
    screen === 'onboarding'
      ? dietaryDraft
      : (profile?.dietary_restrictions ?? dietaryDraft)

  const loadProfile = useCallback(async (userId: string) => {
    setProfileLoading(true)
    try {
      await migrateLegacyData(userId)
      const p = await ensureProfile(userId)
      setProfile(p)
      setDietaryDraft(p.dietary_restrictions)
    } finally {
      setProfileLoading(false)
    }
  }, [])

  const refreshPlan = useCallback(async () => {
    if (!user) return
    setPlanLoading(true)
    setPlanError(null)
    try {
      const items = await fetchTodayPlan(user.id)
      setMealPlan(items)
    } catch (e) {
      setPlanError(e instanceof Error ? e.message : 'Failed to load plan')
    } finally {
      setPlanLoading(false)
    }
  }, [user])

  const refreshPrimarySuggestions = useCallback(async () => {
    if (!user || hourSlots.length === 0) return
    const slot = hourSlots[selectedHourIndex]
    const hour = slot?.hour ?? indexToHour(selectedHourIndex)
    const period = slot?.period ?? ''
    const items = await fetchSuggestions(user.id, hour, period, dietary)
    setSuggestions(items)
    setHourHasOverrides(await hasOverridesForHour(user.id, hour))
    setMoreSuggestionsCount(
      await countMoreSuggestions(user.id, hour, period, dietary),
    )
  }, [user, hourSlots, selectedHourIndex, dietary])

  const refreshMoreList = useCallback(async () => {
    if (!user || hourSlots.length === 0) return
    const slot = hourSlots[selectedHourIndex]
    const hour = slot?.hour ?? indexToHour(selectedHourIndex)
    const period = slot?.period ?? ''
    const items = await fetchMoreSuggestionsForUser(
      user.id,
      hour,
      period,
      dietary,
    )
    setMoreSuggestions(items)
  }, [user, hourSlots, selectedHourIndex, dietary])

  const refreshSuggestions = useCallback(async () => {
    if (!user || hourSlots.length === 0) return
    setSuggestionsLoading(true)
    setSuggestionsError(null)
    setShowMoreSuggestions(false)
    setMoreSuggestions([])
    try {
      await refreshPrimarySuggestions()
    } catch (e) {
      setSuggestionsError(
        e instanceof Error ? e.message : 'Failed to load suggestions',
      )
    } finally {
      setSuggestionsLoading(false)
    }
  }, [user, hourSlots, refreshPrimarySuggestions])

  const changeSuggestion = useCallback(
    async (
      slotIndex: number,
      update:
        | { meal_id: string }
        | { custom_name: string; custom_description?: string },
    ) => {
      if (!user || hourSlots.length === 0) return
      const hour = hourSlots[selectedHourIndex]?.hour ?? indexToHour(selectedHourIndex)
      if ('meal_id' in update) {
        await setSuggestionOverride(user.id, hour, {
          slot_index: slotIndex,
          meal_id: update.meal_id,
        })
      } else {
        await setSuggestionOverride(user.id, hour, {
          slot_index: slotIndex,
          custom_name: update.custom_name,
          custom_description: update.custom_description,
        })
      }
      await refreshSuggestions()
    },
    [user, hourSlots, selectedHourIndex, refreshSuggestions],
  )

  const resetHourSuggestions = useCallback(async () => {
    if (!user || hourSlots.length === 0) return
    const hour = hourSlots[selectedHourIndex]?.hour ?? indexToHour(selectedHourIndex)
    await resetSuggestionsForHour(user.id, hour)
    await refreshSuggestions()
  }, [user, hourSlots, selectedHourIndex, refreshSuggestions])

  const loadMoreSuggestions = useCallback(async () => {
    if (!user || hourSlots.length === 0) return
    const slot = hourSlots[selectedHourIndex]
    const hour = slot?.hour ?? indexToHour(selectedHourIndex)
    const period = slot?.period ?? ''
    const items = await fetchMoreSuggestionsForUser(
      user.id,
      hour,
      period,
      dietary,
    )
    setMoreSuggestions(items)
    setShowMoreSuggestions(true)
  }, [user, hourSlots, selectedHourIndex, dietary])

  const collapseMoreSuggestions = useCallback(() => {
    setShowMoreSuggestions(false)
    setMoreSuggestions([])
  }, [])

  const loadAlternatives = useCallback(
    async (excludeIds: string[]) => {
      if (hourSlots.length === 0) return []
      const hour = hourSlots[selectedHourIndex]?.hour ?? indexToHour(selectedHourIndex)
      return fetchAlternativesForHour(hour, dietary, excludeIds)
    },
    [hourSlots, selectedHourIndex, dietary],
  )

  const dismissSuggestion = useCallback(
    async (
      mealId: string,
      source: 'primary' | 'more',
      slotIndex?: number,
    ) => {
      if (!user || hourSlots.length === 0) return
      const hour = hourSlots[selectedHourIndex]?.hour ?? indexToHour(selectedHourIndex)
      await dismissMeal(user.id, hour, mealId)
      if (source === 'primary' && slotIndex !== undefined) {
        await clearSuggestionSlot(user.id, hour, slotIndex)
      }
      if (await isGeneratedMealId(user.id, hour, mealId)) {
        await removeMoreGeneration(user.id, hour, mealId)
      }
      try {
        await refreshPrimarySuggestions()
        if (source === 'more' && showMoreSuggestions) {
          await refreshMoreList()
        }
      } catch (e) {
        setSuggestionsError(
          e instanceof Error ? e.message : 'Failed to update suggestions',
        )
      }
    },
    [
      user,
      hourSlots,
      selectedHourIndex,
      showMoreSuggestions,
      refreshPrimarySuggestions,
      refreshMoreList,
    ],
  )

  const regenerateSuggestion = useCallback(
    async (
      mealId: string,
      source: 'primary' | 'more',
      slotIndex?: number,
    ) => {
      if (!user || hourSlots.length === 0) return
      const slot = hourSlots[selectedHourIndex]
      const hour = slot?.hour ?? indexToHour(selectedHourIndex)
      const period = slot?.period ?? ''
      setRegeneratingMealId(mealId)
      try {
        const excludeNames = await collectVisibleMealNames(
          user.id,
          hour,
          period,
          dietary,
        )
        const generated = await generateSuggestion({
          hour,
          period,
          restrictions: dietary,
          excludeNames,
        })
        if (source === 'primary' && slotIndex !== undefined) {
          await setSuggestionOverride(user.id, hour, {
            slot_index: slotIndex,
            custom_name: generated.name,
            custom_description: generated.description,
          })
        } else if (source === 'more') {
          if (await isGeneratedMealId(user.id, hour, mealId)) {
            await updateMoreGeneration(
              user.id,
              hour,
              mealId,
              generated.name,
              generated.description,
            )
          } else {
            await dismissMeal(user.id, hour, mealId)
            await addMoreGeneration(
              user.id,
              hour,
              generated.name,
              generated.description,
            )
          }
        }
        await refreshPrimarySuggestions()
        if (source === 'more' && showMoreSuggestions) {
          await refreshMoreList()
        }
      } catch (e) {
        setSuggestionsError(
          e instanceof Error ? e.message : 'Failed to regenerate suggestion',
        )
      } finally {
        setRegeneratingMealId(null)
      }
    },
    [
      user,
      hourSlots,
      selectedHourIndex,
      dietary,
      showMoreSuggestions,
      refreshPrimarySuggestions,
      refreshMoreList,
    ],
  )

  const changeMoreSuggestion = useCallback(
    async (
      currentMealId: string,
      update:
        | { meal_id: string; name: string; description: string }
        | { custom_name: string; custom_description?: string },
    ) => {
      if (!user || hourSlots.length === 0) return
      const hour = hourSlots[selectedHourIndex]?.hour ?? indexToHour(selectedHourIndex)
      const name = 'meal_id' in update ? update.name : update.custom_name
      const description =
        'meal_id' in update
          ? update.description
          : (update.custom_description ?? '')

      if (await isGeneratedMealId(user.id, hour, currentMealId)) {
        await updateMoreGeneration(
          user.id,
          hour,
          currentMealId,
          name,
          description,
        )
      } else {
        await dismissMeal(user.id, hour, currentMealId)
        await addMoreGeneration(user.id, hour, name, description)
      }
      await refreshPrimarySuggestions()
      if (showMoreSuggestions) {
        await refreshMoreList()
      }
    },
    [
      user,
      hourSlots,
      selectedHourIndex,
      showMoreSuggestions,
      refreshPrimarySuggestions,
      refreshMoreList,
    ],
  )

  useEffect(() => {
    if (!isBackendConfigured()) {
      setConfigError(
        'Backend is not configured. Use VITE_DATA_MODE=local or add Supabase keys to .env.',
      )
      setAuthLoading(false)
      return
    }

    let mounted = true

    void (async () => {
      try {
        const session = await getSession()
        if (!mounted) return
        const nextUser = session?.user ?? null
        setUser(nextUser)
        if (nextUser) {
          await loadProfile(nextUser.id)
          const items = await fetchTodayPlan(nextUser.id)
          if (mounted) setMealPlan(items)
        }
      } finally {
        if (mounted) setAuthLoading(false)
      }
    })()

    const unsub = onAuthStateChange((nextUser) => {
      setUser(nextUser)
      setAuthLoading(false)
      if (nextUser) {
        void loadProfile(nextUser.id)
        void fetchTodayPlan(nextUser.id).then((items) => setMealPlan(items))
      } else {
        setProfile(null)
        setMealPlan([])
        setEmailSent(false)
      }
    })

    return () => {
      mounted = false
      unsub()
    }
  }, [loadProfile])

  useEffect(() => {
    if (!user) return
    void (async () => {
      try {
        const slots = await fetchHourSlots()
        setHourSlots(slots)
      } catch (e) {
        setSuggestionsError(
          e instanceof Error ? e.message : 'Failed to load hours',
        )
      }
    })()
  }, [user])

  useEffect(() => {
    if (user && profile?.onboarding_complete) {
      void refreshSuggestions()
    }
  }, [user, profile?.onboarding_complete, refreshSuggestions])

  useEffect(() => {
    if (user && screen === 'app') {
      void refreshPlan()
    }
  }, [user, screen, tab, refreshPlan])

  const handleSignInWithApple = useCallback(async () => {
    setAuthError(null)
    try {
      await signInWithApple()
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Apple sign-in failed')
    }
  }, [])

  const sendEmailOtp = useCallback(async (email: string) => {
    setAuthError(null)
    try {
      await signInWithEmailOtp(email.trim())
      setEmailSent(true)
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Could not send code')
    }
  }, [])

  const handleVerifyEmailOtp = useCallback(async (email: string, code: string) => {
    setAuthError(null)
    try {
      await verifyEmailOtp(email.trim(), code.trim())
      setEmailSent(false)
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Invalid code')
    }
  }, [])

  const completeOnboarding = useCallback(async () => {
    if (!user) return
    setAuthError(null)
    try {
      const p = await completeOnboardingApi(user.id, dietaryDraft)
      setProfile(p)
      setTab('home')
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Could not save preferences')
    }
  }, [user, dietaryDraft])

  const toggleDietary = useCallback(
    async (name: string) => {
      const next = dietaryDraft.includes(name)
        ? dietaryDraft.filter((n) => n !== name)
        : [...dietaryDraft, name]
      setDietaryDraft(next)
      if (user && profile?.onboarding_complete) {
        try {
          const p = await updateDietaryRestrictions(user.id, next)
          setProfile(p)
        } catch (e) {
          setAuthError(
            e instanceof Error ? e.message : 'Could not save dietary prefs',
          )
        }
      }
    },
    [user, profile?.onboarding_complete, dietaryDraft],
  )

  const saveDietary = useCallback(async () => {
    if (!user) return
    try {
      const p = await updateDietaryRestrictions(user.id, dietaryDraft)
      setProfile(p)
      void refreshSuggestions()
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : 'Could not save dietary prefs')
    }
  }, [user, dietaryDraft, refreshSuggestions])

  const toggleNotifications = useCallback(async () => {
    if (!user || !profile) return
    const p = await updateNotificationsEnabled(
      user.id,
      !profile.notifications_enabled,
    )
    setProfile(p)
  }, [user, profile])

  const signOut = useCallback(async () => {
    await authSignOut()
    setProfile(null)
    setMealPlan([])
    setEmailSent(false)
    setDietaryDraft([])
  }, [])

  const addToPlan = useCallback(
    async (item: {
      time_label: string
      period: string
      meal_name: string
      meal_id?: string
    }) => {
      if (!user) return
      const optimistic: MealPlanItem = {
        id: `temp-${item.time_label}`,
        user_id: user.id,
        plan_date: new Date().toISOString().slice(0, 10),
        time_label: item.time_label,
        period: item.period,
        meal_name: item.meal_name,
        meal_id: item.meal_id ?? null,
        sort_order: 0,
      }
      setMealPlan((prev) => {
        const rest = prev.filter((p) => p.time_label !== item.time_label)
        return [...rest, optimistic].sort((a, b) =>
          a.time_label.localeCompare(b.time_label),
        )
      })
      try {
        const saved = await upsertPlanItem(user.id, item)
        setMealPlan((prev) =>
          prev
            .filter((p) => p.time_label !== item.time_label)
            .concat(saved)
            .sort((a, b) => a.sort_order - b.sort_order),
        )
      } catch (e) {
        setPlanError(e instanceof Error ? e.message : 'Could not save to plan')
        void refreshPlan()
      }
    },
    [user, refreshPlan],
  )

  const removeFromPlan = useCallback(
    async (itemId: string) => {
      if (!user) return
      setMealPlan((prev) => prev.filter((p) => p.id !== itemId))
      try {
        await removePlanItem(user.id, itemId)
      } catch {
        void refreshPlan()
      }
    },
    [user, refreshPlan],
  )

  const sharePlanNative = useCallback(async () => {
    const text = planToShareText(mealPlan)
    if (navigator.share) {
      await navigator.share({ title: "Today's Graze Plan", text })
    } else {
      await navigator.clipboard?.writeText(text)
    }
  }, [mealPlan])

  const value = useMemo<AppState>(
    () => ({
      screen,
      tab,
      user,
      profile,
      authLoading,
      profileLoading,
      configError,
      authError,
      dietary,
      selectedHourIndex,
      hourSlots,
      suggestions,
      suggestionsLoading,
      suggestionsError,
      mealPlan,
      planLoading,
      planError,
      emailSent,
      setTab,
      setSelectedHourIndex,
      signInWithApple: handleSignInWithApple,
      sendEmailOtp,
      verifyEmailOtp: handleVerifyEmailOtp,
      completeOnboarding,
      toggleDietary,
      saveDietary,
      toggleNotifications,
      signOut,
      addToPlan,
      removeFromPlan,
      sharePlanNative,
      refreshSuggestions,
      refreshPlan,
      changeSuggestion,
      resetHourSuggestions,
      loadAlternatives,
      hourHasOverrides,
      moreSuggestionsCount,
      moreSuggestions,
      showMoreSuggestions,
      loadMoreSuggestions,
      collapseMoreSuggestions,
      dismissSuggestion,
      regenerateSuggestion,
      changeMoreSuggestion,
      regeneratingMealId,
    }),
    [
      screen,
      tab,
      user,
      profile,
      authLoading,
      profileLoading,
      configError,
      authError,
      dietary,
      selectedHourIndex,
      hourSlots,
      suggestions,
      suggestionsLoading,
      suggestionsError,
      mealPlan,
      planLoading,
      planError,
      emailSent,
      handleSignInWithApple,
      sendEmailOtp,
      handleVerifyEmailOtp,
      completeOnboarding,
      toggleDietary,
      saveDietary,
      toggleNotifications,
      signOut,
      addToPlan,
      removeFromPlan,
      sharePlanNative,
      refreshSuggestions,
      refreshPlan,
      changeSuggestion,
      resetHourSuggestions,
      loadAlternatives,
      hourHasOverrides,
      moreSuggestionsCount,
      moreSuggestions,
      showMoreSuggestions,
      loadMoreSuggestions,
      collapseMoreSuggestions,
      dismissSuggestion,
      regenerateSuggestion,
      changeMoreSuggestion,
      regeneratingMealId,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
