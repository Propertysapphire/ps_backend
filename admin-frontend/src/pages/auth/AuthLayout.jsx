import { ThemeToggle } from '../../components/ThemeToggle.jsx'

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-bg text-text-primary flex flex-col justify-between p-4 sm:p-6 transition-colors duration-150">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-primary text-text-on-primary font-heading text-xs font-bold tracking-wider shrink-0"
          >
            PS
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-heading text-[15px] font-semibold text-text-primary leading-tight truncate">
              Property Sapphire
            </span>
            <span className="text-[11px] text-text-secondary leading-tight">
              Admin Portal
            </span>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md ps-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-primary text-text-on-primary font-heading text-base font-bold tracking-wider mb-2 shadow-sm">
              PS
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-semibold text-text-primary">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </main>

      <footer className="text-center text-xs text-text-secondary py-2">
        Property Sapphire &bull; Authorized Personnel Only
      </footer>
    </div>
  )
}
