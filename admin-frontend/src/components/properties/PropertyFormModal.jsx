import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Image as ImageIcon, Plus, Star, Trash2, X } from 'lucide-react'
import { getProjectById } from '../../../services/api.js'
import {
  normalizePropertyCity,
  PROJECT_STATUSES,
  PROPERTY_CITIES,
} from '../../utils/propertyConstants.js'
import { PropertyImagesManager } from './PropertyImagesManager.jsx'
import { RichTextEditor } from './RichTextEditor.jsx'

function createDetailRow(detailName = '', detailValue = '', keyId = 1) {
  return {
    keyId,
    detail_name: detailName,
    detail_value: detailValue,
  }
}

const CUSTOM_CITY_VALUE = '__custom__'

export function PropertyFormModal({
  mode = 'create',
  projectId = null,
  initialTab = 'details',
  categories = [],
  builders = [],
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit'
  const nextRowKeyRef = useRef(1)

  const [loadingInitial, setLoadingInitial] = useState(isEdit)
  const [loadError, setLoadError] = useState(null)

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [builderId, setBuilderId] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [city, setCity] = useState('')
  const [isCustomCity, setIsCustomCity] = useState(false)
  const [price, setPrice] = useState('')
  const [priceLabel, setPriceLabel] = useState('')
  const [reraId, setReraId] = useState('')
  const [possession, setPossession] = useState('')
  const [status, setStatus] = useState('Available')
  const [isFeatured, setIsFeatured] = useState(false)
  const [details, setDetails] = useState([])

  const [activeTab, setActiveTab] = useState(initialTab) // 'details' | 'images'
  const [mainImageUrl, setMainImageUrl] = useState(null)
  const [galleryImages, setGalleryImages] = useState([])
  const [queuedMainFile, setQueuedMainFile] = useState(null)
  const [queuedGalleryFiles, setQueuedGalleryFiles] = useState([])

  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isEdit || !projectId) return undefined

    const controller = new AbortController()
    const { signal } = controller

    async function loadProject() {
      try {
        const data = await getProjectById(projectId, { signal })
        if (signal.aborted) return

        setName(data.name || '')
        setCategoryId(data.category_id ? String(data.category_id) : '')
        setBuilderId(data.builder_id ? String(data.builder_id) : '')
        setShortDescription(data.short_description || '')
        setDescription(data.description || '')
        setLocation(data.location || '')
        const normalizedCity = normalizePropertyCity(data.city)
        setCity(normalizedCity)
        setIsCustomCity(
          Boolean(normalizedCity && !PROPERTY_CITIES.includes(normalizedCity)),
        )
        setPrice(
          data.price !== null && data.price !== undefined
            ? String(data.price)
            : '',
        )
        setPriceLabel(data.price_label || '')
        setReraId(data.rera_id || '')
        setPossession(data.possession || '')
        setStatus(data.status || 'Available')
        setIsFeatured(Boolean(data.is_featured))
        setMainImageUrl(data.main_image || null)
        setGalleryImages(data.images || [])
        setDetails(
          (data.details || []).map((item) =>
            createDetailRow(
              item.detail_name,
              item.detail_value,
              nextRowKeyRef.current++,
            ),
          ),
        )
        setLoadingInitial(false)
      } catch (err) {
        if (signal.aborted) return
        setLoadError(err?.message || 'Unable to load property details.')
        setLoadingInitial(false)
      }
    }

    loadProject()
    return () => controller.abort()
  }, [isEdit, projectId])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  function handleAddDetailRow() {
    setDetails((prev) => [
      ...prev,
      createDetailRow('', '', nextRowKeyRef.current++),
    ])
  }

  function handleDetailChange(keyId, field, value) {
    setDetails((prev) =>
      prev.map((row) =>
        row.keyId === keyId ? { ...row, [field]: value } : row,
      ),
    )
    if (errors.details) {
      setErrors((prev) => ({ ...prev, details: null }))
    }
  }

  function handleRemoveDetailRow(keyId) {
    setDetails((prev) => prev.filter((row) => row.keyId !== keyId))
    if (errors.details) {
      setErrors((prev) => ({ ...prev, details: null }))
    }
  }

  function validate() {
    const nextErrors = {}
    const trimmedName = name.trim()

    if (!trimmedName) {
      nextErrors.name = 'Property name is required.'
    } else if (trimmedName.length > 255) {
      nextErrors.name = 'Property name must be 255 characters or fewer.'
    } else if (!/[a-zA-Z0-9]/.test(trimmedName)) {
      nextErrors.name =
        'Property name must contain at least one letter or number.'
    }

    if (!categoryId) {
      nextErrors.categoryId = 'Please select a category.'
    }

    if (location.trim().length > 255) {
      nextErrors.location = 'Location must be 255 characters or fewer.'
    }

    if (price.trim() !== '') {
      const numericPrice = Number(price)
      if (Number.isNaN(numericPrice) || numericPrice <= 0) {
        nextErrors.price = 'Price must be a positive number greater than 0.'
      }
    }

    const incompleteDetail = details.some((row) => {
      const hasName = row.detail_name.trim().length > 0
      const hasValue = row.detail_value.trim().length > 0
      return (hasName && !hasValue) || (!hasName && hasValue)
    })

    if (incompleteDetail) {
      nextErrors.details =
        'Each detail row must have both a name and a value, or be removed.'
    }

    const longDetailName = details.some(
      (row) => row.detail_name.trim().length > 150,
    )
    if (longDetailName) {
      nextErrors.details =
        'Detail names must be 150 characters or fewer.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting || loadingInitial || loadError) return
    if (!validate()) return

    setSubmitError(null)
    setIsSubmitting(true)

    const cleanedDetails = details
      .filter(
        (row) =>
          row.detail_name.trim().length > 0 &&
          row.detail_value.trim().length > 0,
      )
      .map((row) => ({
        detail_name: row.detail_name.trim(),
        detail_value: row.detail_value.trim(),
      }))

    const payload = {
      category_id: Number(categoryId),
      builder_id: builderId ? Number(builderId) : null,
      name: name.trim(),
      short_description: shortDescription.trim() || null,
      description: description.trim() || null,
      location: location.trim() || null,
      city: city.trim() || null,
      price: price.trim() !== '' ? Number(price) : null,
      price_label: priceLabel.trim() || null,
      rera_id: reraId.trim() || null,
      possession: possession.trim() || null,
      status,
      is_featured: isFeatured,
      project_details: cleanedDetails,
    }

    try {
      await onSubmit(payload, {
        mainFile: queuedMainFile,
        galleryFiles: queuedGalleryFiles,
      })
    } catch (err) {
      setSubmitError(err?.message || 'Unable to save property.')
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!isSubmitting) onClose()
        }}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] flex flex-col rounded-lg bg-surface border border-border shadow-md">
        {/* Sticky Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2
              id="property-form-title"
              className="font-heading text-lg font-semibold text-text-primary"
            >
              {isEdit ? 'Edit Property' : 'Add Property'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              {isEdit
                ? 'Update property details and specifications. Existing images are preserved.'
                : 'Create a new property listing with custom specifications.'}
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

        {/* Section Tabs */}
        {!loadingInitial && !loadError && (
          <div className="flex items-center gap-1 px-5 pt-3 border-b border-border bg-surface-secondary shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`px-3.5 py-2 text-xs font-medium rounded-t-sm border-b-2 cursor-pointer transition-colors duration-150 ${
                activeTab === 'details'
                  ? 'border-primary text-primary bg-surface'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              Property Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('images')}
              className={`px-3.5 py-2 text-xs font-medium rounded-t-sm border-b-2 cursor-pointer transition-colors duration-150 ${
                activeTab === 'images'
                  ? 'border-primary text-primary bg-surface'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              Images{' '}
              <span className="font-mono text-[11px] ml-1 text-text-secondary">
                (
                {isEdit
                  ? galleryImages.length + (mainImageUrl ? 1 : 0)
                  : queuedGalleryFiles.length + (queuedMainFile ? 1 : 0)}
                )
              </span>
            </button>
          </div>
        )}

        {/* Scrollable Body */}
        {loadingInitial ? (
          <div className="p-6 space-y-4 overflow-y-auto" aria-busy="true">
            <div className="h-10 w-full rounded-sm bg-surface-secondary animate-pulse" />
            <div className="h-10 w-full rounded-sm bg-surface-secondary animate-pulse" />
            <div className="h-24 w-full rounded-sm bg-surface-secondary animate-pulse" />
          </div>
        ) : loadError ? (
          <div className="p-8 flex flex-col items-center text-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-soft text-danger">
              <AlertCircle size={20} />
            </span>
            <p className="text-sm font-medium text-text-primary">{loadError}</p>
            <button
              type="button"
              onClick={onClose}
              className="ps-btn ps-btn-secondary"
            >
              Close
            </button>
          </div>
        ) : (
          <form
            id="property-form"
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto p-5 space-y-6"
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

            {activeTab === 'images' ? (
              <PropertyImagesManager
                mode={mode}
                projectId={projectId}
                mainImageUrl={mainImageUrl}
                galleryImages={galleryImages}
                queuedMainFile={queuedMainFile}
                queuedGalleryFiles={queuedGalleryFiles}
                onQueueMainFile={setQueuedMainFile}
                onQueueGalleryFiles={setQueuedGalleryFiles}
                onProjectUpdated={(updated) => {
                  if (updated?.main_image !== undefined) {
                    setMainImageUrl(updated.main_image)
                  }
                  if (updated?.images !== undefined) {
                    setGalleryImages(updated.images)
                  }
                }}
                disabled={isSubmitting}
              />
            ) : (
              <>
                {/* Section 1: Basic Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary border-b border-border pb-2">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prop-name" className="ps-label">
                    Property Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="prop-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (errors.name) setErrors((p) => ({ ...p, name: null }))
                    }}
                    placeholder="e.g. Sapphire Residency Villa"
                    maxLength={255}
                    disabled={isSubmitting}
                    className={`ps-input ${errors.name ? 'border-danger' : ''}`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-danger">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prop-category" className="ps-label">
                    Category <span className="text-danger">*</span>
                  </label>
                  <select
                    id="prop-category"
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(e.target.value)
                      if (errors.categoryId)
                        setErrors((p) => ({ ...p, categoryId: null }))
                    }}
                    disabled={isSubmitting}
                    className={`ps-input ${
                      errors.categoryId ? 'border-danger' : ''
                    }`}
                  >
                    <option value="">Select a category...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                        {!cat.status ? ' (Inactive)' : ''}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="mt-1 text-xs text-danger">
                      {errors.categoryId}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="prop-builder" className="ps-label">
                  Builder / Developer
                </label>
                <select
                  id="prop-builder"
                  value={builderId}
                  onChange={(e) => setBuilderId(e.target.value)}
                  disabled={isSubmitting}
                  className="ps-input"
                >
                  <option value="">No builder assigned</option>
                  {builders.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                      {b.status === false ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prop-short-desc" className="ps-label">
                  Short Description
                </label>
                <input
                  id="prop-short-desc"
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Brief one-line summary for admin listings"
                  disabled={isSubmitting}
                  className="ps-input"
                />
              </div>

              <div>
                <label htmlFor="prop-desc" className="ps-label">
                  Full Description
                </label>
                <RichTextEditor
                  id="prop-desc"
                  value={description}
                  onChange={setDescription}
                  placeholder="Detailed property overview, amenities, and highlights..."
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Section 2: Property Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary border-b border-border pb-2">
                Property Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="prop-location" className="ps-label">
                    Location
                  </label>
                  <input
                    id="prop-location"
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value)
                      if (errors.location)
                        setErrors((p) => ({ ...p, location: null }))
                    }}
                    placeholder="e.g. Whitefield, Bengaluru"
                    maxLength={255}
                    disabled={isSubmitting}
                    className={`ps-input ${
                      errors.location ? 'border-danger' : ''
                    }`}
                  />
                  {errors.location && (
                    <p className="mt-1 text-xs text-danger">
                      {errors.location}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="prop-price" className="ps-label">
                    Price (INR)
                  </label>
                  <input
                    id="prop-price"
                    type="number"
                    min="1"
                    step="any"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value)
                      if (errors.price)
                        setErrors((p) => ({ ...p, price: null }))
                    }}
                    placeholder="e.g. 12500000"
                    disabled={isSubmitting}
                    className={`ps-input font-mono ${
                      errors.price ? 'border-danger' : ''
                    }`}
                  />
                  {errors.price && (
                    <p className="mt-1 text-xs text-danger">{errors.price}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prop-status" className="ps-label">
                    Status
                  </label>
                  <select
                    id="prop-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    disabled={isSubmitting}
                    className="ps-input"
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="prop-city" className="ps-label">
                    City
                  </label>
                  <select
                    id="prop-city"
                    value={isCustomCity ? CUSTOM_CITY_VALUE : city}
                    onChange={(e) => {
                      const selected = e.target.value
                      if (selected === CUSTOM_CITY_VALUE) {
                        setIsCustomCity(true)
                        if (PROPERTY_CITIES.includes(city)) {
                          setCity('')
                        }
                      } else {
                        setIsCustomCity(false)
                        setCity(normalizePropertyCity(selected))
                      }
                    }}
                    disabled={isSubmitting}
                    className="ps-input"
                  >
                    <option value="">Select a city</option>
                    {PROPERTY_CITIES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                    <option value={CUSTOM_CITY_VALUE}>
                      Other (Enter custom city)
                    </option>
                  </select>
                  {isCustomCity && (
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter custom city name"
                      maxLength={100}
                      disabled={isSubmitting}
                      aria-label="Custom city name"
                      className="ps-input mt-2"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="prop-price-label" className="ps-label">
                    Display Price Label
                  </label>
                  <input
                    id="prop-price-label"
                    type="text"
                    value={priceLabel}
                    onChange={(e) => setPriceLabel(e.target.value)}
                    placeholder="e.g. ₹1.15 Cr onwards"
                    maxLength={100}
                    disabled={isSubmitting}
                    className="ps-input"
                  />
                </div>

                <div>
                  <label htmlFor="prop-rera" className="ps-label">
                    RERA ID
                  </label>
                  <input
                    id="prop-rera"
                    type="text"
                    value={reraId}
                    onChange={(e) => setReraId(e.target.value)}
                    placeholder="e.g. PRM/KA/RERA/..."
                    maxLength={100}
                    disabled={isSubmitting}
                    className="ps-input font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prop-possession" className="ps-label">
                    Possession
                  </label>
                  <input
                    id="prop-possession"
                    type="text"
                    value={possession}
                    onChange={(e) => setPossession(e.target.value)}
                    placeholder="e.g. December 2027"
                    maxLength={100}
                    disabled={isSubmitting}
                    className="ps-input"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-sm bg-surface-secondary border border-border">
                <div className="flex items-center gap-2.5">
                  <Star
                    size={16}
                    className={
                      isFeatured ? 'text-accent fill-accent' : 'text-text-secondary'
                    }
                  />
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Featured Property
                    </p>
                    <p className="text-xs text-text-secondary">
                      Highlight this property in featured collections.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isFeatured}
                  onClick={() => setIsFeatured((prev) => !prev)}
                  disabled={isSubmitting}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring ${
                    isFeatured ? 'bg-primary' : 'bg-border'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-150 ${
                      isFeatured ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Section 3: Dynamic Property Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Dynamic Property Details
                  </h3>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Add custom specifications (e.g. Bedrooms, Property Area,
                    Facing, Parking).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddDetailRow}
                  disabled={isSubmitting}
                  className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
                >
                  <Plus size={14} />
                  Add Detail
                </button>
              </div>

              {errors.details && (
                <p className="text-xs text-danger">{errors.details}</p>
              )}

              {details.length === 0 ? (
                <div className="p-4 rounded-sm bg-surface-secondary border border-dashed border-border text-center text-xs text-text-secondary">
                  No custom specifications added yet. Click &ldquo;Add
                  Detail&rdquo; to include property attributes.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {details.map((row, index) => (
                    <div
                      key={row.keyId}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2.5 items-center"
                    >
                      <input
                        type="text"
                        value={row.detail_name}
                        onChange={(e) =>
                          handleDetailChange(
                            row.keyId,
                            'detail_name',
                            e.target.value,
                          )
                        }
                        placeholder="Attribute name (e.g. Bedrooms)"
                        maxLength={150}
                        disabled={isSubmitting}
                        aria-label={`Detail ${index + 1} name`}
                        className="ps-input"
                      />
                      <input
                        type="text"
                        value={row.detail_value}
                        onChange={(e) =>
                          handleDetailChange(
                            row.keyId,
                            'detail_value',
                            e.target.value,
                          )
                        }
                        placeholder="Value (e.g. 4 BHK)"
                        disabled={isSubmitting}
                        aria-label={`Detail ${index + 1} value`}
                        className="ps-input"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDetailRow(row.keyId)}
                        disabled={isSubmitting}
                        aria-label={`Remove detail row ${index + 1}`}
                        title="Remove row"
                        className="inline-flex items-center justify-center h-10 w-10 rounded-sm border border-border bg-surface text-danger hover:bg-danger-soft cursor-pointer transition-colors duration-150"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
              </>
            )}
          </form>
        )}

        {/* Sticky Footer */}
        {!loadingInitial && !loadError && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-5 py-3.5 border-t border-border bg-surface shrink-0">
            <div>
              {activeTab === 'details' ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('images')}
                  disabled={isSubmitting}
                  className="ps-btn ps-btn-secondary"
                >
                  <ImageIcon size={15} />
                  Add / Manage Images
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  disabled={isSubmitting}
                  className="ps-btn ps-btn-secondary"
                >
                  Back to Details
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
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
                form="property-form"
                disabled={isSubmitting}
                className="ps-btn ps-btn-primary"
              >
                {isSubmitting
                  ? isEdit
                    ? 'Saving...'
                    : 'Creating...'
                  : isEdit
                    ? 'Save Changes'
                    : 'Create Property'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
