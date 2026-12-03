import { useCallback, useMemo, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { ToastContext } from './toastContext.js'

const DEFAULT_DURATION = 4000

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextIdRef = useRef(1)

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    ({ type = 'success', title, message, duration = DEFAULT_DURATION }) => {
      const id = nextIdRef.current++
      setToasts((prev) => [...prev, { id, type, title, message }])

      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id)
        }, duration)
      }

      return id
    },
    [dismissToast],
  )

  const value = useMemo(
    () => ({
      showToast,
      dismissToast,
      success: (message, title = 'Success') =>
        showToast({ type: 'success', title, message }),
      error: (message, title = 'Error') =>
        showToast({ type: 'error', title, message, duration: 5500 }),
    }),
    [showToast, dismissToast],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => {
          const isError = toast.type === 'error'
          return (
            <div
              key={toast.id}
              role="status"
              className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-md bg-surface border border-border shadow-md transition-all duration-150"
            >
              <span
                className={`mt-0.5 shrink-0 ${
                  isError ? 'text-danger' : 'text-success'
                }`}
              >
                {isError ? (
                  <AlertCircle size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}
              </span>

              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className="font-heading text-xs font-semibold text-text-primary">
                    {toast.title}
                  </p>
                )}
                <p className="text-xs text-text-secondary mt-0.5 break-words">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 p-1 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors duration-150"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
