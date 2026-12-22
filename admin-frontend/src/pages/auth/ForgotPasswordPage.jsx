import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react'
import { forgotPassword } from '../../../services/api.js'
import { AuthLayout } from './AuthLayout.jsx'

export function ForgotPasswordPage({ initialEmail = '', onOtpSent, onNavigate }) {
  const [email, setEmail] = useState(initialEmail)
  const [cooldown, setCooldown] = useState(0)
  const [fieldError, setFieldError] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  async function handleSubmit(event) {
    event.preventDefault()
    setFieldError('')
    setError('')
    setSuccess('')

    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFieldError('Please enter a valid registered email address.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await forgotPassword({ email: trimmedEmail })
      setSuccess(
        res?.message ||
          'A 6-digit verification code has been sent to your registered email address.',
      )
      setCooldown(60)
      onOtpSent?.(trimmedEmail)
    } catch (err) {
      if (err?.status === 404) {
        setFieldError(
          err?.message || 'No authorized account found with this email address.',
        )
      } else if (err?.status === 503 || err?.status >= 500) {
        setError('Unable to send verification code. Please try again later.')
      } else {
        setError(err?.message || 'Unable to send verification code.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your registered email address to receive a 6-digit verification code."
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-danger-soft border border-danger/30 text-danger text-xs"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-success-soft border border-success/30 text-success text-xs"
        >
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="forgot-email" className="ps-label">
            Registered Email Address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
            />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldError) setFieldError('')
              }}
              disabled={isSubmitting}
              className={`ps-input pl-9 ${
                fieldError ? 'border-danger focus:border-danger' : ''
              }`}
              required
            />
          </div>
          {fieldError && (
            <p role="alert" className="text-xs text-danger mt-1.5 font-medium">
              {fieldError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || cooldown > 0}
          className="ps-btn ps-btn-primary w-full h-10"
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-text-on-primary border-t-transparent animate-spin" />
              <span>Sending OTP...</span>
            </>
          ) : cooldown > 0 ? (
            <span>Resend available in {cooldown}s</span>
          ) : (
            <>
              <Send size={15} />
              <span>Send OTP</span>
            </>
          )}
        </button>
      </form>

      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => onNavigate?.('login')}
          className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Sign In</span>
        </button>
        {success && (
          <button
            type="button"
            onClick={() => onNavigate?.('verify-otp')}
            className="font-medium text-primary hover:underline cursor-pointer"
          >
            Enter Verification Code
          </button>
        )}
      </div>
    </AuthLayout>
  )
}
