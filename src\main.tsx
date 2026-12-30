import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './style.css'
import { PlatformProvider, usePlatform } from './platform'
import { AppLayout } from './components/Layout'
import { LandingPage } from './pages/Landing'
import { AuthPage } from './pages/Auth'
import { OnboardingPage } from './pages/Onboarding'
import { RecoveryPage } from './pages/Recovery'
const DashboardPage=React.lazy(()=>import('./pages/Dashboard').then(m=>({default:m.DashboardPage})))
import { GoalsPage } from './pages/Goals'
import { MonthlyPage } from './pages/Monthly'
import { PlannerPage } from './pages/Planner'
import { HabitsPage } from './pages/Habits'
import { JournalPage } from './pages/Journal'
import { MoodPage } from './pages/Mood'
import { SettingsPage } from './pages/Settings'
import { Day2PreviewPage } from './pages/Day2Preview'
import { Spinner } from './components/ui/primitives'

function ProtectedRoute({ children, requireProfile = true }: { children: React.ReactNode; requireProfile?: boolean }) {
  const { ready, user, profile,loadingData,loadFailed,refresh,t,signOut } = usePlatform()
  if (!ready||loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Spinner />
      </div>
    )
  }
  if (!user) return <Navigate to="/auth" replace />
  if (loadFailed) return <main className="surface max-w-md mx-auto my-20 p-6 space-y-4">
    <p>{t('Unable to load your planner. Check the connection and database setup.','திட்டத்தைத் திறக்க முடியவில்லை. இணையம் மற்றும் தரவுத்தளத்தைச் சரிபார்க்கவும்.')}</p>
    <button className="primary rounded-xl" onClick={refresh}>{t('Try again','மீண்டும் முயல்')}</button>
    <button className="ghost" onClick={signOut}>{t('Sign out','வெளியேறு')}</button>
  </main>
  if (requireProfile && !profile) return <Navigate to="/onboarding" replace />
  return <React.Fragment key={user.id}>{children}</React.Fragment>
}

function AppRoutes() {
  const { today } = usePlatform()
  const currentMonth = Number(today.slice(5, 7))
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/reset" element={<RecoveryPage/>}/>
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute requireProfile={false}>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/months" element={<Navigate to={`/months/${currentMonth}`} replace />} />
        <Route path="/months/:month" element={<MonthlyPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/habits" element={<HabitsPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/mood" element={<MoodPage />} />
        <Route path="/day2" element={<Day2PreviewPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <PlatformProvider>
        <React.Suspense fallback={<Spinner/>}><AppRoutes /></React.Suspense>
      </PlatformProvider>
    </BrowserRouter>
  </React.StrictMode>
)
