import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Image as ImageIcon,
  MapPin,
  PauseCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import {
  createProject,
  deleteProject,
  fetchBuilders,
  fetchCategories,
  fetchProjects,
  setProjectMainImage,
  updateProject,
  uploadProjectGalleryImages,
  uploadSingleImage,
} from '../../services/api.js'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { StatusBadge } from '../components/dashboard/StatusBadge.jsx'
import { DeletePropertyModal } from '../components/properties/DeletePropertyModal.jsx'
import { PropertyDetailModal } from '../components/properties/PropertyDetailModal.jsx'
import { PropertyFormModal } from '../components/properties/PropertyFormModal.jsx'
import { useToast } from '../components/ui/toastContext.js'
import { formatDate, formatPrice } from '../utils/formatters.js'
import { PROJECT_STATUSES } from '../utils/propertyConstants.js'

const PAGE_SIZE = 10

export function PropertiesPage() {
  const toast = useToast()

  // Summary cards state
  const [summary, setSummary] = useState({
    loading: true,
    error: null,
    total: null,
    active: null,
    inactive: null,
    featured: null,
  })

  // Categories & builders for filter & form dropdown
  const [categories, setCategories] = useState([])
  const [builders, setBuilders] = useState([])

  // Filters, search, sort & pagination
  const [searchInput, setSearchInput] = useState('')
  const [locationInput, setLocationInput] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [featuredFilter, setFeaturedFilter] = useState('all') // 'all' | 'featured' | 'standard'
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)

  const [listState, setListState] = useState({
    loading: true,
    error: null,
    items: [],
    total: 0,
  })

  // Modals
  const [formModal, setFormModal] = useState(null) // null | { mode: 'create' | 'edit', projectId: number | null }
  const [detailProjectId, setDetailProjectId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      locationInput.trim() ||
      categoryFilter ||
      statusFilter ||
      featuredFilter !== 'all' ||
      sortBy !== 'newest',
  )

  // Fetch categories & builders once (and on refresh) for filter + form dropdown
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadDropdownOptions() {
      const [catRes, builderRes] = await Promise.allSettled([
        fetchCategories({ skip: 0, limit: 100 }, { signal }),
        fetchBuilders({ skip: 0, limit: 100 }, { signal }),
      ])
      if (signal.aborted) return
      if (catRes.status === 'fulfilled') {
        setCategories(catRes.value.items || [])
      }
      if (builderRes.status === 'fulfilled') {
        setBuilders(builderRes.value.items || [])
      }
    }

    loadDropdownOptions()
    return () => controller.abort()
  }, [refreshTick])

  // Fetch summary card counts
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadSummary() {
      const [allRes, activeRes, featuredRes] = await Promise.allSettled([
        fetchProjects({ skip: 0, limit: 1 }, { signal }),
        fetchProjects({ skip: 0, limit: 1, status: 'Available' }, { signal }),
        fetchProjects({ skip: 0, limit: 1, isFeatured: true }, { signal }),
      ])

      if (signal.aborted) return

      const allOk = allRes.status === 'fulfilled'
      const activeOk = activeRes.status === 'fulfilled'
      const featuredOk = featuredRes.status === 'fulfilled'

      if (!allOk && !activeOk && !featuredOk) {
        setSummary({
          loading: false,
          error:
            allRes.reason?.message || 'Unable to load property statistics.',
          total: null,
          active: null,
          inactive: null,
          featured: null,
        })
        return
      }

      const total = allOk ? allRes.value.total : null
      const active = activeOk ? activeRes.value.total : null
      const inactive =
        total !== null && active !== null ? Math.max(0, total - active) : null
      const featured = featuredOk ? featuredRes.value.total : null

      setSummary({
        loading: false,
        error: null,
        total,
        active,
        inactive,
        featured,
      })
    }

    loadSummary()
    return () => controller.abort()
  }, [refreshTick])

  // Fetch paginated & filtered properties
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadProperties() {
      try {
        const isFeaturedParam =
          featuredFilter === 'featured'
            ? true
            : featuredFilter === 'standard'
              ? false
              : undefined

        const data = await fetchProjects(
          {
            skip: (page - 1) * PAGE_SIZE,
            limit: PAGE_SIZE,
            categoryId: categoryFilter ? Number(categoryFilter) : undefined,
            location: locationInput.trim() || undefined,
            status: statusFilter || undefined,
            isFeatured: isFeaturedParam,
            search: searchInput.trim() || undefined,
            sortBy,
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
          error: err?.message || 'Failed to load properties.',
          items: [],
          total: 0,
        })
      }
    }

    loadProperties()
    return () => controller.abort()
  }, [
    page,
    categoryFilter,
    locationInput,
    statusFilter,
    featuredFilter,
    searchInput,
    sortBy,
    refreshTick,
  ])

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
    setLocationInput('')
    setCategoryFilter('')
    setStatusFilter('')
    setFeaturedFilter('all')
    setSortBy('newest')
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

  async function handleFormSubmit(payload, queuedImages = {}) {
    if (formModal?.mode === 'edit' && formModal.projectId) {
      await updateProject(formModal.projectId, payload)
      toast.success(`Updated property "${payload.name}".`)
    } else {
      const created = await createProject(payload)
      const { mainFile, galleryFiles } = queuedImages

      if (mainFile) {
        try {
          const uploadedMain = await uploadSingleImage(mainFile)
          await setProjectMainImage(created.id, uploadedMain.data)
        } catch (imgErr) {
          toast.error(
            imgErr?.message ||
              'Property created, but main image upload failed.',
          )
        }
      }

      if (galleryFiles && galleryFiles.length > 0) {
        try {
          await uploadProjectGalleryImages(created.id, galleryFiles)
        } catch (galErr) {
          toast.error(
            galErr?.message ||
              'Property created, but gallery image upload failed.',
          )
        }
      }

      toast.success(`Created property "${payload.name}".`)
      setPage(1)
    }
    setFormModal(null)
    triggerRefresh()
  }

  async function handleDeleteConfirm(property) {
    const result = await deleteProject(property.id)
    const failedAssets = result?.cloudinary_cleanup?.failed?.length || 0
    if (failedAssets > 0) {
      toast.error(
        result.message ||
          `Deleted "${property.name}", but some storage assets failed cleanup.`,
      )
    } else {
      toast.success(`Deleted property "${property.name}".`)
    }
    setDeleteTarget(null)
    if (listState.items.length === 1 && safePage > 1) {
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
            Properties
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Manage and organize your property listings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create', projectId: null })}
          className="ps-btn ps-btn-primary self-start sm:self-auto"
        >
          <Plus size={16} />
          Add Property
        </button>
      </section>

      {/* Summary Cards */}
      <section
        aria-label="Property summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        <StatCard
          label="Total Properties"
          value={summary.total}
          icon={Building2}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="All listed properties"
        />
        <StatCard
          label="Active Properties"
          value={summary.active}
          icon={CheckCircle2}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="Available status"
        />
        <StatCard
          label="Inactive Properties"
          value={summary.inactive}
          icon={PauseCircle}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="Sold, reserved, or upcoming"
        />
        <StatCard
          label="Featured Properties"
          value={summary.featured}
          icon={Star}
          loading={summary.loading}
          error={summary.error}
          onRetry={triggerRefresh}
          helperText="Highlighted listings"
        />
      </section>

      {/* Properties Table Card */}
      <section className="ps-card p-0 overflow-hidden">
        {/* Search & Filters Toolbar */}
        <div className="p-4 sm:p-5 border-b border-border space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {/* Search by Name */}
            <div className="relative lg:col-span-2">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => updateFilter(setSearchInput)(e.target.value)}
                placeholder="Search property name..."
                aria-label="Search by property name"
                className="ps-input pl-9"
              />
            </div>

            {/* Filter by Location */}
            <div className="relative">
              <MapPin
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
              />
              <input
                type="search"
                value={locationInput}
                onChange={(e) => updateFilter(setLocationInput)(e.target.value)}
                placeholder="Filter location..."
                aria-label="Filter by location"
                className="ps-input pl-9"
              />
            </div>

            {/* Filter by Category */}
            <select
              value={categoryFilter}
              onChange={(e) => updateFilter(setCategoryFilter)(e.target.value)}
              aria-label="Filter by category"
              className="ps-input"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Filter by Status */}
            <select
              value={statusFilter}
              onChange={(e) => updateFilter(setStatusFilter)(e.target.value)}
              aria-label="Filter by status"
              className="ps-input"
            >
              <option value="">All Statuses</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => updateFilter(setSortBy)(e.target.value)}
              aria-label="Sort properties"
              className="ps-input"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {/* Featured Filter Pills + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter by featured status"
              className="inline-flex items-center gap-1 p-1 rounded-sm bg-surface-secondary border border-border"
            >
              {[
                { id: 'all', label: 'All Listings' },
                { id: 'featured', label: 'Featured Only' },
                { id: 'standard', label: 'Standard Only' },
              ].map((opt) => {
                const isSelected = featuredFilter === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateFilter(setFeaturedFilter)(opt.id)}
                    aria-pressed={isSelected}
                    className={`px-3 py-1 rounded-sm text-xs font-medium cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? 'bg-primary text-text-on-primary'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-medium text-primary hover:text-primary-hover cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        {listState.loading ? (
          <div
            className="p-5 space-y-3"
            aria-busy="true"
            aria-label="Loading properties"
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
                Unable to load properties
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
          <div className="p-10 flex flex-col items-center justify-center text-center gap-3">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-soft text-primary">
              <Building2 size={20} />
            </span>
            <div>
              <p className="text-sm font-medium text-text-primary">
                {hasActiveFilters
                  ? 'No matching properties'
                  : 'No properties yet'}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {hasActiveFilters
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Add your first property listing to get started.'}
              </p>
            </div>
            {!hasActiveFilters && (
              <button
                type="button"
                onClick={() =>
                  setFormModal({ mode: 'create', projectId: null })
                }
                className="ps-btn ps-btn-primary h-9 px-3.5 text-xs"
              >
                <Plus size={14} />
                Add Property
              </button>
            )}
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="ps-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th>Created Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listState.items.map((property) => (
                  <tr key={property.id}>
                    <td className="whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-sm bg-surface-secondary border border-border overflow-hidden flex items-center justify-center shrink-0">
                          {property.main_image ? (
                            <img
                              src={property.main_image}
                              alt={property.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Building2
                              size={16}
                              className="text-text-secondary"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-text-primary">
                            {property.name}
                          </p>
                          <p className="font-mono text-[11px] text-text-secondary">
                            #{property.id} · {property.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-text-secondary whitespace-nowrap">
                      {property.category?.name || '—'}
                    </td>
                    <td className="text-text-secondary whitespace-nowrap">
                      {property.location || '—'}
                    </td>
                    <td className="font-mono text-xs text-text-primary whitespace-nowrap tabular-nums">
                      {formatPrice(property.price)}
                    </td>
                    <td className="whitespace-nowrap">
                      <StatusBadge status={property.status} />
                    </td>
                    <td className="whitespace-nowrap">
                      {property.is_featured ? (
                        <span className="ps-badge bg-primary-soft text-primary">
                          <Star size={11} className="fill-current" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-xs text-text-secondary">
                          Standard
                        </span>
                      )}
                    </td>
                    <td className="font-mono text-xs text-text-secondary whitespace-nowrap tabular-nums">
                      {formatDate(property.created_at)}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setFormModal({
                              mode: 'edit',
                              projectId: property.id,
                              initialTab: 'images',
                            })
                          }
                          aria-label={`Manage images for ${property.name}`}
                          title="Manage images"
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-primary hover:bg-primary-soft cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                        >
                          <ImageIcon size={13} />
                          Images
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailProjectId(property.id)}
                          aria-label={`View details for ${property.name}`}
                          title="View details"
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                        >
                          <Eye size={13} />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormModal({
                              mode: 'edit',
                              projectId: property.id,
                            })
                          }
                          aria-label={`Edit ${property.name}`}
                          title="Edit property"
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(property)}
                          aria-label={`Delete ${property.name}`}
                          title="Delete property"
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-border bg-surface text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
              properties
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

      {/* Add / Edit Modal */}
      {formModal && (
        <PropertyFormModal
          key={
            formModal.mode === 'edit' && formModal.projectId
              ? `edit-${formModal.projectId}`
              : 'create'
          }
          mode={formModal.mode}
          projectId={formModal.projectId}
          initialTab={formModal.initialTab || 'details'}
          categories={categories}
          builders={builders}
          onClose={() => {
            const wasEdit = formModal.mode === 'edit'
            setFormModal(null)
            if (wasEdit) triggerRefresh()
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* View Details Modal */}
      {detailProjectId && (
        <PropertyDetailModal
          key={`detail-${detailProjectId}`}
          projectId={detailProjectId}
          onClose={() => setDetailProjectId(null)}
          onEdit={(project) => {
            setDetailProjectId(null)
            setFormModal({ mode: 'edit', projectId: project.id })
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeletePropertyModal
          key={`delete-${deleteTarget.id}`}
          property={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}
