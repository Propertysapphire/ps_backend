import { useCallback, useEffect, useState } from 'react'
import {
  Building2,
  Calendar,
  CheckCircle2,
  FolderTree,
  MessageSquareText,
  Plus,
} from 'lucide-react'
import {
  fetchCategories,
  fetchEnquiries,
  fetchProjects,
} from '../../services/api.js'
import { formatCurrentDate } from '../utils/formatters.js'
import { useAuth } from '../auth/authContext.js'
import { RecentEnquiriesTable } from '../components/dashboard/RecentEnquiriesTable.jsx'
import { RecentPropertiesTable } from '../components/dashboard/RecentPropertiesTable.jsx'
import { StatCard } from '../components/dashboard/StatCard.jsx'

function createInitialSlice() {
  return {
    loading: true,
    error: null,
    total: null,
    items: [],
  }
}

export function DashboardPage({ onNavigate }) {
  const { isAdmin } = useAuth()
  const [projectsState, setProjectsState] = useState(createInitialSlice)
  const [activeProjectsState, setActiveProjectsState] =
    useState(createInitialSlice)
  const [categoriesState, setCategoriesState] = useState(createInitialSlice)
  const [enquiriesState, setEnquiriesState] = useState(createInitialSlice)

  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function fetchDashboardData() {
      const [projectsRes, activeRes, categoriesRes, enquiriesRes] =
        await Promise.allSettled([
          fetchProjects({ skip: 0, limit: 5, sortBy: 'newest' }, { signal }),
          fetchProjects(
            { skip: 0, limit: 1, status: 'Available' },
            { signal },
          ),
          fetchCategories({ skip: 0, limit: 1 }, { signal }),
          isAdmin
            ? fetchEnquiries({ skip: 0, limit: 5 }, { signal })
            : Promise.resolve(null),
        ])

      if (signal.aborted) return

      if (projectsRes.status === 'fulfilled') {
        setProjectsState({
          loading: false,
          error: null,
          total: projectsRes.value.total,
          items: projectsRes.value.items || [],
        })
      } else {
        setProjectsState({
          loading: false,
          error: projectsRes.reason?.message || 'Failed to load properties',
          total: null,
          items: [],
        })
      }

      if (activeRes.status === 'fulfilled') {
        setActiveProjectsState({
          loading: false,
          error: null,
          total: activeRes.value.total,
          items: [],
        })
      } else {
        setActiveProjectsState({
          loading: false,
          error:
            activeRes.reason?.message || 'Failed to load active properties',
          total: null,
          items: [],
        })
      }

      if (categoriesRes.status === 'fulfilled') {
        setCategoriesState({
          loading: false,
          error: null,
          total: categoriesRes.value.total,
          items: [],
        })
      } else {
        setCategoriesState({
          loading: false,
          error: categoriesRes.reason?.message || 'Failed to load categories',
          total: null,
          items: [],
        })
      }

      if (isAdmin) {
        if (enquiriesRes.status === 'fulfilled' && enquiriesRes.value) {
          setEnquiriesState({
            loading: false,
            error: null,
            total: enquiriesRes.value.total,
            items: enquiriesRes.value.items || [],
          })
        } else {
          setEnquiriesState({
            loading: false,
            error: enquiriesRes.reason?.message || 'Failed to load enquiries',
            total: null,
            items: [],
          })
        }
      } else {
        setEnquiriesState({ loading: false, error: null, total: null, items: [] })
      }
    }

    fetchDashboardData()
    return () => controller.abort()
  }, [refreshTick, isAdmin])

  const retryAll = useCallback(() => {
    setProjectsState((prev) => ({ ...prev, loading: true, error: null }))
    setActiveProjectsState((prev) => ({ ...prev, loading: true, error: null }))
    setCategoriesState((prev) => ({ ...prev, loading: true, error: null }))
    setEnquiriesState((prev) => ({ ...prev, loading: true, error: null }))
    setRefreshTick((tick) => tick + 1)
  }, [])

  return (
    <div className="space-y-6">
      {/* Welcome Section + Quick Actions */}
      <section className="ps-card flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs text-text-secondary font-mono">
            <Calendar size={14} className="text-primary" />
            <span>{formatCurrentDate()}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold font-heading text-text-primary">
            Welcome to Property Sapphire Admin
          </h2>
          <p className="text-sm text-text-secondary">
            Manage your properties, categories and enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate?.('properties')}
            className="ps-btn ps-btn-primary"
          >
            <Plus size={16} />
            Add Property
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('categories')}
            className="ps-btn ps-btn-secondary"
          >
            <FolderTree size={15} />
            Manage Categories
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate?.('enquiries')}
              className="ps-btn ps-btn-secondary"
            >
              <MessageSquareText size={15} />
              View Enquiries
            </button>
          )}
        </div>
      </section>

      {/* Statistics Cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        <StatCard
          label="Total Properties"
          value={projectsState.total}
          icon={Building2}
          loading={projectsState.loading}
          error={projectsState.error}
          onRetry={retryAll}
          helperText="All listed projects"
        />
        <StatCard
          label="Active Properties"
          value={activeProjectsState.total}
          icon={CheckCircle2}
          loading={activeProjectsState.loading}
          error={activeProjectsState.error}
          onRetry={retryAll}
          helperText="Currently available"
        />
        <StatCard
          label="Total Categories"
          value={categoriesState.total}
          icon={FolderTree}
          loading={categoriesState.loading}
          error={categoriesState.error}
          onRetry={retryAll}
          helperText="Property classifications"
        />
        {isAdmin && (
          <StatCard
            label="Total Enquiries"
            value={enquiriesState.total}
            icon={MessageSquareText}
            loading={enquiriesState.loading}
            error={enquiriesState.error}
            onRetry={retryAll}
            helperText="Customer submissions"
          />
        )}
      </section>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 gap-6">
        <RecentPropertiesTable
          items={projectsState.items}
          loading={projectsState.loading}
          error={projectsState.error}
          onRetry={retryAll}
          onViewAll={() => onNavigate?.('properties')}
        />

        {isAdmin && (
          <RecentEnquiriesTable
            items={enquiriesState.items}
            loading={enquiriesState.loading}
            error={enquiriesState.error}
            onRetry={retryAll}
            onViewAll={() => onNavigate?.('enquiries')}
          />
        )}
      </div>
    </div>
  )
}
