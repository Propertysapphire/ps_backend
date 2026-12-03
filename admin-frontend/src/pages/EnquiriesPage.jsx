import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Inbox,
  MessageSquareText,
  PhoneCall,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import {
  deleteEnquiry,
  fetchEnquiries,
  fetchProjects,
  updateEnquiryStatus,
} from '../../services/api.js'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { StatusBadge } from '../components/dashboard/StatusBadge.jsx'
import { DeleteEnquiryModal } from '../components/enquiries/DeleteEnquiryModal.jsx'
import { EnquiryDetailDrawer } from '../components/enquiries/EnquiryDetailDrawer.jsx'
import { useToast } from '../components/ui/toastContext.js'
import { ENQUIRY_STATUSES } from '../utils/enquiryConstants.js'
import {
  formatDate,
  formatIndianPhone,
  parseEnquiryFields,
} from '../utils/formatters.js'

const PAGE_SIZE = 10

export function EnquiriesPage() {
  const toast = useToast()

  // 5 Summary card counts
  const [summary, setSummary] = useState({
    loading: true,
    error: null,
    total: null,
    newCount: null,
    inProgress: null,
    contacted: null,
    closed: null,
  })

  // Properties list for property filter dropdown
  const [projects, setProjects] = useState([])

  // Filters & pagination
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [projectFilter, setProjectFilter] = useState('')
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)

  const [listState, setListState] = useState({
    loading: true,
    error: null,
    items: [],
    total: 0,
  })

  // Drawer, Delete modal & inline status update state
  const [detailEnquiryId, setDetailEnquiryId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || projectFilter,
  )

  // Fetch properties for filter dropdown
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadProjects() {
      try {
        const data = await fetchProjects(
          { skip: 0, limit: 100, sortBy: 'newest' },
          { signal },
        )
        if (!signal.aborted) {
          setProjects(data.items || [])
        }
      } catch {
        // Non-blocking for enquiries table
      }
    }

    loadProjects()
    return () => controller.abort()
  }, [])

  // Fetch summary counts
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadSummary() {
      const [allRes, newRes, inProgressRes, contactedRes, closedRes] =
        await Promise.allSettled([
          fetchEnquiries({ skip: 0, limit: 1 }, { signal }),
          fetchEnquiries({ skip: 0, limit: 1, status: 'New' }, { signal }),
          fetchEnquiries(
            { skip: 0, limit: 1, status: 'In Progress' },
            { signal },
          ),
          fetchEnquiries(
            { skip: 0, limit: 1, status: 'Contacted' },
            { signal },
          ),
          fetchEnquiries({ skip: 0, limit: 1, status: 'Closed' }, { signal }),
        ])

      if (signal.aborted) return

      const allOk = allRes.status === 'fulfilled'
      if (
        !allOk &&
        newRes.status !== 'fulfilled' &&
        inProgressRes.status !== 'fulfilled' &&
        contactedRes.status !== 'fulfilled' &&
        closedRes.status !== 'fulfilled'
      ) {
        setSummary({
          loading: false,
          error:
            allRes.reason?.message || 'Unable to load enquiry statistics.',
          total: null,
          newCount: null,
          inProgress: null,
          contacted: null,
          closed: null,
        })
        return
      }

      setSummary({
        loading: false,
        error: null,
        total: allOk ? allRes.value.total : null,
        newCount: newRes.status === 'fulfilled' ? newRes.value.total : null,
        inProgress:
          inProgressRes.status === 'fulfilled'
            ? inProgressRes.value.total
            : null,
        contacted:
          contactedRes.status === 'fulfilled' ? contactedRes.value.total : null,
        closed: closedRes.status === 'fulfilled' ? closedRes.value.total : null,
      })
    }

    loadSummary()
    return () => controller.abort()
  }, [refreshTick])

  // Fetch paginated & filtered enquiries
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadEnquiries() {
      try {
        const data = await fetchEnquiries(
          {
            skip: (page - 1) * PAGE_SIZE,
            limit: PAGE_SIZE,
            status: statusFilter || undefined,
            propertyName: projectFilter || undefined,
            search: searchInput.trim() || undefined,
          },
          { signal },
        )

        if (signal.aborted) return

        setListState({
          loading: false,
          error: null,
          items: data.items || [],
          total: data.total ?? 0,
        })
      } catch (err) {
        if (signal.aborted) return
        setListState({
          loading: false,
          error: err?.message || 'Failed to load enquiries.',
          items: [],
          total: 0,
        })
      }
    }

    loadEnquiries()
    return () => controller.abort()
  }, [page, statusFilter, projectFilter, searchInput, refreshTick])

  const triggerRefresh = useCallback(() => {
    setSummary((prev) => ({ ...prev, loading: true, error: null }))
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setRefreshTick((tick) => tick + 1)
  }, [])

  function updateFilter(setter) {
    return (value) => {
      setter(value)
      setListState((prev) => ({ ...prev, loading: true, error: null }))
      setPage(1)
    }
  }

  function handleResetFilters() {
    setSearchInput('')
    setStatusFilter('')
    setProjectFilter('')
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(listState.total / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === safePage) return
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setPage(nextPage)
  }

  async function handleInlineStatusChange(enquiry, nextStatus) {
    if (!nextStatus || nextStatus === enquiry.status || updatingStatusId !== null) {
      return
    }
    setUpdatingStatusId(enquiry.id)
    try {
      await updateEnquiryStatus(enquiry.id, nextStatus)
      toast.success(
        `Updated "${enquiry.customer_name}" status to "${nextStatus}".`,
      )
      triggerRefresh()
    } catch (err) {
      toast.error(err?.message || 'Unable to update enquiry status.')
    } finally {
      setUpdatingStatusId(null)
    }
  }

  async function handleDeleteConfirm(enquiry) {
    await deleteEnquiry(enquiry.id)
    toast.success(`Deleted enquiry from "${enquiry.customer_name}".`)
    setDeleteTarget(null)
    if (detailEnquiryId === enquiry.id) {
      setDetailEnquiryId(null)
    }
    if (listState.items.length === 1 && safePage > 1) {
      setPage((prev) => Math.max(1, prev - 1))
    }
    triggerRefresh()
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section>
        <h2 className="text-xl sm:text-2xl font-semibold font-heading text-text-primary">
          Enquiries
        </h2>
        <p className="text-sm text-text-secondary mt-0.5">
          Manage customer enquiries and follow-ups.
        </p>
      </section>

      {/* Summary Cards */}
      <section
        aria-label="Enquiry summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        <StatCard
          label="Total Enquiries"
          value={summary.total}
          icon={MessageSquareText}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="New Enquiries"
          value={summary.newCount}
          icon={Inbox}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="In Progress"
          value={summary.inProgress}
          icon={Clock}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="Contacted"
          value={summary.contacted}
          icon={PhoneCall}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="Closed"
          value={summary.closed}
          icon={CheckCircle2}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
      </section>

      {/* Enquiries Table Card */}
      <section className="ps-card p-0 overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="p-4 sm:p-5 border-b border-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => updateFilter(setSearchInput)(e.target.value)}
                placeholder="Search name, email, phone, property, or location..."
                aria-label="Search enquiries by full name, email, phone, property name, or preferred location"
                className="ps-input pl-9"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => updateFilter(setStatusFilter)(e.target.value)}
              aria-label="Filter by enquiry status"
              className="ps-input"
            >
              <option value="">All Statuses</option>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={projectFilter}
              onChange={(e) => updateFilter(setProjectFilter)(e.target.value)}
              aria-label="Filter by related property"
              className="ps-input"
            >
              <option value="">All Properties</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-medium text-primary hover:text-primary-hover cursor-pointer self-start lg:self-auto shrink-0"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Table Content */}
        {listState.loading ? (
          <div
            className="p-5 space-y-3"
            aria-busy="true"
            aria-label="Loading enquiries"
          >
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="h-12 w-full rounded-sm bg-surface-secondary animate-pulse"
              />
            ))}
          </div>
        ) : listState.error ? (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-soft text-danger">
              <AlertCircle size={20} />
            </span>
            <div>
              <p className="text-sm font-medium text-text-primary">
                Unable to load enquiries
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {listState.error}
              </p>
            </div>
            <button
              type="button"
              onClick={triggerRefresh}
              className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        ) : listState.items.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-2">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-soft text-primary">
              <MessageSquareText size={20} />
            </span>
            <p className="text-sm font-medium text-text-primary">
              {hasActiveFilters ? 'No matching enquiries' : 'No enquiries yet'}
            </p>
            <p className="text-xs text-text-secondary">
              {hasActiveFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'Customer enquiries will appear here once submitted.'}
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="ps-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>Phone Number</th>
                  <th>Property Category</th>
                  <th>Preferred Location</th>
                  <th>Property Name</th>
                  <th>Enquiry Message</th>
                  <th>Status</th>
                  <th>Submitted Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listState.items.map((enquiry) => {
                  const isUpdatingRow = updatingStatusId === enquiry.id
                  const {
                    propertyCategory: categoryName,
                    preferredLocation,
                    propertyName,
                    message: cleanMessage,
                  } = parseEnquiryFields(enquiry)

                  return (
                    <tr key={enquiry.id}>
                      <td className="font-medium text-text-primary whitespace-nowrap">
                        {enquiry.customer_name}
                      </td>
                      <td className="text-text-secondary whitespace-nowrap">
                        {enquiry.email}
                      </td>
                      <td className="font-mono text-xs text-text-primary whitespace-nowrap tabular-nums">
                        {formatIndianPhone(enquiry.phone)}
                      </td>
                      <td className="text-text-secondary whitespace-nowrap">
                        {categoryName}
                      </td>
                      <td className="text-text-secondary whitespace-nowrap">
                        {preferredLocation}
                      </td>
                      <td className="text-text-primary whitespace-nowrap">
                        {propertyName}
                      </td>
                      <td
                        title={cleanMessage || ''}
                        className="text-xs text-text-secondary max-w-[200px] truncate"
                      >
                        {cleanMessage || '—'}
                      </td>
                      <td className="whitespace-nowrap">
                        <StatusBadge status={enquiry.status} />
                      </td>
                      <td className="font-mono text-xs text-text-secondary whitespace-nowrap tabular-nums">
                        {formatDate(enquiry.created_at)}
                      </td>
                      <td className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailEnquiryId(enquiry.id)}
                            aria-label={`View enquiry from ${enquiry.customer_name}`}
                            title="View enquiry details"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                          >
                            <Eye size={13} />
                            View
                          </button>

                          <select
                            value={enquiry.status}
                            disabled={isUpdatingRow}
                            onChange={(e) =>
                              handleInlineStatusChange(enquiry, e.target.value)
                            }
                            aria-label={`Update status for ${enquiry.customer_name}`}
                            title="Update status"
                            className="h-8 px-2 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                          >
                            {ENQUIRY_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {statusOption}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(enquiry)}
                            aria-label={`Delete enquiry from ${enquiry.customer_name}`}
                            title="Delete enquiry"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!listState.loading && !listState.error && listState.total > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-3.5 border-t border-border text-xs text-text-secondary">
            <span>
              Showing{' '}
              <span className="font-mono font-medium text-text-primary">
                {(safePage - 1) * PAGE_SIZE + 1}
              </span>
              –
              <span className="font-mono font-medium text-text-primary">
                {Math.min(safePage * PAGE_SIZE, listState.total)}
              </span>{' '}
              of{' '}
              <span className="font-mono font-medium text-text-primary">
                {listState.total}
              </span>{' '}
              enquiries
            </span>

            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage <= 1}
                className="ps-btn ps-btn-secondary h-8 px-2.5 text-xs"
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <span className="font-mono text-xs text-text-primary px-1">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage >= totalPages}
                className="ps-btn ps-btn-secondary h-8 px-2.5 text-xs"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Enquiry Detail Drawer */}
      {detailEnquiryId && (
        <EnquiryDetailDrawer
          key={`enquiry-${detailEnquiryId}`}
          enquiryId={detailEnquiryId}
          onClose={() => setDetailEnquiryId(null)}
          onStatusUpdated={() => triggerRefresh()}
          onDeleteRequest={(enquiry) => {
            setDeleteTarget(enquiry)
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteEnquiryModal
          key={`delete-enquiry-${deleteTarget.id}`}
          enquiry={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}
