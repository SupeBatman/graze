import { DietaryChips } from '../components/DietaryChips'
import { TabBar } from '../components/TabBar'
import { Toggle } from '../components/Toggle'
import { DIETARY_OPTIONS } from '../data/meals'
import { useApp } from '../store/AppContext'

export function SettingsScreen() {
  const { dietary, toggleDietary, profile, toggleNotifications, signOut } =
    useApp()

  return (
    <div className="screen screen--tabs">
      <header className="app-header app-header--solo">
        <h1 className="header-title">Settings</h1>
      </header>

      <div className="scroll-body">
        <section>
          <div className="section-eyebrow">Dietary restrictions</div>
          <DietaryChips
            options={DIETARY_OPTIONS}
            selected={dietary}
            onToggle={(name) => void toggleDietary(name)}
            size="sm"
          />
        </section>

        <section className="account-section">
          <div className="section-eyebrow">Account</div>
          <div className="settings-row">
            <span>Notifications</span>
            <Toggle
              on={profile?.notifications_enabled ?? true}
              onToggle={() => void toggleNotifications()}
              label="Notifications"
            />
          </div>
          <button
            type="button"
            className="settings-row settings-row--btn settings-row--danger"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </section>
      </div>

      <TabBar />
    </div>
  )
}
