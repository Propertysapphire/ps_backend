import { AlertCircle, ArrowRight, Building2, RefreshCw } from 'lucide-react'
import { formatDate, formatPrice } from '../../utils/formatters.js'
import { StatusBadge } from './StatusBadge.jsx'

export function RecentPropertiesTable({
  items = [],
  loading = false,
  error = null,
  onRetry,
  onViewAll,
}) {
  return (
    <section className="ps-card p-0 overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
        <div>
          <h2 className="text-base font-semibold font-heading text-text-primary">
            Recent Properties
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Latest property listings added to the catalog
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover cursor-pointer transition-colors duration-150 shrink-0"
        >
          View all
          <ArrowRight size={14} />
        </button>
      </div>

      {loading ? (
        <div className="p-5 space-y-3" aria-busy="true" aria-label="Loading recent properties">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-10 w-full rounded-sm bg-surface-secondary animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 flex flex-col items-center justify-center text-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-soft text-danger">
            <AlertCircle size={20} />
          </span>
          <div>
            <p className="text-sm font-medium text-text-primary">
              Unable to load recent properties
            </p>
            <p className="text-xs text-text-secondary mt-1">{error}</p>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          )}
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 flex flex-col items-center justify-center text-center gap-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-soft text-primary">
            <Building2 size={18} />
          </span>
          <p className="text-sm font-medium text-text-primary">
            No properties found
          </p>
          <p className="text-xs text-text-secondary">
            Properties added to the system will appear here.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="ps-table">
            <thead>
              <tr>
                <th>Property Name</th>
                <th>Category</th>
                <th>Location</th>
                <th>Price</th>
                <th>Status</th>
                <th>Created Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map((property) => (
                <tr key={property.id}>
                  <td className="font-medium text-text-primary whitespace-nowrap">
                    {property.name}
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
                  <td className="font-mono text-xs text-text-secondary whitespace-nowrap tabular-nums">
                    {formatDate(property.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
