import { createBrowserRouter, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/context/ThemeContext'
import AppShell from '@/components/layout/AppShell'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import ProspectsPage from '@/pages/ProspectsPage'
import ProspectDetailPage from '@/pages/ProspectDetailPage'
import RelancesPage from '@/pages/RelancesPage'
import JournalPage from '@/pages/JournalPage'
import SettingsPage from '@/pages/SettingsPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/ResetPasswordPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  const { profile, isLoading: profileLoading } = useTheme()
  if (loading || profileLoading) return (
    <div className="flex h-screen items-center justify-center text-[#6b7280] text-sm">Chargement…</div>
  )
  if (!session) return <Navigate to="/login" replace />
  if (profile?.suspended) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-[#f4f6ff] text-center px-6">
        <p className="text-lg font-semibold text-[#1a1c2e]">Compte suspendu</p>
        <p className="text-sm text-[#6b7280] max-w-sm">Votre accès a été temporairement suspendu. Contactez l'administrateur.</p>
      </div>
    )
  }
  return <>{children}</>
}

export const router = createBrowserRouter([
  // Studio 241 : pas de page vitrine ni d'inscription publique — outil
  // interne. La racine envoie vers l'app (ou la connexion si besoin).
  { path: '/', element: <Navigate to="/app" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <Navigate to="/login" replace /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'prospects', element: <ProspectsPage /> },
      { path: 'prospects/:id', element: <ProspectDetailPage /> },
      { path: 'relances', element: <RelancesPage /> },
      { path: 'journal', element: <JournalPage /> },
      { path: 'analytics', element: <Navigate to="/app" replace /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '/admin/*', element: <Navigate to="/app" replace /> },
  { path: '*', element: <NotFoundPage /> },
])
