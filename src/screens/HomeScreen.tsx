import { currentHourIndex } from '../data/meals'
import { HourRail } from '../components/HourRail'
import { BrandHeader } from '../components/Logo'
import { IconFilter, IconPersonPlus } from '../components/Icons'
import { TabBar } from '../components/TabBar'
import { LoadingView } from '../components/LoadingView'
import { ErrorView } from '../components/ErrorView'
import { useApp } from '../store/AppContext'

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
  } = useApp()

  const nowIndex = currentHourIndex()
  const slot = hourSlots[selectedHourIndex]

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
              nowIndex={nowIndex}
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
                <ul className="item-list">
                  {suggestions.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="item-row"
                        onClick={() =>
                          void addToPlan({
                            time_label: slot?.label ?? '',
                            period: slot?.period ?? item.period,
                            meal_name: item.name,
                            meal_id: item.id,
                          })
                        }
                      >
                        <span className="item-name">{item.name}</span>
                        <span className="item-desc">{item.description}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="hint">Tap a suggestion to add it to today&apos;s plan.</p>
            </div>
          </>
        )}
      </div>

      <TabBar />
    </div>
  )
}
