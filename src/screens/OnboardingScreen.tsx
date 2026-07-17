import { useState } from 'react'
import { DietaryChips } from '../components/DietaryChips'
import { DIETARY_OPTIONS } from '../data/meals'
import { useApp } from '../store/AppContext'

export function OnboardingScreen() {
  const { dietary, toggleDietary, completeOnboarding, authError } = useApp()
  const [busy, setBusy] = useState(false)

  return (
    <div className="screen screen--onboarding">
      <div className="onboarding-body">
        <h1 className="heading">What do you eat?</h1>
        <p className="body-muted">
          Pick any dietary restrictions so we can show meals that work for you.
        </p>
        <DietaryChips
          options={DIETARY_OPTIONS}
          selected={dietary}
          onToggle={toggleDietary}
        />
        {authError && <p className="form-error">{authError}</p>}
      </div>
      <div className="onboarding-cta">
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={() => {
            setBusy(true)
            void completeOnboarding().finally(() => setBusy(false))
          }}
        >
          Continue
        </button>
      </div>
    </div>
  )
}
