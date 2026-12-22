import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Building2,
  FolderTree,
  HardHat,
  LayoutDashboard,
  MessageSquareText,
  Quote,
  Settings,
  Users,
} from 'lucide-react'
import { useAuth } from './auth/authContext.js'
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx'
import { AdminShell } from './components/layout/AdminShell.jsx'
import { AdminUsersPage } from './pages/AdminUsersPage.jsx'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.jsx'
import { LoginPage } from './pages/auth/LoginPage.jsx'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage.jsx'
import { VerifyOtpPage } from './pages/auth/VerifyOtpPage.jsx'
import { BuildersPage } from './pages/BuildersPage.jsx'
import { CategoriesPage } from './pages/CategoriesPage.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { EnquiriesPage } from './pages/EnquiriesPage.jsx'
import { PropertiesPage } from './pages/PropertiesPage.jsx'
import { TestimonialsPage } from './pages/TestimonialsPage.jsx'

const ALL_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'supervisor'] },
  { id: 'categories', label: 'Categories', icon: FolderTree, roles: ['admin', 'supervisor'] },
  { id: 'builders', label: 'Builders', icon: HardHat, roles: ['admin', 'supervisor'] },
  { id: 'properties', label: 'Properties', icon: Building2, roles: ['admin', 'supervisor'] },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquareText, roles: ['admin'] },
  { id: 'testimonials', label: 'Testimonials', icon: Quote, roles: ['admin', 'supervisor'] },
  { id: 'users', label: 'Admin Users', icon: Users, roles: ['admin'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'supervisor'] },
]

const AUTH_ROUTES = new Set(['login', 'forgot-password', 'verify-otp', 'reset-password'])
const ADMIN_ROUTES = new Set(ALL_NAV_ITEMS.map((item) => item.id))

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  if (AUTH_ROUTES.has(raw) || ADMIN_ROUTES.has(raw)) {
    return raw
  }
  return 'dashboard'
}

function SectionPlaceholder({ title, description, onBack }) {
  return (
    <section className="ps-card max-w-xl space-y-3">
      <h2 className="text-lg font-semibold font-heading text-text-primary">
        {title}
      </h2>
      <p className="text-sm text-text-secondary">{description}</p>
      <div>
        <button
          type="button"
          onClick={onBack}
          className="ps-btn ps-btn-secondary"
        >
          Back to Dashboard
        </button>
      </div>
    </section>
  )
}

function App() {
  const { user, isAuthenticated, isInitializing, logout } = useAuth()
  const [activeRoute, setActiveRoute] = useState(getRouteFromHash)
  const [resetEmail, setResetEmail] = useState('')
  const [verifiedOtp, setVerifiedOtp] = useState('')

  useEffect(() => {
    function handleHashChange() {
      setActiveRoute(getRouteFromHash())
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigate = useCallback((routeId) => {
    const target =
      AUTH_ROUTES.has(routeId) || ADMIN_ROUTES.has(routeId) ? routeId : 'dashboard'
    window.location.hash = `#/${target}`
    setActiveRoute(target)
  }, [])

  // Redirect authenticated users away from auth screens to dashboard
  useEffect(() => {
    if (!isInitializing && isAuthenticated && AUTH_ROUTES.has(activeRoute)) {
      navigate('dashboard')
    }
  }, [isInitializing, isAuthenticated, activeRoute, navigate])

  const visibleNavItems = useMemo(() => {
    if (!user?.role) return []
    return ALL_NAV_ITEMS.filter((item) => item.roles.includes(user.role))
  }, [user?.role])

  const handleLogout = useCallback(async () => {
    await logout()
    navigate('login')
  }, [logout, navigate])

  if (AUTH_ROUTES.has(activeRoute) && !isAuthenticated) {
    if (activeRoute === 'forgot-password') {
      return (
        <ForgotPasswordPage
          initialEmail={resetEmail}
          onOtpSent={(email) => {
            setResetEmail(email)
            setVerifiedOtp('')
            navigate('verify-otp')
          }}
          onNavigate={navigate}
        />
      )
    }

    if (activeRoute === 'verify-otp') {
      return (
        <VerifyOtpPage
          email={resetEmail}
          onOtpVerified={(otp) => {
            setVerifiedOtp(otp)
            navigate('reset-password')
          }}
          onNavigate={navigate}
        />
      )
    }

    if (activeRoute === 'reset-password') {
      return (
        <ResetPasswordPage
          email={resetEmail}
          otp={verifiedOtp}
          onResetSuccess={() => {
            setResetEmail('')
            setVerifiedOtp('')
            navigate('login')
          }}
          onNavigate={navigate}
        />
      )
    }

    return <LoginPage onNavigate={navigate} />
  }

  const currentItem =
    visibleNavItems.find((item) => item.id === activeRoute) ||
    ALL_NAV_ITEMS.find((item) => item.id === activeRoute) ||
    ALL_NAV_ITEMS[0]

  return (
    <ProtectedRoute
      allowedRoles={currentItem.roles}
      onRedirect={navigate}
    >
      <AdminShell
        title={currentItem.label}
        breadcrumbs={['Admin', currentItem.label]}
        navItems={visibleNavItems}
        activeId={activeRoute}
        onNavigate={navigate}
        user={user}
        onLogout={handleLogout}
      >
        {activeRoute === 'dashboard' && <DashboardPage onNavigate={navigate} />}

        {activeRoute === 'categories' && <CategoriesPage />}

        {activeRoute === 'builders' && <BuildersPage />}

        {activeRoute === 'properties' && <PropertiesPage />}

        {activeRoute === 'enquiries' && (
          <ProtectedRoute allowedRoles={['admin']} onRedirect={navigate}>
            <EnquiriesPage />
          </ProtectedRoute>
        )}

        {activeRoute === 'testimonials' && <TestimonialsPage />}

        {activeRoute === 'users' && (
          <ProtectedRoute allowedRoles={['admin']} onRedirect={navigate}>
            <AdminUsersPage />
          </ProtectedRoute>
        )}

        {activeRoute === 'settings' && (
          <SectionPlaceholder
            title="Admin Settings"
            description="System settings placeholder. Additional configuration options will be added later."
            onBack={() => navigate('dashboard')}
          />
        )}
      </AdminShell>
    </ProtectedRoute>
  )
}

export default App
