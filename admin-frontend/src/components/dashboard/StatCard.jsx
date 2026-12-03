import { AlertCircle, RefreshCw } from 'lucide-react'

export function StatCard({
  label,
  value,
  icon: Icon,
  loading = false,
  error = null,
  onRetry,
  helperText,
}) {
  return (
    <article className="ps-card flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-text-secondary">
          {label}
        </span>
        {Icon && (
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-primary-soft text-primary shrink-0">
            <Icon size={18} />
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true" aria-label={`Loading ${label}`}>
          <div className="h-8 w-24 rounded-sm bg-surface-secondary animate-pulse" />
          <div className="h-3.5 w-32 rounded-sm bg-surface-secondary animate-pulse" />
        </div>
      ) : error ? (
        <div className="flex items-center justify-between gap-2 rounded-sm bg-danger-soft px-3 py-2 text-xs text-danger">
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <AlertCircle size={14} className="shrink-0" />
            <span className="truncate">Failed to load</span>
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 font-medium underline underline-offset-2 shrink-0 cursor-pointer"
            >
              <RefreshCw size={12} />
              Retry
            </button>
          )}
        </div>
      ) : (
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-text-primary tabular-nums tracking-tight">
            {typeof value === 'number' ? value.toLocaleString('en-US') : '—'}
          </p>
          {helperText && (
            <p className="mt-1 text-xs text-text-secondary">{helperText}</p>
          )}
        </div>
      )}
    </article>
  )
}
