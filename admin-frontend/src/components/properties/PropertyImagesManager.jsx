import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import {
  deleteProjectGalleryImage,
  setProjectMainImage,
  updateProjectImageOrder,
  uploadProjectGalleryImages,
  uploadSingleImage,
} from '../../../services/api.js'
import { useToast } from '../ui/toastContext.js'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const MAX_BATCH_FILES = 10
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
])
const ALLOWED_EXT_REGEX = /\.(jpe?g|png|webp)$/i

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function validateImageFile(file) {
  if (!file) return 'No file selected.'
  const validExt = ALLOWED_EXT_REGEX.test(file.name)
  const validType = !file.type || ALLOWED_TYPES.has(file.type.toLowerCase())
  if (!validExt || !validType) {
    return `"${file.name}" is not supported. Allowed: JPG, JPEG, PNG, WEBP.`
  }
  if (file.size === 0) {
    return `"${file.name}" is empty.`
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB maximum file size.`
  }
  return null
}

export function PropertyImagesManager({
  mode = 'create',
  projectId = null,
  mainImageUrl = null,
  galleryImages = [],
  queuedMainFile = null,
  queuedGalleryFiles = [],
  onQueueMainFile,
  onQueueGalleryFiles,
  onProjectUpdated,
  disabled = false,
}) {
  const toast = useToast()
  const mainInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  const isEdit = mode === 'edit' && Boolean(projectId)

  // Local preview URLs for queued files (create mode or staged gallery)
  const [stagedMain, setStagedMain] = useState(null) // { file, previewUrl }
  const [stagedGallery, setStagedGallery] = useState([]) // [{ id, file, previewUrl }]
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState(null)

  // Async operation states for Edit mode
  const [uploadingMain, setUploadingMain] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [busyImageId, setBusyImageId] = useState(null)

  const previewUrlsRef = useRef(new Set())

  useEffect(() => {
    const urls = previewUrlsRef.current
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  function createPreview(file) {
    const url = URL.createObjectURL(file)
    previewUrlsRef.current.add(url)
    return url
  }

  function revokePreview(url) {
    if (!url) return
    URL.revokeObjectURL(url)
    previewUrlsRef.current.delete(url)
  }

  async function handleMainFileSelect(fileList) {
    const file = fileList?.[0]
    if (!file) return

    const err = validateImageFile(file)
    if (err) {
      setValidationError(err)
      return
    }
    setValidationError(null)

    if (!isEdit) {
      if (stagedMain?.previewUrl) revokePreview(stagedMain.previewUrl)
      const previewUrl = createPreview(file)
      setStagedMain({ file, previewUrl })
      onQueueMainFile?.(file)
      return
    }

    // Edit mode: upload immediately and set as main image
    setUploadingMain(true)
    try {
      const uploadRes = await uploadSingleImage(file)
      const { secure_url, public_id } = uploadRes.data
      const updatedProject = await setProjectMainImage(projectId, {
        secure_url,
        public_id,
      })
      toast.success('Main property image updated.')
      onProjectUpdated?.(updatedProject)
    } catch (uploadErr) {
      toast.error(uploadErr?.message || 'Failed to upload main image.')
    } finally {
      setUploadingMain(false)
      if (mainInputRef.current) mainInputRef.current.value = ''
    }
  }

  function handleClearQueuedMain() {
    if (stagedMain?.previewUrl) revokePreview(stagedMain.previewUrl)
    setStagedMain(null)
    onQueueMainFile?.(null)
    if (mainInputRef.current) mainInputRef.current.value = ''
  }

  function handleStageGalleryFiles(fileList) {
    const incoming = Array.from(fileList || [])
    if (incoming.length === 0) return

    const currentCount = isEdit
      ? stagedGallery.length
      : queuedGalleryFiles.length

    if (currentCount + incoming.length > MAX_BATCH_FILES) {
      setValidationError(
        `You can stage up to ${MAX_BATCH_FILES} gallery images per upload batch.`,
      )
      return
    }

    const nextEntries = []
    for (const file of incoming) {
      const err = validateImageFile(file)
      if (err) {
        setValidationError(err)
        return
      }
      nextEntries.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: createPreview(file),
      })
    }

    setValidationError(null)
    const updated = [...stagedGallery, ...nextEntries]
    setStagedGallery(updated)
    if (!isEdit) {
      onQueueGalleryFiles?.(updated.map((item) => item.file))
    }
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  function handleRemoveStagedGallery(entryId) {
    const target = stagedGallery.find((item) => item.id === entryId)
    if (target?.previewUrl) revokePreview(target.previewUrl)
    const updated = stagedGallery.filter((item) => item.id !== entryId)
    setStagedGallery(updated)
    if (!isEdit) {
      onQueueGalleryFiles?.(updated.map((item) => item.file))
    }
  }

  async function handleUploadStagedGallery() {
    if (!isEdit || stagedGallery.length === 0 || uploadingGallery) return
    setUploadingGallery(true)
    setValidationError(null)

    try {
      const files = stagedGallery.map((entry) => entry.file)
      const res = await uploadProjectGalleryImages(projectId, files)

      stagedGallery.forEach((entry) => revokePreview(entry.previewUrl))
      setStagedGallery([])

      if (res.failed && res.failed.length > 0) {
        toast.error(res.message || 'Some gallery images failed to upload.')
      } else {
        toast.success(
          `Uploaded ${res.data?.length || files.length} gallery image(s).`,
        )
      }

      const nextImages = [...galleryImages, ...(res.data || [])].sort(
        (a, b) => a.display_order - b.display_order || a.id - b.id,
      )
      onProjectUpdated?.({ images: nextImages })
    } catch (err) {
      toast.error(err?.message || 'Failed to upload gallery images.')
    } finally {
      setUploadingGallery(false)
    }
  }

  async function handleSetGalleryAsMain(image) {
    if (!isEdit || busyImageId !== null) return
    setBusyImageId(image.id)
    try {
      const updatedProject = await setProjectMainImage(projectId, {
        image_id: image.id,
      })
      toast.success('Selected gallery image as main property image.')
      onProjectUpdated?.(updatedProject)
    } catch (err) {
      toast.error(err?.message || 'Unable to set main image.')
    } finally {
      setBusyImageId(null)
    }
  }

  async function handleDeleteGalleryImage(image) {
    if (!isEdit || busyImageId !== null) return
    setBusyImageId(image.id)
    try {
      const res = await deleteProjectGalleryImage(projectId, image.id)
      if (res.cloudinary_cleanup?.status === 'failed') {
        toast.error(res.message)
      } else {
        toast.success('Gallery image deleted.')
      }
      onProjectUpdated?.({
        images: galleryImages.filter((item) => item.id !== image.id),
      })
    } catch (err) {
      toast.error(err?.message || 'Unable to delete gallery image.')
    } finally {
      setBusyImageId(null)
    }
  }

  async function handleMoveImage(index, direction) {
    const targetIndex = index + direction
    if (
      !isEdit ||
      busyImageId !== null ||
      targetIndex < 0 ||
      targetIndex >= galleryImages.length
    ) {
      return
    }

    const current = galleryImages[index]
    const neighbor = galleryImages[targetIndex]
    setBusyImageId(current.id)

    try {
      const currentOrder = current.display_order
      const neighborOrder =
        neighbor.display_order === currentOrder
          ? currentOrder + direction
          : neighbor.display_order

      await Promise.all([
        updateProjectImageOrder(projectId, current.id, neighborOrder),
        updateProjectImageOrder(projectId, neighbor.id, currentOrder),
      ])

      const reordered = [...galleryImages]
      reordered[index] = { ...neighbor, display_order: currentOrder }
      reordered[targetIndex] = { ...current, display_order: neighborOrder }
      onProjectUpdated?.({ images: reordered })
      toast.success('Updated image order.')
    } catch (err) {
      toast.error(err?.message || 'Unable to reorder images.')
    } finally {
      setBusyImageId(null)
    }
  }

  const effectiveQueuedMain = stagedMain || (queuedMainFile ? { file: queuedMainFile, previewUrl: null } : null)

  return (
    <div className="space-y-6">
      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-danger-soft text-danger text-xs"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Main Property Image Section */}
      <section className="space-y-3">
        <div className="border-b border-border pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Main Property Image
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            JPG, JPEG, PNG, or WEBP up to 5 MB.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-md bg-surface-secondary border border-border">
          <div className="w-28 h-24 rounded-sm bg-surface border border-border overflow-hidden flex items-center justify-center shrink-0">
            {effectiveQueuedMain?.previewUrl ? (
              <img
                src={effectiveQueuedMain.previewUrl}
                alt="Selected main preview"
                className="w-full h-full object-cover"
              />
            ) : mainImageUrl ? (
              <img
                src={mainImageUrl}
                alt="Current main property"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon size={24} className="text-text-secondary" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            {effectiveQueuedMain ? (
              <div className="text-xs">
                <p className="font-medium text-text-primary truncate">
                  {effectiveQueuedMain.file.name}
                </p>
                <p className="font-mono text-text-secondary">
                  {formatFileSize(effectiveQueuedMain.file.size)} · Ready to
                  upload on create
                </p>
              </div>
            ) : mainImageUrl ? (
              <p className="text-xs text-text-secondary">
                Current main image is active. Upload a new file to replace it or
                choose any gallery image below.
              </p>
            ) : (
              <p className="text-xs text-text-secondary">
                No main image set yet.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={mainInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(e) => handleMainFileSelect(e.target.files)}
                disabled={disabled || uploadingMain}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => mainInputRef.current?.click()}
                disabled={disabled || uploadingMain}
                className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
              >
                {uploadingMain ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud size={13} />
                    {mainImageUrl || effectiveQueuedMain
                      ? 'Replace Main Image'
                      : 'Upload Main Image'}
                  </>
                )}
              </button>

              {!isEdit && effectiveQueuedMain && (
                <button
                  type="button"
                  onClick={handleClearQueuedMain}
                  disabled={disabled}
                  className="ps-btn ps-btn-secondary h-8 px-2.5 text-xs text-danger"
                >
                  <X size={13} />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Images Upload & Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Gallery Images
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Drag and drop or select up to 10 images (JPG, PNG, WEBP, max 5 MB
              each).
            </p>
          </div>
          {isEdit && stagedGallery.length > 0 && (
            <button
              type="button"
              onClick={handleUploadStagedGallery}
              disabled={disabled || uploadingGallery}
              className="ps-btn ps-btn-primary h-8 px-3 text-xs"
            >
              {uploadingGallery ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud size={13} />
                  Upload {stagedGallery.length} Image
                  {stagedGallery.length > 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            if (!disabled) handleStageGalleryFiles(e.dataTransfer.files)
          }}
          className={`flex flex-col items-center justify-center gap-2 p-5 rounded-md border border-dashed text-center transition-colors duration-150 ${
            isDragging
              ? 'border-primary bg-primary-soft/50'
              : 'border-border bg-surface-secondary'
          }`}
        >
          <UploadCloud size={22} className="text-primary" />
          <div className="text-xs text-text-secondary">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={disabled || uploadingGallery}
              className="font-medium text-primary hover:text-primary-hover underline underline-offset-2 cursor-pointer"
            >
              Choose gallery files
            </button>{' '}
            or drag and drop here
          </div>
          <input
            ref={galleryInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(e) => handleStageGalleryFiles(e.target.files)}
            disabled={disabled || uploadingGallery}
            className="hidden"
          />
        </div>

        {/* Staged Previews Before Upload */}
        {stagedGallery.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-text-primary">
              Queued for upload ({stagedGallery.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {stagedGallery.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-sm border border-border bg-surface overflow-hidden"
                >
                  <div className="relative h-24 bg-surface-secondary">
                    <img
                      src={entry.previewUrl}
                      alt={entry.file.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveStagedGallery(entry.id)}
                      disabled={disabled || uploadingGallery}
                      aria-label={`Remove ${entry.file.name}`}
                      className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-surface/90 text-danger border border-border cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <div className="p-2 text-[11px]">
                    <p className="font-medium text-text-primary truncate">
                      {entry.file.name}
                    </p>
                    <p className="font-mono text-text-secondary">
                      {formatFileSize(entry.file.size)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Existing Uploaded Gallery Grid (Edit Mode) */}
        {isEdit && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-text-primary">
              Uploaded Gallery ({galleryImages.length})
            </p>

            {galleryImages.length === 0 ? (
              <p className="text-xs text-text-secondary p-4 rounded-sm bg-surface-secondary border border-border text-center">
                No gallery images uploaded for this property yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {galleryImages.map((image, index) => {
                  const isMain = mainImageUrl === image.image
                  const isBusy = busyImageId === image.id

                  return (
                    <div
                      key={image.id}
                      className="rounded-md border border-border bg-surface overflow-hidden flex flex-col"
                    >
                      <div className="relative h-32 bg-surface-secondary">
                        <img
                          src={image.image}
                          alt={`Property gallery ${index + 1}`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        {isMain && (
                          <span className="absolute top-2 left-2 ps-badge bg-primary text-text-on-primary shadow-sm">
                            <Star size={10} className="fill-current" />
                            Main
                          </span>
                        )}
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-sm bg-surface/90 border border-border font-mono text-[10px] text-text-primary">
                          #{index + 1}
                        </span>
                      </div>

                      <div className="p-2 flex items-center justify-between gap-1 border-t border-border bg-surface-secondary">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveImage(index, -1)}
                            disabled={index === 0 || isBusy || disabled}
                            title="Move earlier"
                            aria-label="Move image earlier"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-sm border border-border bg-surface text-text-secondary hover:text-text-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveImage(index, 1)}
                            disabled={
                              index === galleryImages.length - 1 ||
                              isBusy ||
                              disabled
                            }
                            title="Move later"
                            aria-label="Move image later"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-sm border border-border bg-surface text-text-secondary hover:text-text-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown size={13} />
                          </button>
                        </div>

                        <div className="inline-flex items-center gap-1">
                          {!isMain && (
                            <button
                              type="button"
                              onClick={() => handleSetGalleryAsMain(image)}
                              disabled={isBusy || disabled}
                              title="Set as main image"
                              className="inline-flex items-center gap-1 h-7 px-2 rounded-sm border border-border bg-surface text-[11px] font-medium text-primary hover:bg-primary-soft disabled:opacity-50 cursor-pointer"
                            >
                              <Star size={11} />
                              Set Main
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryImage(image)}
                            disabled={isBusy || disabled}
                            title="Delete gallery image"
                            aria-label="Delete gallery image"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-sm border border-border bg-surface text-danger hover:bg-danger-soft disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Trash2 size={12} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
