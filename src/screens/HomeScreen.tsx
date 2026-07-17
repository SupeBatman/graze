import { useState } from 'react'
import { HourRail } from '../components/HourRail'
import { BrandHeader } from '../components/Logo'
import { IconClose, IconFilter, IconPersonPlus, IconRefresh } from '../components/Icons'
import { TabBar } from '../components/TabBar'
import { LoadingView } from '../components/LoadingView'
import { ErrorView } from '../components/ErrorView'
import { ChangeSuggestionSheet } from '../components/ChangeSuggestionSheet'
import type { Meal } from '../lib/types'
import { useApp } from '../store/AppContext'

function SuggestionRow({
  item,
  onAdd,
  onChange,
  onRegenerate,
  onDismiss,
  showChange,
  regenerating,
}: {
  item: Meal
  onAdd: () => void
  onChange?: () => void
  onRegenerate: () => void
  onDismiss: () => void
  showChange?: boolean
  regenerating?: boolean
}) {
  return (
    <div className="item-row item-row--split">
      <button type="button" className="item-row-main" onClick={onAdd}>
        <span className="item-name">{item.name}</span>
        <span className="item-desc">{item.description}</span>
      </button>
      <div className="item-actions">
        {showChange && onChange && (
          <button type="button" className="action-btn" onClick={onChange}>
            Change
          </button>
        )}
        <button
          type="button"
          className="action-btn action-btn--icon"
          aria-label={`Regenerate ${item.name}`}
          disabled={regenerating}
          onClick={onRegenerate}
        >
          <IconRefresh />
        </button>
        <button
          type="button"
          className="action-btn action-btn--icon"
          aria-label={`Dismiss ${item.name}`}
          onClick={onDismiss}
        >
          <IconClose />
        </button>
      </div>
    </div>
  )
}

