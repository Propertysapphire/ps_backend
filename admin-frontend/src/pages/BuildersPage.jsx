import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HardHat,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  createBuilder,
  deleteBuilder,
  fetchBuilders,
  updateBuilder,
} from '../../services/api.js'
import { BuilderFormModal } from '../components/builders/BuilderFormModal.jsx'
import { DeleteBuilderModal } from '../components/builders/DeleteBuilderModal.jsx'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { useToast } from '../components/ui/toastContext.js'

const PAGE_SIZE = 10

export function BuildersPage() {
  const toast = useToast()

  const [summary, setSummary] = useState({
    loading: true,
    error: null,
    total: null,
    active: null,
    inactive: null,
  })

  const [searchInput, setSearchInput] = useState('')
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
        fetchBuilders({ skip: 0, limit: 1 }, { signal }),
        fetchBuilders({ skip: 0, limit: 1, status: true }, { signal }),
        fetchBuilders({ skip: 0, limit: 1, status: false }, { signal }),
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
          error: allRes.reason?.message || 'Unable to load builder summary.',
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
        const data = await fetchBuilders(
          {
            skip: (page - 1) * PAGE_SIZE,
            limit: PAGE_SIZE,
            status: statusParam,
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
          error: err?.message || 'Failed to load builders.',
          items: [],
          total: 0,
        })
      }
    }

    loadList()
    return () => controller.abort()
  }, [page, statusParam, searchInput, refreshTick])

  const triggerRefresh = useCallback(() => {
    setSummary((prev) => ({ ...prev, loading: true, error: null }))
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setRefreshTick((tick) => tick + 1)
  }, [])

  const totalPages = Math.max(1, Math.ceil(listState.total / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  async function handleFormSubmit(payload) {
    if (formModal?.mode === 'edit' && formModal.builder) {
      await updateBuilder(formModal.builder.id, payload)
      toast.success(`Updated builder "${payload.name}".`)
    } else {
      await createBuilder(payload)
      toast.success(`Created builder "${payload.name}".`)
      setPage(1)
    }
    setFormModal(null)
    triggerRefresh()
  }

  async function handleToggleStatus(builder) {
    if (togglingId !== null) return
    setTogglingId(builder.id)
    const nextStatus = !builder.status
    try {
      await updateBuilder(builder.id, { status: nextStatus })
      toast.success(
        `"${builder.name}" marked as ${nextStatus ? 'Active' : 'Inactive'}.`,
      )
      triggerRefresh()
    } catch (err) {
      toast.error(err?.message || 'Unable to update builder status.')
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDeleteConfirm(builder) {
    await deleteBuilder(builder.id)
    toast.success(`Deleted builder "${builder.name}".`)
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
            Builders
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Manage trusted real-estate developers shown on the customer site.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create', builder: null })}
          className="ps-btn ps-btn-primary self-start sm:self-auto"
        >
          <Plus size={16} />
          Add Builder
        </button>
      </section>

      <section
        aria-label="Builder summary"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5"
      >
        <StatCard
          label="Total Builders"
          value={summary.total}
          icon={HardHat}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="Active Builders"
          value={summary.active}
          icon={CheckCircle2}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
        <StatCard
          label="Inactive Builders"
          value={summary.inactive}
          icon={XCircle}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
        />
      </section>

      <section className="ps-card p-0 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-5 py-4 border-b border-border">
          <div className="relative w-full md:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              placeholder="Search builders..."
              aria-label="Search builders by name"
              className="ps-input pl-9"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex items-center gap-1 p-1 rounded-sm bg-surface-secondary border border-border self-start md:self-auto"
          >
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'inactive', label: 'Inactive' },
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
              <HardHat size={20} />
            </span>
            <p className="text-sm font-medium text-text-primary">
              No builders found
            </p>
            <button
              type="button"
              onClick={() => setFormModal({ mode: 'create', builder: null })}
              className="ps-btn ps-btn-primary h-9 px-3.5 text-xs"
            >
              <Plus size={14} />
              Add Builder
            </button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="ps-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Builder Name</th>
                  <th>Established</th>
                  <th>Headquarters</th>
                  <th>Badge</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listState.items.map((builder) => {
                  const isToggling = togglingId === builder.id
                  return (
                    <tr key={builder.id}>
                      <td className="font-mono text-xs text-text-secondary whitespace-nowrap">
                        #{builder.id}
                      </td>
                      <td className="font-medium text-text-primary whitespace-nowrap">
                        {builder.name}
                        {builder.short_name && (
                          <span className="ml-2 text-xs text-text-secondary">
                            ({builder.short_name})
                          </span>
                        )}
                      </td>
                      <td className="font-mono text-xs text-text-secondary whitespace-nowrap">
                        {builder.established || '—'}
                      </td>
                      <td className="text-text-secondary whitespace-nowrap">
                        {builder.headquarters || '—'}
                      </td>
                      <td className="text-xs text-text-secondary whitespace-nowrap">
                        {builder.badge || '—'}
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={`ps-badge ${
                            builder.status
                              ? 'ps-badge-success'
                              : 'bg-surface-secondary text-text-secondary'
                          }`}
                        >
                          {builder.status ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setFormModal({ mode: 'edit', builder })
                            }
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-secondary cursor-pointer"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(builder)}
                            disabled={isToggling}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50"
                          >
                            <Power size={13} />
                            {builder.status ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(builder)}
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
        <BuilderFormModal
          key={
            formModal.mode === 'edit' && formModal.builder
              ? `edit-builder-${formModal.builder.id}`
              : 'create-builder'
          }
          mode={formModal.mode}
          initialBuilder={formModal.builder}
          onClose={() => setFormModal(null)}
          onSubmit={handleFormSubmit}
        />
      )}

      {deleteTarget && (
        <DeleteBuilderModal
          key={`delete-builder-${deleteTarget.id}`}
          builder={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}
