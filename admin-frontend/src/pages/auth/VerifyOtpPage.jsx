import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, RefreshCw } from 'lucide-react'
import { forgotPassword, verifyPasswordResetOtp } from '../../../services/api.js'
import { AuthLayout } from './AuthLayout.jsx'

export function VerifyOtpPage({ email = '', onOtpVerified, onNavigate }) {
  const [otp, setOtp] = useState('')
  const [cooldown, setCooldown] = useState(60)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    if (!email) {
      onNavigate?.('forgot-password')
    }
  }, [email, onNavigate])

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')

    const cleanOtp = otp.replace(/\D/g, '')
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit verification code.')
      return
    }

    setIsSubmitting(true)
    try {
      await verifyPasswordResetOtp({ email, otp: cleanOtp })
      onOtpVerified?.(cleanOtp)
    } catch (err) {
      setError(err?.message || 'Invalid or expired OTP.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResend() {
    if (cooldown > 0 || !email) return
    setError('')
    setInfo('')
    setIsResending(true)
    try {
      await forgotPassword({ email })
      setInfo('A new 6-digit verification code has been sent if your account is active.')
      setCooldown(60)
    } catch (err) {
      setError(err?.message || 'Unable to resend OTP right now.')
    } finally {
      setIsResending(false)
    }
  }

  if (!email) return null

  return (
    <AuthLayout
      title="Verify OTP"
      subtitle={`Enter the 6-digit verification code sent to ${email}. Codes expire in 5 minutes.`}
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

      {info && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3 rounded-sm bg-success-soft border border-success/30 text-success text-xs"
        >
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="otp-input" className="ps-label">
            6-Digit Verification Code
          </label>
          <div className="relative">
            <KeyRound
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
            />
            <input
              id="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={isSubmitting}
              className="ps-input pl-9 font-mono tracking-[0.35em] text-center text-base font-semibold"
              required
            />
          </div>
          <p className="text-[11px] text-text-secondary mt-1.5">
            Valid for 5 minutes. Maximum 5 verification attempts per code.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="ps-btn ps-btn-primary w-full h-10"
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-text-on-primary border-t-transparent animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            <span>Verify OTP</span>
          )}
        </button>
      </form>

      <div className="pt-2 border-t border-border flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => onNavigate?.('forgot-password')}
          className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Change Email</span>
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || isResending}
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <RefreshCw size={13} className={isResending ? 'animate-spin' : ''} />
          <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}</span>
        </button>
      </div>
    </AuthLayout>
  )
}
