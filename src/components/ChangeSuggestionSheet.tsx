import { useEffect, useState } from 'react'
import type { Meal } from '../lib/types'

type Props = {
  open: boolean
  hourLabel: string
  period: string
  current: Meal | null
  alternatives: Meal[]
  loading: boolean
  hasOverrides: boolean
  onClose: () => void
  onPickMeal: (meal: Meal) => void
  onPickCustom: (name: string, description: string) => void
  onResetHour: () => void
}

export function ChangeSuggestionSheet({
  open,
  hourLabel,
  period,
  current,
  alternatives,
  loading,
  hasOverrides,
  onClose,
  onPickMeal,
  onPickCustom,
  onResetHour,
}: Props) {
  const [customMode, setCustomMode] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedMealId, setSelectedMealId] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setCustomMode(false)
      setName(current?.name ?? '')
      setDescription(current?.description ?? '')
      setSelectedMealId(null)
    }
  }, [open, current])

  if (!open) return null

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div
        className="sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="sheet-title"
      >
        <div className="sheet-handle" aria-hidden="true" />

        <div className="sheet-header">
          <div>
            <div className="section-eyebrow">{period}</div>
            <h2 id="sheet-title" className="sheet-title">
              Replace {current?.name ?? 'suggestion'}
            </h2>
            <p className="body-muted">{hourLabel}</p>
          </div>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {!customMode ? (
          <>
            {loading ? (
              <p className="body-muted sheet-body">Loading options…</p>
            ) : alternatives.length === 0 ? (
              <p className="body-muted sheet-body">
                No other meals match your filters for this hour.
              </p>
            ) : (
              <ul className="sheet-list">
                {alternatives.map((meal) => (
                  <li key={meal.id}>
                    <button
                      type="button"
                      className={`sheet-option${selectedMealId === meal.id ? ' is-selected' : ''}`}
                      onClick={() => {
                        setSelectedMealId(meal.id)
                        onPickMeal(meal)
                      }}
                    >
                      <span className="item-name">{meal.name}</span>
                      <span className="item-desc">{meal.description}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="sheet-footer">
              <button
                type="button"
                className="sheet-custom-btn"
                onClick={() => setCustomMode(true)}
              >
                Write your own
              </button>
              {hasOverrides && (
                <button
                  type="button"
                  className="sheet-reset"
                  onClick={onResetHour}
                >
                  Reset all suggestions for this hour
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="sheet-body">
            <input
              className="input"
              placeholder="Meal name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="input"
              placeholder="Short description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button
              type="button"
              className="btn btn--primary"
              disabled={!name.trim()}
              onClick={() => onPickCustom(name.trim(), description.trim())}
            >
              Save custom meal
            </button>
            <button
              type="button"
              className="text-link"
              onClick={() => setCustomMode(false)}
            >
              Back to suggestions
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
