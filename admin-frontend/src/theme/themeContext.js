import { createContext, useContext } from 'react'

export const THEME_STORAGE_KEY = 'property-sapphire-theme'

export const THEMES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
})

export function getInitialTheme() {
  if (typeof window === 'undefined') {
    return THEMES.LIGHT
  }

  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === THEMES.LIGHT || saved === THEMES.DARK) {
      return saved
    }
  } catch {
    // Ignore storage access errors and fall back to Light Mode
  }

  return THEMES.LIGHT
}

export const ThemeContext = createContext(null)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
