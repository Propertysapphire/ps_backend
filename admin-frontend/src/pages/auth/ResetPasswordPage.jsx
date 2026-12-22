import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { resetPasswordWithOtp } from '../../../services/api.js'
import { AuthLayout } from './AuthLayout.jsx'

function getPasswordChecks(password) {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /\d/.test(password) },
    { label: 'One special character', met: /[^A-Za-z0-9]/.test(password) },
  ]
}

export function ResetPasswordPage({ email = '', otp = '', onResetSuccess, onNavigate }) {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!email || !otp) {
      onNavigate?.('forgot-password')
    }
  }, [email, otp, onNavigate])

  const checks = useMemo(() => getPasswordChecks(newPassword), [newPassword])
  const allChecksMet = checks.every((item) => item.met)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!allChecksMet) {
      setError('Please satisfy all password strength requirements.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await resetPasswordWithOtp({
        email,
        otp,
        newPassword,
        confirmPassword,
      })
      setSuccess(res?.message || 'Password reset successfully.')
      setTimeout(() => {
        onResetSuccess?.()
      }, 1200)
    } catch (err) {
      setError(err?.message || 'Unable to reset password.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!email || !otp) return null

  return (
    <AuthLayout
      title="Reset Password"
      subtitle={`Set a new strong password for ${email}.`}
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
          <label htmlFor="new-password" className="ps-label">
            New Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
            />
            <input
              id="new-password"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isSubmitting || Boolean(success)}
              className="ps-input pl-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-secondary hover:text-text-primary cursor-pointer"
            >
              {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm-password" className="ps-label">
            Confirm Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
            />
            <input
              id="confirm-password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting || Boolean(success)}
              className="ps-input pl-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-secondary hover:text-text-primary cursor-pointer"
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <ul className="space-y-1 p-3 rounded-sm bg-surface-secondary border border-border text-xs">
          {checks.map((item) => (
            <li
              key={item.label}
              className={`flex items-center gap-2 ${
                item.met ? 'text-success font-medium' : 'text-text-secondary'
              }`}
            >
              <ShieldCheck size={13} className="shrink-0" />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>

        <button
          type="submit"
          disabled={isSubmitting || Boolean(success)}
          className="ps-btn ps-btn-primary w-full h-10"
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-text-on-primary border-t-transparent animate-spin" />
              <span>Resetting Password...</span>
            </>
          ) : (
            <span>Reset Password</span>
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
