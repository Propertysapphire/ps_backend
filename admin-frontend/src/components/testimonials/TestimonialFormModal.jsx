import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Loader2, UploadCloud, User, X } from 'lucide-react'
import { uploadSingleImage } from '../../../services/api.js'
import { useToast } from '../ui/toastContext.js'

export function TestimonialFormModal({
  mode = 'create',
  initialTestimonial = null,
  onClose,
  onSubmit,
}) {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const isEdit = mode === 'edit'

  const [name, setName] = useState(initialTestimonial?.name ?? '')
  const [role, setRole] = useState(initialTestimonial?.role ?? '')
  const [location, setLocation] = useState(initialTestimonial?.location ?? '')
  const [propertyCategory, setPropertyCategory] = useState(
    initialTestimonial?.property_category ?? '',
  )
  const [projectName, setProjectName] = useState(
    initialTestimonial?.project_name ?? '',
  )
  const [rating, setRating] = useState(initialTestimonial?.rating ?? 5)
  const [avatar, setAvatar] = useState(initialTestimonial?.avatar ?? '')
  const [image, setImage] = useState(initialTestimonial?.image ?? '')
  const [quote, setQuote] = useState(initialTestimonial?.quote ?? '')
  const [displayDate, setDisplayDate] = useState(
    initialTestimonial?.display_date ?? '',
  )
  const [verified, setVerified] = useState(
    initialTestimonial?.verified ?? true,
  )
  const [status, setStatus] = useState(initialTestimonial?.status ?? true)

  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [errors, setErrors] = useState({})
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

  async function handlePhotoUpload(fileList) {
    const file = fileList?.[0]
    if (!file) return
    setUploadingPhoto(true)
    try {
      const res = await uploadSingleImage(file)
      setImage(res.data.secure_url)
      toast.success('Customer photo uploaded.')
    } catch (err) {
      toast.error(err?.message || 'Failed to upload photo.')
    } finally {
      setUploadingPhoto(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting || uploadingPhoto) return

    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Customer name is required.'
    if (!quote.trim()) nextErrors.quote = 'Testimonial quote is required.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSubmitError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({
        name: name.trim(),
        role: role.trim() || null,
        location: location.trim() || null,
        property_category: propertyCategory.trim() || null,
        project_name: projectName.trim() || null,
        rating: Number(rating),
        avatar: avatar.trim() || null,
        image: image.trim() || null,
        quote: quote.trim(),
        verified,
        display_date: displayDate.trim() || null,
        status,
      })
    } catch (err) {
      setSubmitError(err?.message || 'Unable to save testimonial.')
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="testimonial-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!isSubmitting) onClose()
        }}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[92vh] flex flex-col rounded-lg bg-surface border border-border shadow-md">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2
              id="testimonial-modal-title"
              className="font-heading text-base font-semibold text-text-primary"
            >
              {isEdit ? 'Edit Testimonial' : 'Add Testimonial'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Client reviews displayed on the customer home page.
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
          id="testimonial-form"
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

          {/* Customer Photo Upload */}
          <div className="flex items-center gap-4 p-3.5 rounded-md bg-surface-secondary border border-border">
            <div className="w-14 h-14 rounded-full bg-surface border border-border overflow-hidden flex items-center justify-center shrink-0">
              {image ? (
                <img
                  src={image}
                  alt={name || 'Customer'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={22} className="text-text-secondary" />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="text-xs font-medium text-text-primary">
                Customer Photo (Optional)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => handlePhotoUpload(e.target.files)}
                  disabled={isSubmitting || uploadingPhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting || uploadingPhoto}
                  className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
                >
                  {uploadingPhoto ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={13} />
                      {image ? 'Replace Photo' : 'Upload Photo'}
                    </>
                  )}
                </button>
                {image && (
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="text-xs text-danger hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="testim-name" className="ps-label">
                Customer Name <span className="text-danger">*</span>
              </label>
              <input
                id="testim-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name) setErrors((p) => ({ ...p, name: null }))
                }}
                placeholder="e.g. Rajesh & Sunita Menon"
                maxLength={150}
                disabled={isSubmitting}
                className={`ps-input ${errors.name ? 'border-danger' : ''}`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-danger">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="testim-role" className="ps-label">
                Role / Designation
              </label>
              <input
                id="testim-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Director"
                maxLength={200}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="testim-location" className="ps-label">
                Location
              </label>
              <input
                id="testim-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru"
                maxLength={120}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>

            <div>
              <label htmlFor="testim-cat" className="ps-label">
                Property Category
              </label>
              <input
                id="testim-cat"
                type="text"
                value={propertyCategory}
                onChange={(e) => setPropertyCategory(e.target.value)}
                placeholder="e.g. Luxury Villa"
                maxLength={100}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>

            <div>
              <label htmlFor="testim-project" className="ps-label">
                Project Name
              </label>
              <input
                id="testim-project"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Embassy Boulevard"
                maxLength={200}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="testim-rating" className="ps-label">
                Rating (1–5)
              </label>
              <select
                id="testim-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                disabled={isSubmitting}
                className="ps-input font-mono"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="testim-avatar" className="ps-label">
                Avatar Initials
              </label>
              <input
                id="testim-avatar"
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="e.g. RM"
                maxLength={10}
                disabled={isSubmitting}
                className="ps-input font-mono"
              />
            </div>

            <div>
              <label htmlFor="testim-date" className="ps-label">
                Display Date
              </label>
              <input
                id="testim-date"
                type="text"
                value={displayDate}
                onChange={(e) => setDisplayDate(e.target.value)}
                placeholder="e.g. October 2026"
                maxLength={60}
                disabled={isSubmitting}
                className="ps-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="testim-quote" className="ps-label">
              Customer Quote <span className="text-danger">*</span>
            </label>
            <textarea
              id="testim-quote"
              rows={3}
              value={quote}
              onChange={(e) => {
                setQuote(e.target.value)
                if (errors.quote) setErrors((p) => ({ ...p, quote: null }))
              }}
              placeholder="Share the customer's experience..."
              disabled={isSubmitting}
              className={`w-full p-3 bg-surface text-text-primary border rounded-sm text-sm placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-3 focus:ring-focus-ring ${
                errors.quote ? 'border-danger' : 'border-border'
              }`}
            />
            {errors.quote && (
              <p className="mt-1 text-xs text-danger">{errors.quote}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 rounded-sm bg-surface-secondary border border-border">
              <span className="text-xs font-medium text-text-primary">
                Verified Buyer
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={verified}
                onClick={() => setVerified((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                  verified ? 'bg-primary' : 'bg-border'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-150 ${
                    verified ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-sm bg-surface-secondary border border-border">
              <span className="text-xs font-medium text-text-primary">
                Published (Active)
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={status}
                onClick={() => setStatus((s) => !s)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                  status ? 'bg-primary' : 'bg-border'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-150 ${
                    status ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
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
            form="testimonial-form"
            disabled={isSubmitting || uploadingPhoto}
            className="ps-btn ps-btn-primary"
          >
            {isSubmitting
              ? isEdit
                ? 'Saving...'
                : 'Creating...'
              : isEdit
                ? 'Save Changes'
                : 'Create Testimonial'}
          </button>
        </div>
      </div>
    </div>
  )
}
