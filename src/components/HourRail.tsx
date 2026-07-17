import { useEffect, useState } from 'react'
import type { HourSlot } from '../lib/types'

type Props = {
  slots: HourSlot[]
  selectedIndex: number
  onSelect: (index: number) => void
}

const QUARTER_TICKS = [0, 15, 30, 45] as const

function currentHourIndexFromSlots(slots: HourSlot[], now: Date): number {
  const hour = now.getHours()
  const index = slots.findIndex((s) => s.hour === hour)
  if (index >= 0) return index
  if (slots.length === 0) return 0
  if (hour < slots[0].hour) return 0
  return slots.length - 1
}

function isWithinDaySlots(slots: HourSlot[], now: Date): boolean {
  if (slots.length === 0) return false
  const hour = now.getHours()
  return hour >= slots[0].hour && hour <= slots[slots.length - 1].hour
}

/** 0–1 progress through the current clock hour */
function hourProgress(now: Date): number {
  return (
    (now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000) /
    3600
  )
}

export function HourRail({ slots, selectedIndex, onSelect }: Props) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const withinDay = isWithinDaySlots(slots, now)
  const nowIndex = currentHourIndexFromSlots(slots, now)
  const progress = hourProgress(now)

  return (
    <aside className="hour-rail" aria-label="Hours">
      <div className="hour-rail-spine" aria-hidden="true" />

      {slots.map((slot, i) => {
        const selected = i === selectedIndex
        const isCurrentHour = withinDay && i === nowIndex

        return (
          <div
            key={slot.hour}
            className={`hour-segment${selected ? ' is-selected' : ''}${isCurrentHour ? ' is-now' : ''}`}
          >
            <div className="hour-ticks" aria-hidden="true">
              {QUARTER_TICKS.map((minute) => (
                <span
                  key={minute}
                  className={`hour-tick${minute === 0 ? ' hour-tick--major' : ''}`}
                  style={{ top: `${(minute / 60) * 100}%` }}
                />
              ))}
            </div>

            <button
              type="button"
              className="hour-row"
              onClick={() => onSelect(i)}
            >
              <div className="hour-row-text">
                <div className="hour-row-label">
                  <span className="hour-time">{slot.label}</span>
                  {isCurrentHour && <span className="now-label">NOW</span>}
                </div>
                <span className="hour-period">{slot.period}</span>
              </div>
            </button>

            {isCurrentHour && (
              <div
                className="now-marker"
                style={{ top: `${progress * 100}%` }}
                aria-hidden="true"
              >
                <span className="now-marker-dot" />
                <span className="now-marker-line" />
              </div>
            )}
          </div>
        )
      })}
    </aside>
  )
}
