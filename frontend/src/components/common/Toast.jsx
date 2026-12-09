import React from 'react';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export const Toast = () => {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      id="toast-container"
      className="fixed bottom-7 right-7 z-50 flex flex-col gap-3 pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-white border-l-4 border-[#C6A15B] rounded-lg shadow-xl p-4 min-w-[320px] max-w-[420px] flex items-start gap-3 transition-all duration-300 ease-out translate-x-0"
            style={{
              borderLeftColor: isSuccess
                ? '#10B981'
                : isError
                ? '#EF4444'
                : '#C6A15B',
            }}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : isError ? (
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
            )}

            <div className="flex-1 text-xs text-slate-800 font-semibold leading-relaxed">
              {toast.message}
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-700 p-0.5 rounded transition-colors"
              aria-label="Dismiss Notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toast;
