import { useEffect, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'

function validateCategoryName(value) {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Category name is required.'
  }
  if (trimmed.length > 100) {
    return 'Category name must be 100 characters or fewer.'
  }
  if (!/[a-zA-Z0-9]/.test(trimmed)) {
    return 'Category name must contain at least one letter or number.'
  }
  return null
}

export function CategoryFormModal({
  mode = 'create',
  initialCategory = null,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState(initialCategory?.name ?? '')
  const [status, setStatus] = useState(initialCategory?.status ?? true)
  const [fieldError, setFieldError] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isEdit = mode === 'edit'

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const validationError = validateCategoryName(name)
    if (validationError) {
      setFieldError(validationError)
      return
    }

    setFieldError(null)
    setSubmitError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({
        name: name.trim(),
        status,
      })
    } catch (error) {
      setSubmitError(error?.message || 'Unable to save category.')
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!isSubmitting) onClose()
        }}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <div className="relative z-10 w-full max-w-md rounded-lg bg-surface border border-border shadow-md transition-all duration-150">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div>
            <h2
              id="category-modal-title"
              className="font-heading text-base font-semibold text-text-primary"
            >
              {isEdit ? 'Edit Category' : 'Add Category'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              {isEdit
                ? 'Update category details. Slug is regenerated automatically if the name changes.'
                : 'Create a new property category. A URL-friendly slug will be generated automatically.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="p-1.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-sm bg-danger-soft text-danger text-xs"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {isEdit && initialCategory && (
            <div className="flex items-center justify-between px-3 py-2 rounded-sm bg-surface-secondary border border-border text-xs">
              <span className="text-text-secondary">Category ID</span>
              <span className="font-mono font-medium text-text-primary">
                #{initialCategory.id}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="category-name-input" className="ps-label">
              Category Name <span className="text-danger">*</span>
            </label>
            <input
              id="category-name-input"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (fieldError) setFieldError(null)
              }}
              placeholder="e.g. Luxury Villas"
              maxLength={100}
              disabled={isSubmitting}
              autoFocus
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'category-name-error' : undefined}
              className={`ps-input ${
                fieldError
                  ? 'border-danger focus:border-danger'
                  : ''
              }`}
            />
            {fieldError && (
              <p
                id="category-name-error"
                className="mt-1.5 text-xs text-danger"
              >
                {fieldError}
              </p>
            )}
          </div>

          <div>
            <span className="ps-label">Status</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStatus(true)}
                aria-pressed={status === true}
                className={`h-10 px-3 rounded-sm border text-sm font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring ${
                  status === true
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'bg-surface border-border text-text-secondary hover:bg-surface-secondary hover:text-text-primary'
                }`}
              >
                Active
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStatus(false)}
                aria-pressed={status === false}
                className={`h-10 px-3 rounded-sm border text-sm font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring ${
                  status === false
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'bg-surface border-border text-text-secondary hover:bg-surface-secondary hover:text-text-primary'
                }`}
              >
                Inactive
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="ps-btn ps-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="ps-btn ps-btn-primary"
            >
              {isSubmitting
                ? isEdit
                  ? 'Saving...'
                  : 'Creating...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
