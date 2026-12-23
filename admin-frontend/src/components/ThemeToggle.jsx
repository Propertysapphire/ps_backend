import { THEMES, useTheme } from '../theme/themeContext.js'

function SunIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

export function ThemeToggle() {
  const { theme, isDark, toggleTheme } = useTheme()
  const label = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className="inline-flex items-center gap-2 h-9 px-3 bg-surface-secondary text-text-primary border border-border rounded-sm font-body text-[13px] font-medium cursor-pointer transition-colors duration-150 hover:bg-primary-soft hover:border-primary/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-ring"
    >
      <span className="inline-flex items-center justify-center text-primary">
        {theme === THEMES.LIGHT ? <SunIcon /> : <MoonIcon />}
      </span>
      <span className="leading-none">
        {theme === THEMES.LIGHT ? 'Light' : 'Dark'}
      </span>
    </button>
  )
}
