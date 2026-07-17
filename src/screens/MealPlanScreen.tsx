import { IconShare } from '../components/Icons'
import { TabBar } from '../components/TabBar'
import { LoadingView } from '../components/LoadingView'
import { ErrorView } from '../components/ErrorView'
import { useApp } from '../store/AppContext'

export function MealPlanScreen() {
  const {
    mealPlan,
    planLoading,
    planError,
    refreshPlan,
    sharePlanNative,
    removeFromPlan,
  } = useApp()

  return (
    <div className="screen screen--tabs">
      <header className="app-header">
        <h1 className="header-title">Meal Plan</h1>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Share plan"
            onClick={() => void sharePlanNative()}
            disabled={mealPlan.length === 0}
          >
            <IconShare />
          </button>
        </div>
      </header>

      <div className="scroll-body">
        <section>
          <div className="section-eyebrow">Today</div>
          {planLoading ? (
            <LoadingView message="Loading plan…" />
          ) : planError ? (
            <ErrorView message={planError} onRetry={() => void refreshPlan()} />
          ) : mealPlan.length === 0 ? (
            <p className="empty-state">
              No meals planned yet. Browse Home and tap a suggestion to add one.
            </p>
          ) : (
            <ul className="plan-list">
              {mealPlan.map((row) => (
                <li key={row.id} className="plan-row">
                  <span className="plan-time">{row.time_label}</span>
                  <div className="plan-meta">
                    <span className="item-name">{row.meal_name}</span>
                    <span className="plan-period">{row.period}</span>
                  </div>
                  <button
                    type="button"
                    className="remove-btn"
                    aria-label={`Remove ${row.meal_name}`}
                    onClick={() => void removeFromPlan(row.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {mealPlan.length > 0 && (
          <button
            type="button"
            className="btn btn--primary share-btn"
            onClick={() => void sharePlanNative()}
          >
            Share today&apos;s plan
          </button>
        )}
      </div>

      <TabBar />
    </div>
  )
}
