import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import {
  fetchCategories,
  fetchProjects,
  submitEnquiry,
} from '../../../services/api.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/

function normalizeIndianPhone(value) {
  let digits = value.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1)
  }
  return digits
}

export function PublicEnquiryForm({ onSuccess }) {
  const [categories, setCategories] = useState([])
  const [projects, setProjects] = useState([])
  const [loadingOptions, setLoadingOptions] = useState(true)

  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [propertyCategory, setPropertyCategory] = useState('')
  const [preferredLocation, setPreferredLocation] = useState('')
  const [propertyName, setPropertyName] = useState('')
  const [message, setMessage] = useState('')

  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadDropdowns() {
      const [catRes, projRes] = await Promise.allSettled([
        fetchCategories({ skip: 0, limit: 100, status: true }, { signal }),
        fetchProjects({ skip: 0, limit: 100, sortBy: 'newest' }, { signal }),
      ])

      if (signal.aborted) return

      if (catRes.status === 'fulfilled') {
        setCategories(catRes.value.items || [])
      }
      if (projRes.status === 'fulfilled') {
        setProjects(projRes.value.items || [])
      }
      setLoadingOptions(false)
    }

    loadDropdowns()
    return () => controller.abort()
  }, [])

  function validate() {
    const nextErrors = {}

    if (!customerName.trim()) {
      nextErrors.customerName = 'Full name is required.'
    }

    const cleanedEmail = email.trim()
    if (!cleanedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(cleanedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    const normalizedPhone = normalizeIndianPhone(phone)
    if (!phone.trim()) {
      nextErrors.phone = 'Phone number is required.'
    } else if (!INDIAN_MOBILE_REGEX.test(normalizedPhone)) {
      nextErrors.phone =
        'Enter a valid 10-digit Indian mobile number (starting with 6-9).'
    }

    if (!propertyCategory) {
      nextErrors.propertyCategory = 'Please select a property category.'
    }

    if (!preferredLocation.trim()) {
      nextErrors.preferredLocation = 'Preferred location is required.'
    }

    if (!propertyName) {
      nextErrors.propertyName = 'Please select a property name.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return
    if (!validate()) return

    setSubmitError(null)
    setSubmitted(false)
    setIsSubmitting(true)

    try {
      const created = await submitEnquiry({
        customer_name: customerName.trim(),
        email: email.trim().toLowerCase(),
        phone: normalizeIndianPhone(phone),
        property_category: propertyCategory,
        preferred_location: preferredLocation.trim(),
        property_name: propertyName,
        message: message.trim() || null,
      })

      setCustomerName('')
      setEmail('')
      setPhone('')
      setPropertyCategory('')
      setPreferredLocation('')
      setPropertyName('')
      setMessage('')
      setSubmitted(true)
      onSuccess?.(created)
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit enquiry.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="ps-card space-y-4"
      noValidate
    >
      <div>
        <h2 className="font-heading text-lg font-semibold text-text-primary">
          Property Enquiry
        </h2>
        <p className="text-xs text-text-secondary mt-0.5">
          Submit your requirements and our team will get back to you.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-danger-soft text-danger text-xs"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {submitted && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-success-soft text-success text-xs"
        >
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>Your enquiry has been submitted successfully.</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-full-name" className="ps-label">
            Full Name <span className="text-danger">*</span>
          </label>
          <input
            id="enq-full-name"
            type="text"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value)
              if (errors.customerName)
                setErrors((p) => ({ ...p, customerName: null }))
            }}
            placeholder="Enter your full name"
            maxLength={150}
            disabled={isSubmitting}
            className={`ps-input ${errors.customerName ? 'border-danger' : ''}`}
          />
          {errors.customerName && (
            <p className="mt-1 text-xs text-danger">{errors.customerName}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-email" className="ps-label">
            Email Address <span className="text-danger">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((p) => ({ ...p, email: null }))
            }}
            placeholder="you@example.com"
            maxLength={255}
            disabled={isSubmitting}
            className={`ps-input ${errors.email ? 'border-danger' : ''}`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-danger">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-phone" className="ps-label">
            Phone Number <span className="text-danger">*</span>
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3 h-10 rounded-l-sm border border-r-0 border-border bg-surface-secondary font-mono text-xs text-text-secondary">
              +91
            </span>
            <input
              id="enq-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (errors.phone) setErrors((p) => ({ ...p, phone: null }))
              }}
              placeholder="9876543210"
              maxLength={15}
              disabled={isSubmitting}
              className={`ps-input rounded-l-none font-mono ${
                errors.phone ? 'border-danger' : ''
              }`}
            />
          </div>
          {errors.phone && (
            <p className="mt-1 text-xs text-danger">{errors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-location" className="ps-label">
            Preferred Location <span className="text-danger">*</span>
          </label>
          <input
            id="enq-location"
            type="text"
            value={preferredLocation}
            onChange={(e) => {
              setPreferredLocation(e.target.value)
              if (errors.preferredLocation)
                setErrors((p) => ({ ...p, preferredLocation: null }))
            }}
            placeholder="e.g. Whitefield, Bengaluru"
            maxLength={255}
            disabled={isSubmitting}
            className={`ps-input ${
              errors.preferredLocation ? 'border-danger' : ''
            }`}
          />
          {errors.preferredLocation && (
            <p className="mt-1 text-xs text-danger">
              {errors.preferredLocation}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-category" className="ps-label">
            Property Category <span className="text-danger">*</span>
          </label>
          <select
            id="enq-category"
            value={propertyCategory}
            onChange={(e) => {
              setPropertyCategory(e.target.value)
              if (errors.propertyCategory)
                setErrors((p) => ({ ...p, propertyCategory: null }))
            }}
            disabled={isSubmitting || loadingOptions}
            className={`ps-input ${
              errors.propertyCategory ? 'border-danger' : ''
            }`}
          >
            <option value="">
              {loadingOptions ? 'Loading categories...' : 'Select a category...'}
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.propertyCategory && (
            <p className="mt-1 text-xs text-danger">
              {errors.propertyCategory}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-property" className="ps-label">
            Property Name <span className="text-danger">*</span>
          </label>
          <select
            id="enq-property"
            value={propertyName}
            onChange={(e) => {
              setPropertyName(e.target.value)
              if (errors.propertyName)
                setErrors((p) => ({ ...p, propertyName: null }))
            }}
            disabled={isSubmitting || loadingOptions}
            className={`ps-input ${errors.propertyName ? 'border-danger' : ''}`}
          >
            <option value="">
              {loadingOptions ? 'Loading properties...' : 'Select a property...'}
            </option>
            {projects.map((proj) => (
              <option key={proj.id} value={proj.name}>
                {proj.name}
              </option>
            ))}
          </select>
          {errors.propertyName && (
            <p className="mt-1 text-xs text-danger">{errors.propertyName}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="ps-label">
          Enquiry Message &amp; Requirements{' '}
          <span className="text-text-secondary font-normal">(Optional)</span>
        </label>
        <textarea
          id="enq-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your budget, preferred configuration, or site visit availability..."
          maxLength={2000}
          disabled={isSubmitting}
          className="w-full p-3 bg-surface text-text-primary border border-border rounded-sm text-sm placeholder:text-text-secondary transition-colors duration-150 focus:outline-none focus:border-primary focus:ring-3 focus:ring-focus-ring"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="ps-btn ps-btn-primary"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Submitting...
            </>
          ) : (
            'Submit Enquiry'
          )}
        </button>
      </div>
    </form>
  )
}
