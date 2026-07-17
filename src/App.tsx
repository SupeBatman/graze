import { AppProvider, useApp } from './store/AppContext'
import { SignInScreen } from './screens/SignInScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { HomeScreen } from './screens/HomeScreen'
import { MealPlanScreen } from './screens/MealPlanScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { LoadingView } from './components/LoadingView'

function Shell() {
  const { screen, tab, authLoading, profileLoading, configError } = useApp()

  if (configError) {
    return (
      <div className="page">
        <div className="device">
          <SignInScreen />
        </div>
      </div>
    )
  }

  if (authLoading || (screen !== 'sign-in' && profileLoading)) {
    return (
      <div className="page">
        <div className="device">
          <LoadingView message="Loading Graze…" />
        </div>
      </div>
    )
  }

  let content = null
  if (screen === 'sign-in') content = <SignInScreen />
  else if (screen === 'onboarding') content = <OnboardingScreen />
  else if (tab === 'home') content = <HomeScreen />
  else if (tab === 'plan') content = <MealPlanScreen />
  else content = <SettingsScreen />

  return (
    <div className="page">
      <div className="device">{content}</div>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
