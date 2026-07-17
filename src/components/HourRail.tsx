import type { HourSlot } from '../lib/types'

type Props = {
  slots: HourSlot[]
  selectedIndex: number
  nowIndex: number
  onSelect: (index: number) => void
}

export function HourRail({ slots, selectedIndex, nowIndex, onSelect }: Props) {
  return (
    <aside className="hour-rail" aria-label="Hours">
      {slots.map((slot, i) => {
        const selected = i === selectedIndex
        const isNow = i === nowIndex
        return (
          <button
            key={slot.hour}
            type="button"
            className={`hour-row${selected ? ' is-selected' : ''}${isNow ? ' is-now' : ''}`}
            onClick={() => onSelect(i)}
          >
            <div className="hour-row-text">
              <div className="hour-row-label">
                <span className="hour-time">{slot.label}</span>
                {isNow && <span className="now-badge">NOW</span>}
              </div>
              <span className="hour-period">{slot.period}</span>
            </div>
          </button>
        )
      })}
    </aside>
  )
}
