import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Building2,
  MapPin,
  Pencil,
  Star,
  X,
} from 'lucide-react'
import { getProjectById } from '../../../services/api.js'
import { formatDate, formatPrice } from '../../utils/formatters.js'
import { StatusBadge } from '../dashboard/StatusBadge.jsx'

export function PropertyDetailModal({ projectId, onClose, onEdit }) {
  const [state, setState] = useState({
    loading: true,
    error: null,
    project: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      try {
        const data = await getProjectById(projectId, { signal })
        if (signal.aborted) return
        setState({ loading: false, error: null, project: data })
      } catch (err) {
        if (signal.aborted) return
        setState({
          loading: false,
          error: err?.message || 'Unable to load property details.',
          project: null,
        })
      }
    }

    load()
    return () => controller.abort()
  }, [projectId])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const project = state.project

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-lg bg-surface border border-border shadow-md">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div className="min-w-0">
            <h2
              id="property-detail-title"
              className="font-heading text-lg font-semibold text-text-primary truncate"
            >
              {project ? project.name : 'Property Details'}
            </h2>
            {project && (
              <p className="font-mono text-xs text-text-secondary mt-0.5 truncate">
                #{project.id} · {project.slug}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors duration-150"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {state.loading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-24 w-full rounded-sm bg-surface-secondary animate-pulse" />
              <div className="h-16 w-full rounded-sm bg-surface-secondary animate-pulse" />
              <div className="h-32 w-full rounded-sm bg-surface-secondary animate-pulse" />
            </div>
          ) : state.error ? (
            <div className="p-6 flex flex-col items-center text-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-soft text-danger">
                <AlertCircle size={20} />
              </span>
              <p className="text-sm font-medium text-text-primary">
                {state.error}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Top Summary */}
              <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-md bg-surface-secondary border border-border">
                <div className="w-20 h-20 rounded-sm bg-surface border border-border overflow-hidden flex items-center justify-center shrink-0">
                  {project.main_image ? (
                    <img
                      src={project.main_image}
                      alt={project.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 size={24} className="text-text-secondary" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={project.status} />
                    {project.is_featured && (
                      <span className="ps-badge bg-primary-soft text-primary">
                        <Star size={11} className="fill-current" />
                        Featured
                      </span>
                    )}
                    <span className="ps-badge bg-surface text-text-secondary border border-border">
                      {project.category?.name || 'Uncategorized'}
                    </span>
                    {project.builder?.name && (
                      <span className="ps-badge bg-surface text-text-primary border border-border">
                        {project.builder.name}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} />
                      {project.location || project.city || 'No location specified'}
                    </span>
                    <span className="font-mono font-semibold text-text-primary">
                      {project.price_label || formatPrice(project.price)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 font-mono text-[11px] text-text-secondary">
                    <span>Created: {formatDate(project.created_at)}</span>
                    <span>Updated: {formatDate(project.updated_at)}</span>
                    <span>Gallery Images: {project.images?.length ?? 0}</span>
                    {project.rera_id && <span>RERA: {project.rera_id}</span>}
                    {project.possession && (
                      <span>Possession: {project.possession}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Descriptions */}
              {(project.short_description || project.description) && (
                <div className="space-y-3">
                  {project.short_description && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                        Short Description
                      </h3>
                      <p className="mt-1 text-sm text-text-primary">
                        {project.short_description}
                      </p>
                    </div>
                  )}
                  {project.description && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                        Full Description
                      </h3>
                      {/<\/?[a-z][\s\S]*>/i.test(project.description) ? (
                        <div
                          className="ps-rich-text mt-1 text-sm text-text-secondary"
                          dangerouslySetInnerHTML={{ __html: project.description }}
                        />
                      ) : (
                        <p className="mt-1 text-sm text-text-secondary whitespace-pre-line">
                          {project.description}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Specifications */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
                  Specifications ({project.details?.length ?? 0})
                </h3>
                {!project.details || project.details.length === 0 ? (
                  <p className="text-xs text-text-secondary p-3 rounded-sm bg-surface-secondary border border-border">
                    No custom specifications recorded for this property.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {project.details.map((detail) => (
                      <div
                        key={detail.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-sm bg-surface-secondary border border-border text-xs"
                      >
                        <span className="text-text-secondary">
                          {detail.detail_name}
                        </span>
                        <span className="font-mono font-medium text-text-primary text-right">
                          {detail.detail_value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-border shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="ps-btn ps-btn-secondary"
          >
            Close
          </button>
          {project && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="ps-btn ps-btn-primary"
            >
              <Pencil size={14} />
              Edit Property
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
