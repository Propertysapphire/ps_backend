import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
} from '../../services/api.js'
import { CategoryFormModal } from '../components/categories/CategoryFormModal.jsx'
import { DeleteCategoryModal } from '../components/categories/DeleteCategoryModal.jsx'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { useToast } from '../components/ui/toastContext.js'

const PAGE_SIZE = 10

export function CategoriesPage() {
  const toast = useToast()

  // Summary counts state
  const [summary, setSummary] = useState({
    loading: true,
    error: null,
    total: null,
    active: null,
    inactive: null,
  })

  // Table & filters state
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'active' | 'inactive'
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)

  const [listState, setListState] = useState({
    loading: true,
    error: null,
    items: [],
    total: 0,
  })

  // Modals & row action state
  const [formModal, setFormModal] = useState(null) // null | { mode: 'create' | 'edit', category: object | null }
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [togglingId, setTogglingId] = useState(null)

  const trimmedSearch = searchInput.trim()
  const isSearching = trimmedSearch.length > 0

  const statusParam = useMemo(() => {
    if (statusFilter === 'active') return true
    if (statusFilter === 'inactive') return false
    return undefined
  }, [statusFilter])

  // Fetch summary counts
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadSummary() {
      const [allRes, activeRes, inactiveRes] = await Promise.allSettled([
        fetchCategories({ skip: 0, limit: 1 }, { signal }),
        fetchCategories({ skip: 0, limit: 1, status: true }, { signal }),
        fetchCategories({ skip: 0, limit: 1, status: false }, { signal }),
      ])

      if (signal.aborted) return

      const allOk = allRes.status === 'fulfilled'
      const activeOk = activeRes.status === 'fulfilled'
      const inactiveOk = inactiveRes.status === 'fulfilled'

      if (!allOk && !activeOk && !inactiveOk) {
        setSummary({
          loading: false,
          error:
            allRes.reason?.message || 'Unable to load category summary.',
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
        active: activeOk ? activeRes.value.total : null,
        inactive: inactiveOk ? inactiveRes.value.total : null,
      })
    }

    loadSummary()
    return () => controller.abort()
  }, [refreshTick])

  // Fetch paginated (or searchable) category list
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadList() {
      try {
        const data = await fetchCategories(
          {
            skip: isSearching ? 0 : (page - 1) * PAGE_SIZE,
            limit: isSearching ? 100 : PAGE_SIZE,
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
          error: err?.message || 'Failed to load categories.',
          items: [],
          total: 0,
        })
      }
    }

    loadList()
    return () => controller.abort()
  }, [page, statusParam, isSearching, refreshTick])

  const triggerRefresh = useCallback(() => {
    setSummary((prev) => ({ ...prev, loading: true, error: null }))
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setRefreshTick((tick) => tick + 1)
  }, [])

  const filteredItems = useMemo(() => {
    if (!isSearching) return listState.items
    const needle = trimmedSearch.toLowerCase()
    return listState.items.filter(
      (cat) =>
        cat.name.toLowerCase().includes(needle) ||
        cat.slug.toLowerCase().includes(needle),
    )
  }, [isSearching, listState.items, trimmedSearch])

  const totalCount = isSearching ? filteredItems.length : listState.total
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  const visibleItems = useMemo(() => {
    if (!isSearching) return listState.items
    const start = (safePage - 1) * PAGE_SIZE
    return filteredItems.slice(start, start + PAGE_SIZE)
  }, [isSearching, listState.items, filteredItems, safePage])

  function handleSearchChange(event) {
    setSearchInput(event.target.value)
    setPage(1)
  }

  function handleStatusFilterChange(nextFilter) {
    setStatusFilter(nextFilter)
    setListState((prev) => ({ ...prev, loading: true, error: null }))
    setPage(1)
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === safePage) return
    if (!isSearching) {
      setListState((prev) => ({ ...prev, loading: true, error: null }))
    }
    setPage(nextPage)
  }

  async function handleFormSubmit(payload) {
    if (formModal?.mode === 'edit' && formModal.category) {
      await updateCategory(formModal.category.id, payload)
      toast.success(`Updated category "${payload.name}".`)
    } else {
      await createCategory(payload)
      toast.success(`Created category "${payload.name}".`)
      setPage(1)
    }
    setFormModal(null)
    triggerRefresh()
  }

  async function handleToggleStatus(category) {
    if (togglingId !== null) return
    setTogglingId(category.id)
    const nextStatus = !category.status

    try {
      await updateCategory(category.id, { status: nextStatus })
      toast.success(
        `"${category.name}" marked as ${nextStatus ? 'Active' : 'Inactive'}.`,
      )
      triggerRefresh()
    } catch (err) {
      toast.error(err?.message || 'Unable to update category status.')
    } finally {
      setTogglingId(null)
    }
  }

  async function handleDeleteConfirm(category) {
    await deleteCategory(category.id)
    toast.success(`Deleted category "${category.name}".`)
    setDeleteTarget(null)
    if (visibleItems.length === 1 && safePage > 1) {
      setPage((prev) => Math.max(1, prev - 1))
    }
    triggerRefresh()
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold font-heading text-text-primary">
            Categories
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Manage property categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create', category: null })}
          className="ps-btn ps-btn-primary self-start sm:self-auto"
        >
          <Plus size={16} />
          Add Category
        </button>
      </section>

      {/* Summary Cards */}
      <section
        aria-label="Category summary"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5"
      >
        <StatCard
          label="Total Categories"
          value={summary.total}
          icon={FolderTree}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="All configured categories"
        />
        <StatCard
          label="Active Categories"
          value={summary.active}
          icon={CheckCircle2}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="Visible in listings"
        />
        <StatCard
          label="Inactive Categories"
          value={summary.inactive}
          icon={XCircle}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="Hidden from new listings"
        />
      </section>

      {/* Category Table Card */}
      <section className="ps-card p-0 overflow-hidden">
        {/* Filter & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-5 py-4 border-b border-border">
          <div className="relative w-full md:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
            />
            <input
              type="search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search by category name..."
              aria-label="Search categories by name"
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
            ].map((option) => {
              const isSelected = statusFilter === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleStatusFilterChange(option.id)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 rounded-sm text-xs font-medium cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-primary text-text-on-primary'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Table Content */}
        {listState.loading ? (
          <div
            className="p-5 space-y-3"
            aria-busy="true"
            aria-label="Loading categories"
          >
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="h-11 w-full rounded-sm bg-surface-secondary animate-pulse"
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
                Unable to load categories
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
        ) : visibleItems.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-3">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-soft text-primary">
              <FolderTree size={20} />
            </span>
            <div>
              <p className="text-sm font-medium text-text-primary">
                {isSearching || statusFilter !== 'all'
                  ? 'No matching categories'
                  : 'No categories yet'}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {isSearching || statusFilter !== 'all'
                  ? 'Try adjusting your search query or status filter.'
                  : 'Create your first property category to get started.'}
              </p>
            </div>
            {!isSearching && statusFilter === 'all' && (
              <button
                type="button"
                onClick={() => setFormModal({ mode: 'create', category: null })}
                className="ps-btn ps-btn-primary h-9 px-3.5 text-xs"
              >
                <Plus size={14} />
                Add Category
              </button>
            )}
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="ps-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((category) => {
                  const isToggling = togglingId === category.id
                  return (
                    <tr key={category.id}>
                      <td className="font-mono text-xs text-text-secondary whitespace-nowrap tabular-nums">
                        #{category.id}
                      </td>
                      <td className="font-medium text-text-primary whitespace-nowrap">
                        {category.name}
                      </td>
                      <td className="font-mono text-xs text-text-secondary whitespace-nowrap">
                        {category.slug}
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={`ps-badge ${
                            category.status
                              ? 'ps-badge-success'
                              : 'bg-surface-secondary text-text-secondary'
                          }`}
                        >
                          {category.status ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setFormModal({ mode: 'edit', category })
                            }
                            aria-label={`Edit ${category.name}`}
                            title="Edit category"
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(category)}
                            disabled={isToggling}
                            aria-label={
                              category.status
                                ? `Deactivate ${category.name}`
                                : `Activate ${category.name}`
                            }
                            title={
                              category.status
                                ? 'Deactivate category'
                                : 'Activate category'
                            }
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                          >
                            <Power size={13} />
                            {isToggling
                              ? 'Updating...'
                              : category.status
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(category)}
                            aria-label={`Delete ${category.name}`}
                            title="Delete category"
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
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
        {!listState.loading && !listState.error && totalCount > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-3.5 border-t border-border text-xs text-text-secondary">
            <span>
              Showing{' '}
              <span className="font-mono font-medium text-text-primary">
                {(safePage - 1) * PAGE_SIZE + 1}
              </span>
              –
              <span className="font-mono font-medium text-text-primary">
                {Math.min(safePage * PAGE_SIZE, totalCount)}
              </span>{' '}
              of{' '}
              <span className="font-mono font-medium text-text-primary">
                {totalCount}
              </span>{' '}
              categories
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

      {/* Add / Edit Category Modal */}
      {formModal && (
        <CategoryFormModal
          key={
            formModal.mode === 'edit' && formModal.category
              ? `edit-${formModal.category.id}`
              : 'create'
          }
          mode={formModal.mode}
          initialCategory={formModal.category}
          onClose={() => setFormModal(null)}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteCategoryModal
          key={`delete-${deleteTarget.id}`}
          category={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}
