import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Power,
  Quote,
  RefreshCw,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  createTestimonial,
  deleteTestimonial,
  fetchTestimonials,
  updateTestimonial,
} from '../../services/api.js'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { DeleteTestimonialModal } from '../components/testimonials/DeleteTestimonialModal.jsx'
import { TestimonialFormModal } from '../components/testimonials/TestimonialFormModal.jsx'
import { useToast } from '../components/ui/toastContext.js'

const PAGE_SIZE = 10

export function TestimonialsPage() {
  const toast = useToast()

  const [summary, setSummary] = useState({
    loading: true,
    error: null,
    total: null,
    active: null,
    inactive: null,
  })

  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)

  const [listState, setListState] = useState({
    loading: true,
    error: null,
    items: [],
    total: 0,
  })

  const [formModal, setFormModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [togglingId, setTogglingId] = useState(null)

  const statusParam = useMemo(() => {
    if (statusFilter === 'active') return true
    if (statusFilter === 'inactive') return false
    return undefined
  }, [statusFilter])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadSummary() {
      const [allRes, activeRes, inactiveRes] = await Promise.allSettled([
        fetchTestimonials({ skip: 0, limit: 1 }, { signal }),
        fetchTestimonials({ skip: 0, limit: 1, status: true }, { signal }),
        fetchTestimonials({ skip: 0, limit: 1, status: false }, { signal }),
      ])
      if (signal.aborted) return

      const allOk = allRes.status === 'fulfilled'
      if (
        !allOk &&
        activeRes.status !== 'fulfilled' &&
        inactiveRes.status !== 'fulfilled'
      ) {
        setSummary({
          loading: false,
          error:
            allRes.reason?.message || 'Unable to load testimonial summary.',
          total: null,
          active: null,
          inactive: null,
        })
        return
      }

      setSummary({
        loading: false,
        error: null,
        total: allOk ? allRes.value.total : null,
        active: activeRes.status === 'fulfilled' ? activeRes.value.total : null,
        inactive:
          inactiveRes.status === 'fulfilled' ? inactiveRes.value.total : null,
      })
    }

    loadSummary()
    return () => controller.abort()
  }, [refreshTick])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadList() {
      try {
        const data = await fetchTestimonials(
          {
            skip: (page - 1) * PAGE_SIZE,
            limit: PAGE_SIZE,
            status: statusParam,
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
          error: err?.message || 'Failed to load testimonials.',
          items: [],
          total: 0,
        })
      }
    }

    loadList()
    return () => controller.abort()
  }, [page, statusParam, refreshTick])

  const triggerRefresh = useCallback(() => {
    setSummary((prev) => ({ ...prev, loading: true, error: null }))
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setRefreshTick((tick) => tick + 1)
  }, [])

  const totalPages = Math.max(1, Math.ceil(listState.total / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  async function handleFormSubmit(payload) {
    if (formModal?.mode === 'edit' && formModal.testimonial) {
      await updateTestimonial(formModal.testimonial.id, payload)
      toast.success(`Updated testimonial from "${payload.name}".`)
    } else {
      await createTestimonial(payload)
      toast.success(`Created testimonial from "${payload.name}".`)
      setPage(1)
    }
    setFormModal(null)
    triggerRefresh()
  }

  async function handleToggleStatus(testimonial) {
    if (togglingId !== null) return
    setTogglingId(testimonial.id)
    const nextStatus = !testimonial.status
    try {
      await updateTestimonial(testimonial.id, { status: nextStatus })
      toast.success(
        `Testimonial from "${testimonial.name}" ${
          nextStatus ? 'published' : 'unpublished'
        }.`,
      )
      triggerRefresh()
    } catch (err) {
      toast.error(err?.message || 'Unable to update testimonial status.')
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDeleteConfirm(testimonial) {
    await deleteTestimonial(testimonial.id)
    toast.success(`Deleted testimonial from "${testimonial.name}".`)
    setDeleteTarget(null)
    if (listState.items.length === 1 && safePage > 1) {
      setPage((prev) => Math.max(1, prev - 1))
    }
    triggerRefresh()
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold font-heading text-text-primary">
            Testimonials
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Manage verified client reviews shown on the customer home page.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create', testimonial: null })}
          className="ps-btn ps-btn-primary self-start sm:self-auto"
        >
          <Plus size={16} />
          Add Testimonial
        </button>
      </section>

      <section
        aria-label="Testimonial summary"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5"
      >
        <StatCard
          label="Total Testimonials"
          value={summary.total}
          icon={Quote}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="Published"
          value={summary.active}
          icon={CheckCircle2}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="Unpublished"
          value={summary.inactive}
          icon={XCircle}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
      </section>

      <section className="ps-card p-0 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex items-center gap-1 p-1 rounded-sm bg-surface-secondary border border-border"
          >
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Published' },
              { id: 'inactive', label: 'Unpublished' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.id)
                  setPage(1)
                }}
                aria-pressed={statusFilter === opt.id}
                className={`px-3 py-1.5 rounded-sm text-xs font-medium cursor-pointer transition-colors duration-150 ${
                  statusFilter === opt.id
                    ? 'bg-primary text-text-on-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {listState.loading ? (
          <div className="p-5 space-y-3" aria-busy="true">
            {[1, 2, 3, 4].map((r) => (
              <div
                key={r}
                className="h-11 w-full rounded-sm bg-surface-secondary animate-pulse"
              />
            ))}
          </div>
        ) : listState.error ? (
          <div className="p-8 flex flex-col items-center text-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-soft text-danger">
              <AlertCircle size={20} />
            </span>
            <p className="text-sm font-medium text-text-primary">
              {listState.error}
            </p>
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
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-soft text-primary">
              <Quote size={20} />
            </span>
            <p className="text-sm font-medium text-text-primary">
              No testimonials found
            </p>
            <button
              type="button"
              onClick={() =>
                setFormModal({ mode: 'create', testimonial: null })
              }
              className="ps-btn ps-btn-primary h-9 px-3.5 text-xs"
            >
              <Plus size={14} />
              Add Testimonial
            </button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="ps-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Project / Category</th>
                  <th>Rating</th>
                  <th>Quote</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listState.items.map((item) => {
                  const isToggling = togglingId === item.id
                  return (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap">
                        <p className="font-medium text-text-primary">
                          {item.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {[item.role, item.location].filter(Boolean).join(' · ') || '—'}
                        </p>
                      </td>
                      <td className="text-xs text-text-secondary whitespace-nowrap">
                        <p className="text-text-primary font-medium">
                          {item.project_name || '—'}
                        </p>
                        <p>{item.property_category || '—'}</p>
                      </td>
                      <td className="font-mono text-xs text-text-primary whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Star size={12} className="text-accent fill-accent" />
                          {item.rating}/5
                        </span>
                      </td>
                      <td
                        title={item.quote}
                        className="text-xs text-text-secondary max-w-[240px] truncate"
                      >
                        {item.quote}
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={`ps-badge ${
                            item.status
                              ? 'ps-badge-success'
                              : 'bg-surface-secondary text-text-secondary'
                          }`}
                        >
                          {item.status ? 'Published' : 'Hidden'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setFormModal({ mode: 'edit', testimonial: item })
                            }
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-secondary cursor-pointer"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            disabled={isToggling}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50"
                          >
                            <Power size={13} />
                            {item.status ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer"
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

        {!listState.loading && !listState.error && listState.total > 0 && (
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-border text-xs text-text-secondary">
            <span>
              Page <span className="font-mono text-text-primary">{safePage}</span>{' '}
              of <span className="font-mono text-text-primary">{totalPages}</span>
            </span>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="ps-btn ps-btn-secondary h-8 px-2.5 text-xs"
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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

      {formModal && (
        <TestimonialFormModal
          key={
            formModal.mode === 'edit' && formModal.testimonial
              ? `edit-testim-${formModal.testimonial.id}`
              : 'create-testim'
          }
          mode={formModal.mode}
          initialTestimonial={formModal.testimonial}
          onClose={() => setFormModal(null)}
          onSubmit={handleFormSubmit}
        />
      )}

      {deleteTarget && (
        <DeleteTestimonialModal
          key={`delete-testim-${deleteTarget.id}`}
          testimonial={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}
