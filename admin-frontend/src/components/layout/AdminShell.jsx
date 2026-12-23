import { useEffect, useState } from 'react'
import {
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  X,
} from 'lucide-react'
import { ThemeToggle } from '../ThemeToggle.jsx'

export function AdminShell({
  title = 'Dashboard',
  breadcrumbs = ['Admin', title],
  navItems = [],
  activeId,
  onNavigate,
  user,
  onLogout,
  children,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  useEffect(() => {
    if (!isMobileOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMobileOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen])

  function handleNavSelect(id) {
    setIsMobileOpen(false)
    onNavigate?.(id)
  }

  return (
    <div className="flex min-h-screen bg-bg text-text-primary overflow-x-hidden transition-colors duration-150">
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/45 md:hidden transition-opacity duration-150"
        />
      )}

      {/* Sidebar (Mobile Drawer + Fixed Collapsible Desktop/Tablet Sidebar) */}
      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-surface border-r border-border transition-all duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'w-64 md:w-[74px]' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-white border border-border p-1 shrink-0 shadow-sm">
              <img
                src="/assets/logo-mark.png"
                alt="Property Sapphire"
                className="w-full h-full object-contain"
              />
            </span>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-heading text-[15px] font-semibold text-text-primary leading-tight truncate">
                  Property Sapphire
                </span>
                <span className="text-[11px] text-text-secondary leading-tight">
                  Admin Panel
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex md:hidden items-center justify-center w-8 h-8 rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = item.id === activeId

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-sm font-body text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring ${
                  isCollapsed ? 'md:justify-center md:px-2' : ''
                } ${
                  isActive
                    ? 'bg-primary-soft text-primary font-semibold'
                    : 'bg-transparent text-text-secondary font-medium hover:bg-surface-secondary hover:text-text-primary'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-primary"
                  />
                )}
                {Icon && (
                  <Icon
                    size={18}
                    className={`shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'text-primary'
                        : 'text-text-secondary group-hover:text-text-primary'
                    }`}
                  />
                )}
                <span
                  className={`truncate ${
                    isCollapsed ? 'md:hidden' : 'block'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-border shrink-0">
          <div
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-sm bg-surface-secondary border border-border ${
              isCollapsed ? 'md:justify-center md:px-0' : ''
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-success shrink-0" />
            <span
              className={`text-xs text-text-secondary truncate ${
                isCollapsed ? 'md:hidden' : 'block'
              }`}
            >
              Internal Admin v1.0
            </span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 bg-surface border-b border-border transition-colors duration-150">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex md:hidden items-center justify-center w-9 h-9 rounded-sm border border-border bg-surface-secondary text-text-primary hover:bg-primary-soft cursor-pointer transition-colors duration-150"
            >
              <Menu size={18} />
            </button>

            {/* Desktop/Tablet Collapse Toggle */}
            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-sm border border-border bg-surface-secondary text-text-secondary hover:text-text-primary hover:bg-primary-soft cursor-pointer transition-colors duration-150"
            >
              {isCollapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </button>

            <div className="min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="hidden sm:flex items-center gap-1 text-xs text-text-secondary"
              >
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1
                  return (
                    <span
                      key={`${crumb}-${index}`}
                      className="inline-flex items-center gap-1"
                    >
                      {index > 0 && <ChevronRight size={12} />}
                      <span
                        className={
                          isLast ? 'text-text-primary font-medium' : ''
                        }
                      >
                        {crumb}
                      </span>
                    </span>
                  )
                })}
              </nav>
              <h1 className="font-heading text-base sm:text-lg font-semibold text-text-primary truncate leading-tight">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />

            {/* Authenticated User Info */}
            <div
              aria-label="Signed-in user"
              className="inline-flex items-center gap-2 h-9 pl-2 pr-2.5 rounded-sm border border-border bg-surface-secondary text-text-primary"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-sm bg-primary-soft text-primary">
                <User size={14} />
              </span>
              <span className="hidden sm:inline text-xs font-medium max-w-[140px] truncate">
                {user?.name || 'Admin'}
              </span>
              <span className="hidden md:inline text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary-soft text-primary font-semibold">
                {user?.role || 'admin'}
              </span>
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-sm border border-border bg-surface-secondary text-text-secondary hover:text-danger hover:border-danger/40 cursor-pointer transition-colors duration-150 text-xs font-medium"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
