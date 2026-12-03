import { useCallback, useEffect, useState } from 'react'
import {
  Building2,
  FolderTree,
  LayoutDashboard,
  MessageSquareText,
  Settings,
} from 'lucide-react'
import { AdminShell } from './components/layout/AdminShell.jsx'
import { CategoriesPage } from './pages/CategoriesPage.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { EnquiriesPage } from './pages/EnquiriesPage.jsx'
import { PropertiesPage } from './pages/PropertiesPage.jsx'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'properties', label: 'Properties', icon: Building2 },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquareText },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const VALID_ROUTES = new Set(NAV_ITEMS.map((item) => item.id))

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  return VALID_ROUTES.has(raw) ? raw : 'dashboard'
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
  const [activeRoute, setActiveRoute] = useState(getRouteFromHash)

  useEffect(() => {
    function handleHashChange() {
      setActiveRoute(getRouteFromHash())
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigate = useCallback((routeId) => {
    const target = VALID_ROUTES.has(routeId) ? routeId : 'dashboard'
    window.location.hash = `#/${target}`
    setActiveRoute(target)
  }, [])

  const currentItem =
    NAV_ITEMS.find((item) => item.id === activeRoute) || NAV_ITEMS[0]

  return (
    <AdminShell
      title={currentItem.label}
      breadcrumbs={['Admin', currentItem.label]}
      navItems={NAV_ITEMS}
      activeId={activeRoute}
      onNavigate={navigate}
    >
      {activeRoute === 'dashboard' && <DashboardPage onNavigate={navigate} />}

      {activeRoute === 'categories' && <CategoriesPage />}

      {activeRoute === 'properties' && <PropertiesPage />}

      {activeRoute === 'enquiries' && <EnquiriesPage />}

      {activeRoute === 'settings' && (
        <SectionPlaceholder
          title="Admin Settings"
          description="System settings placeholder. Additional configuration options will be added later."
          onBack={() => navigate('dashboard')}
        />
      )}
    </AdminShell>
  )
}

export default App
