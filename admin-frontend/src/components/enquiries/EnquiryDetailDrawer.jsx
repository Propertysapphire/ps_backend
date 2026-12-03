import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Building2,
  Calendar,
  FolderTree,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
  X,
} from 'lucide-react'
import { getEnquiryById, updateEnquiryStatus } from '../../../services/api.js'
import { ENQUIRY_STATUSES } from '../../utils/enquiryConstants.js'
import {
  formatDate,
  formatIndianPhone,
  parseEnquiryFields,
} from '../../utils/formatters.js'
import { StatusBadge } from '../dashboard/StatusBadge.jsx'
import { useToast } from '../ui/toastContext.js'

export function EnquiryDetailDrawer({
  enquiryId,
  onClose,
  onStatusUpdated,
  onDeleteRequest,
}) {
  const toast = useToast()

  const [state, setState] = useState({
    loading: true,
    error: null,
    enquiry: null,
  })
  const [selectedStatus, setSelectedStatus] = useState('')
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      try {
        const data = await getEnquiryById(enquiryId, { signal })
        if (signal.aborted) return
        setState({ loading: false, error: null, enquiry: data })
        setSelectedStatus(data.status || 'New')
      } catch (err) {
        if (signal.aborted) return
        setState({
          loading: false,
          error: err?.message || 'Unable to load enquiry details.',
          enquiry: null,
        })
      }
    }

    load()
    return () => controller.abort()
  }, [enquiryId])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !updating) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [updating, onClose])

  async function handleStatusSubmit(event) {
    event.preventDefault()
    if (!state.enquiry || updating || selectedStatus === state.enquiry.status) {
      return
    }

    setUpdating(true)
    try {
      const updated = await updateEnquiryStatus(enquiryId, selectedStatus)
      setState((prev) => ({ ...prev, enquiry: updated }))
      setSelectedStatus(updated.status)
      toast.success(`Enquiry status updated to "${updated.status}".`)
      onStatusUpdated?.(updated)
    } catch (err) {
      toast.error(err?.message || 'Failed to update enquiry status.')
    } finally {
      setUpdating(false)
    }
  }

  const enquiry = state.enquiry
  const parsedEnquiry = parseEnquiryFields(enquiry)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!updating) onClose()
        }}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150"
      />

      <aside className="relative z-10 w-full max-w-lg h-full flex flex-col bg-surface border-l border-border shadow-md">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div className="min-w-0">
            <h2
              id="enquiry-drawer-title"
              className="font-heading text-lg font-semibold text-text-primary truncate"
            >
              Enquiry Details
            </h2>
            {enquiry && (
              <p className="font-mono text-xs text-text-secondary mt-0.5">
                Enquiry #{enquiry.id}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            aria-label="Close drawer"
            className="p-1.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer disabled:opacity-50 transition-colors duration-150"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {state.loading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-20 w-full rounded-sm bg-surface-secondary animate-pulse" />
              <div className="h-28 w-full rounded-sm bg-surface-secondary animate-pulse" />
              <div className="h-20 w-full rounded-sm bg-surface-secondary animate-pulse" />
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
            <div className="space-y-6">
              {/* Customer Header Card */}
              <div className="p-4 rounded-md bg-surface-secondary border border-border space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-primary-soft text-primary shrink-0">
                      <User size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-base font-semibold text-text-primary truncate">
                        {enquiry.customer_name}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs text-text-secondary font-mono">
                        <Calendar size={12} />
                        Submitted {formatDate(enquiry.created_at)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={enquiry.status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-border text-xs">
                  <div className="flex items-center gap-2 text-text-primary min-w-0">
                    <Mail size={14} className="text-text-secondary shrink-0" />
                    <span className="truncate">{enquiry.email}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-text-primary">
                    <Phone size={14} className="text-text-secondary shrink-0" />
                    <span>{formatIndianPhone(enquiry.phone)}</span>
                  </div>
                </div>
              </div>

              {/* Property & Location Details (All 7 Enquiry Fields) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-sm bg-surface-secondary border border-border">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                    <FolderTree size={12} className="text-primary" />
                    Category
                  </p>
                  <p className="mt-1 text-xs font-medium text-text-primary">
                    {parsedEnquiry.propertyCategory}
                  </p>
                </div>

                <div className="p-3 rounded-sm bg-surface-secondary border border-border">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                    <MapPin size={12} className="text-primary" />
                    Preferred Location
                  </p>
                  <p className="mt-1 text-xs font-medium text-text-primary">
                    {parsedEnquiry.preferredLocation}
                  </p>
                </div>

                <div className="p-3 rounded-sm bg-surface-secondary border border-border">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                    <Building2 size={12} className="text-primary" />
                    Property Name
                  </p>
                  <p className="mt-1 text-xs font-medium text-text-primary">
                    {parsedEnquiry.propertyName}
                  </p>
                </div>
              </div>

              {/* Full Message */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
                  Customer Message
                </h3>
                <div className="p-4 rounded-sm bg-surface-secondary border border-border text-sm text-text-primary whitespace-pre-line min-h-24">
                  {parsedEnquiry.message || 'No message provided.'}
                </div>
              </div>

              {/* Status Update Form */}
              <form
                onSubmit={handleStatusSubmit}
                className="p-4 rounded-md bg-surface-secondary border border-border space-y-3"
              >
                <label htmlFor="enquiry-status-select" className="ps-label mb-0">
                  Update Enquiry Status
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <select
                    id="enquiry-status-select"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    disabled={updating}
                    className="ps-input flex-1"
                  >
                    {ENQUIRY_STATUSES.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={
                      updating || selectedStatus === enquiry.status
                    }
                    className="ps-btn ps-btn-primary shrink-0"
                  >
                    {updating ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Updating...
                      </>
                    ) : (
                      'Update Status'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2.5 px-5 py-3.5 border-t border-border shrink-0">
          {enquiry && onDeleteRequest ? (
            <button
              type="button"
              onClick={() => onDeleteRequest(enquiry)}
              disabled={updating}
              className="ps-btn ps-btn-secondary text-danger hover:bg-danger-soft"
            >
              <Trash2 size={14} />
              Delete Enquiry
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="ps-btn ps-btn-secondary"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  )
}
