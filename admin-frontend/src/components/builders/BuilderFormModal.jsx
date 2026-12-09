import { useEffect, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'

export function BuilderFormModal({
  mode = 'create',
  initialBuilder = null,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit'

  const [name, setName] = useState(initialBuilder?.name ?? '')
  const [shortName, setShortName] = useState(initialBuilder?.short_name ?? '')
  const [established, setEstablished] = useState(
    initialBuilder?.established ?? '',
  )
  const [headquarters, setHeadquarters] = useState(
    initialBuilder?.headquarters ?? '',
  )
  const [badge, setBadge] = useState(initialBuilder?.badge ?? '')
  const [tagline, setTagline] = useState(initialBuilder?.tagline ?? '')
  const [color, setColor] = useState(initialBuilder?.color ?? '#102B50')
  const [accent, setAccent] = useState(initialBuilder?.accent ?? '#C6A15B')
  const [notableProjects, setNotableProjects] = useState(
    initialBuilder?.notable_projects ?? '',
  )
  const [status, setStatus] = useState(initialBuilder?.status ?? true)

  const [fieldError, setFieldError] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    const trimmedName = name.trim()
    if (!trimmedName) {
      setFieldError('Builder name is required.')
      return
    }
    if (trimmedName.length > 150) {
      setFieldError('Builder name must be 150 characters or fewer.')
      return
    }

    setFieldError(null)
    setSubmitError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({
        name: trimmedName,
        short_name: shortName.trim() || null,
        established: established.trim() || null,
        headquarters: headquarters.trim() || null,
        badge: badge.trim() || null,
        tagline: tagline.trim() || null,
        color: color.trim() || null,
        accent: accent.trim() || null,
        notable_projects: notableProjects.trim() || null,
        status,
      })
    } catch (err) {
      setSubmitError(err?.message || 'Unable to save builder.')
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="builder-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!isSubmitting) onClose()
        }}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <div className="relative z-10 w-full max-w-xl max-h-[92vh] flex flex-col rounded-lg bg-surface border border-border shadow-md">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2
              id="builder-modal-title"
              className="font-heading text-base font-semibold text-text-primary"
            >
              {isEdit ? 'Edit Builder' : 'Add Builder'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Developers shown in the customer Builders Marquee and property
              pages.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="p-1.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form
          id="builder-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-4"
          noValidate
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-sm bg-danger-soft text-danger text-xs"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="builder-name" className="ps-label">
                Builder Name <span className="text-danger">*</span>
              </label>
              <input
                id="builder-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (fieldError) setFieldError(null)
                }}
                placeholder="e.g. Prestige Group"
                maxLength={150}
                disabled={isSubmitting}
                autoFocus
                className={`ps-input ${fieldError ? 'border-danger' : ''}`}
              />
              {fieldError && (
                <p className="mt-1 text-xs text-danger">{fieldError}</p>
              )}
            </div>

            <div>
              <label htmlFor="builder-short-name" className="ps-label">
                Short Name
              </label>
              <input
                id="builder-short-name"
                type="text"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="e.g. Prestige"
                maxLength={100}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="builder-established" className="ps-label">
                Established Year
              </label>
              <input
                id="builder-established"
                type="text"
                value={established}
                onChange={(e) => setEstablished(e.target.value)}
                placeholder="e.g. 1986"
                maxLength={20}
                disabled={isSubmitting}
                className="ps-input font-mono"
              />
            </div>

            <div>
              <label htmlFor="builder-hq" className="ps-label">
                Headquarters
              </label>
              <input
                id="builder-hq"
                type="text"
                value={headquarters}
                onChange={(e) => setHeadquarters(e.target.value)}
                placeholder="e.g. Bengaluru"
                maxLength={120}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>

            <div>
              <label htmlFor="builder-badge" className="ps-label">
                Recognition Badge
              </label>
              <input
                id="builder-badge"
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Iconic Developer"
                maxLength={150}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="builder-tagline" className="ps-label">
              Tagline
            </label>
            <input
              id="builder-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Adds Prestige to Your Life"
              maxLength={255}
              disabled={isSubmitting}
              className="ps-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="builder-color" className="ps-label">
                Primary Brand Color
              </label>
              <input
                id="builder-color"
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="#102B50"
                maxLength={30}
                disabled={isSubmitting}
                className="ps-input font-mono"
              />
            </div>

            <div>
              <label htmlFor="builder-accent" className="ps-label">
                Accent Color
              </label>
              <input
                id="builder-accent"
                type="text"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                placeholder="#C6A15B"
                maxLength={30}
                disabled={isSubmitting}
                className="ps-input font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="builder-notable" className="ps-label">
              Notable Projects
            </label>
            <input
              id="builder-notable"
              type="text"
              value={notableProjects}
              onChange={(e) => setNotableProjects(e.target.value)}
              placeholder="e.g. Kingfisher Towers, Golfshire, High Fields"
              disabled={isSubmitting}
              className="ps-input"
            />
          </div>

          <div>
            <span className="ps-label">Status</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStatus(true)}
                aria-pressed={status === true}
                className={`h-10 px-3 rounded-sm border text-sm font-medium cursor-pointer transition-colors duration-150 ${
                  status === true
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'bg-surface border-border text-text-secondary hover:bg-surface-secondary'
                }`}
              >
                Active
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStatus(false)}
                aria-pressed={status === false}
                className={`h-10 px-3 rounded-sm border text-sm font-medium cursor-pointer transition-colors duration-150 ${
                  status === false
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'bg-surface border-border text-text-secondary hover:bg-surface-secondary'
                }`}
              >
                Inactive
              </button>
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-border shrink-0">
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
            form="builder-form"
            disabled={isSubmitting}
            className="ps-btn ps-btn-primary"
          >
            {isSubmitting
              ? isEdit
                ? 'Saving...'
                : 'Creating...'
              : isEdit
                ? 'Save Changes'
                : 'Create Builder'}
          </button>
        </div>
      </div>
    </div>
  )
}
