import { useApp } from '../store/AppContext'
import { IconHome, IconPlan, IconSettings } from './Icons'
import type { TabId } from '../store/AppContext'

const tabs: { id: TabId; label: string; Icon: typeof IconHome }[] = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'plan', label: 'Plan', Icon: IconPlan },
  { id: 'settings', label: 'Settings', Icon: IconSettings },
]

export function TabBar() {
  const { tab, setTab } = useApp()

  return (
    <nav className="tab-bar" aria-label="Main">
      {tabs.map(({ id, label, Icon }) => {
        const active = tab === id
        return (
          <button
            key={id}
            type="button"
            className={`tab-item${active ? ' is-active' : ''}`}
            onClick={() => setTab(id)}
            aria-current={active ? 'page' : undefined}
          >
            <Icon color={active ? '#0d0d0d' : '#b5b5b5'} size={21} />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
