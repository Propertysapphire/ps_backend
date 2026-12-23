import { ThemeToggle } from '../../components/ThemeToggle.jsx'
import { Antigravity } from '../../components/ui/Antigravity.jsx'
import { THEMES, useTheme } from '../../theme/themeContext.js'

export function AuthLayout({ title, subtitle, children }) {
  const { theme } = useTheme()
  const isLight = theme !== THEMES.DARK

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg text-text-primary flex flex-col justify-between p-4 sm:p-6 transition-colors duration-150">
      {/* Interactive Antigravity WebGL Particle Background */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Antigravity
          colors={['#2C64ED', '#F84240', '#FFD200']}
          colorMode="flow"
          count={1000}
          magnetRadius={18}
          ringRadius={16}
          particleSize={1}
          autoAnimate={true}
          clickRipple={true}
          lightMode={isLight}
          opacity={isLight ? 0.85 : 0.9}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-white border border-border p-1 shrink-0 shadow-sm">
            <img
              src="/assets/favicon.png"
              alt="Property Sapphire"
              className="w-full h-full object-contain"
            />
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

      <main className="relative z-10 flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md ps-card bg-surface/90 backdrop-blur-md p-6 sm:p-8 space-y-6 shadow-md">
          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-md bg-white border border-border p-1.5 mb-2 shadow-sm">
              <img
                src="/assets/logo-mark.png"
                alt="Property Sapphire"
                className="w-full h-full object-contain"
              />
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

      <footer className="relative z-10 text-center text-xs text-text-secondary py-2">
        Property Sapphire &bull; Authorized Personnel Only
      </footer>
    </div>
  )
}