export function HomeScreen() {
  const {
    selectedHourIndex,
    setSelectedHourIndex,
    setTab,
    addToPlan,
    hourSlots,
    suggestions,
    suggestionsLoading,
    suggestionsError,
    refreshSuggestions,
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
  } = useApp()

  const [editingSlot, setEditingSlot] = useState<number | null>(null)
  const [editingMoreMeal, setEditingMoreMeal] = useState<Meal | null>(null)
  const [alternatives, setAlternatives] = useState<Meal[]>([])
  const [alternativesLoading, setAlternativesLoading] = useState(false)
  const [moreLoading, setMoreLoading] = useState(false)

  const slot = hourSlots[selectedHourIndex]

  const openChangeSheet = (index: number) => {
    setEditingMoreMeal(null)
    setEditingSlot(index)
    setAlternativesLoading(true)
    const currentId = suggestions[index]?.id
    const exclude = currentId ? [currentId] : []
    void loadAlternatives(exclude)
      .then(setAlternatives)
      .finally(() => setAlternativesLoading(false))
  }

  const openMoreChangeSheet = (item: Meal) => {
    setEditingSlot(null)
    setEditingMoreMeal(item)
    setAlternativesLoading(true)
    void loadAlternatives([item.id])
      .then(setAlternatives)
      .finally(() => setAlternativesLoading(false))
  }

  const closeSheet = () => {
    setEditingSlot(null)
    setEditingMoreMeal(null)
  }

  const sheetOpen = editingSlot !== null || editingMoreMeal !== null
  const sheetCurrent =
    editingSlot !== null
      ? suggestions[editingSlot] ?? null
      : editingMoreMeal

  const addItem = (item: Meal) => {
    void addToPlan({
      time_label: slot?.label ?? '',
      period: slot?.period ?? item.period,
      meal_name: item.name,
      meal_id:
        item.id.startsWith('placeholder') || item.tags.length === 0
          ? undefined
          : item.id,
    })
  }

  return (
    <div className="screen screen--tabs">
      <header className="app-header">
        <BrandHeader />
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Dietary filters"
            onClick={() => setTab('settings')}
          >
            <IconFilter />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="View meal plan"
            onClick={() => setTab('plan')}
          >
            <IconPersonPlus />
          </button>
        </div>
      </header>

      <div className="home-body">
        {hourSlots.length === 0 ? (
          <LoadingView message="Loading hours…" />
        ) : (
          <>
            <HourRail
              slots={hourSlots}
              selectedIndex={selectedHourIndex}
              onSelect={setSelectedHourIndex}
            />
            <div className="content-pane">
              {slot && (
                <>
                  <div className="eyebrow">{slot.period}</div>
                  <h2 className="hour-heading">{slot.label}</h2>
                </>
              )}
              {suggestionsLoading ? (
                <LoadingView message="Loading suggestions…" />
              ) : suggestionsError ? (
                <ErrorView
                  message={suggestionsError}
                  onRetry={() => void refreshSuggestions()}
                />
              ) : (
                <>
                  <ul className="item-list">
                    {suggestions.map((item, index) => (
                      <li key={`${item.id}-${index}`}>
                        <SuggestionRow
                          item={item}
                          onAdd={() => addItem(item)}
                          onChange={() => openChangeSheet(index)}
                          onRegenerate={() =>
                            void regenerateSuggestion(item.id, 'primary', index)
                          }
                          onDismiss={() =>
                            void dismissSuggestion(item.id, 'primary', index)
                          }
                          showChange
                          regenerating={regeneratingMealId === item.id}
                        />
                      </li>
                    ))}
                  </ul>

                  {moreSuggestionsCount > 0 && !showMoreSuggestions && (
                    <button
                      type="button"
                      className="btn btn--secondary show-more-btn"
                      disabled={moreLoading}
                      onClick={() => {
                        setMoreLoading(true)
                        void loadMoreSuggestions().finally(() =>
                          setMoreLoading(false),
                        )
                      }}
                    >
                      {moreLoading
                        ? 'Loading…'
                        : `Show ${moreSuggestionsCount} more suggestion${moreSuggestionsCount === 1 ? '' : 's'}`}
                    </button>
                  )}

                  {showMoreSuggestions && moreSuggestions.length > 0 && (
                    <>
                      <div className="section-eyebrow section-eyebrow--spaced">
                        More options
                      </div>
                      <ul className="item-list">
                        {moreSuggestions.map((item) => (
                          <li key={item.id}>
                            <SuggestionRow
                              item={item}
                              onAdd={() => addItem(item)}
                              onChange={() => openMoreChangeSheet(item)}
                              onRegenerate={() =>
                                void regenerateSuggestion(item.id, 'more')
                              }
                              onDismiss={() =>
                                void dismissSuggestion(item.id, 'more')
                              }
                              showChange
                              regenerating={regeneratingMealId === item.id}
                            />
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="text-link show-more-btn"
                        onClick={collapseMoreSuggestions}
                      >
                        Show less
                      </button>
                    </>
                  )}
                </>
              )}
              <p className="hint">
                Tap a suggestion to add it to today&apos;s plan. Change picks
                from alternates; refresh generates a new AI idea.
              </p>
            </div>
          </>
        )}
      </div>

      <ChangeSuggestionSheet
        open={sheetOpen}
        hourLabel={slot?.label ?? ''}
        period={slot?.period ?? ''}
        current={sheetCurrent ?? null}
        alternatives={alternatives}
        loading={alternativesLoading}
        hasOverrides={hourHasOverrides}
        onClose={closeSheet}
        onPickMeal={(meal) => {
          if (editingSlot !== null) {
            void changeSuggestion(editingSlot, { meal_id: meal.id }).then(closeSheet)
            return
          }
          if (editingMoreMeal) {
            void changeMoreSuggestion(editingMoreMeal.id, {
              meal_id: meal.id,
              name: meal.name,
              description: meal.description,
            }).then(closeSheet)
          }
        }}
        onPickCustom={(name, description) => {
          if (editingSlot !== null) {
            void changeSuggestion(editingSlot, {
              custom_name: name,
              custom_description: description,
            }).then(closeSheet)
            return
          }
          if (editingMoreMeal) {
            void changeMoreSuggestion(editingMoreMeal.id, {
              custom_name: name,
              custom_description: description,
            }).then(closeSheet)
          }
        }}
        onResetHour={() => {
          void resetHourSuggestions().then(closeSheet)
        }}
      />

      <TabBar />
    </div>
  )
}
