import { useEffect } from 'react'
import { useAuth } from '../../auth/authContext.js'

export function ProtectedRoute({
  allowedRoles = ['admin', 'supervisor'],
  onRedirect,
  children,
}) {
  const { user, isAuthenticated, isInitializing } = useAuth()

  useEffect(() => {
    if (isInitializing) return
    if (!isAuthenticated) {
      onRedirect?.('login')
      return
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
      onRedirect?.('dashboard')
    }
  }, [isInitializing, isAuthenticated, user?.role, allowedRoles, onRedirect])

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-6">
        <div className="ps-card flex items-center gap-3 px-6 py-4">
          <span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-sm text-text-secondary font-medium">
            Verifying admin session...
          </span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return null
  }

  return children
}
