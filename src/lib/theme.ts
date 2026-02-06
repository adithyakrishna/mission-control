export type Theme = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'mission-control-theme'

export const getStoredTheme = (): Theme | null => {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored
    }
  } catch {
    return null
  }

  return null
}

export const setStoredTheme = (theme: Theme): void => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    return
  }
}

export const applyTheme = (theme: Theme): void => {
  if (typeof window === 'undefined') {
    return
  }

  const root = window.document.documentElement
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  const isDark = theme === 'dark' || (theme === 'system' && prefersDark)
  root.classList.toggle('dark', Boolean(isDark))
  setStoredTheme(theme)
}
