import { useEffect, useState } from 'react'
import { AlertCircle, AlertTriangle, X } from 'lucide-react'

export function DeleteCategoryModal({ category, onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDeleting, onClose])

  async function handleConfirm() {
    if (isDeleting) return
    setIsDeleting(true)
    setError(null)

    try {
      await onConfirm(category)
    } catch (err) {
      const rawMessage = err?.message || 'Unable to delete category.'
      if (
        err?.status === 409 ||
        rawMessage.toLowerCase().includes('associated') ||
        rawMessage.toLowerCase().includes('referenced')
      ) {
        setError(
          'This category cannot be deleted because it is associated with existing properties. Reassign or remove those properties first.',
        )
      } else {
        setError(rawMessage)
      }
      setIsDeleting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-category-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!isDeleting) onClose()
        }}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <div className="relative z-10 w-full max-w-md rounded-lg bg-surface border border-border shadow-md transition-all duration-150">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-danger-soft text-danger">
              <AlertTriangle size={18} />
            </span>
            <h2
              id="delete-category-title"
              className="font-heading text-base font-semibold text-text-primary"
            >
              Delete Category
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close dialog"
            className="p-1.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-text-primary">
            Are you sure you want to delete{' '}
            <span className="font-semibold">{category?.name}</span>?
          </p>
          <p className="text-xs text-text-secondary">
            This action permanently removes the category. Categories linked to
            existing properties cannot be deleted.
          </p>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-sm bg-danger-soft text-danger text-xs"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="ps-btn ps-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="ps-btn bg-danger text-white hover:opacity-90"
            >
              {isDeleting ? 'Deleting...' : 'Delete Category'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
