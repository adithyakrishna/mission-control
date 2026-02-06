'use client'

import * as React from 'react'

import { applyTheme, getStoredTheme } from '@/lib/theme'

export function ThemeInit() {
  React.useEffect(() => {
    const stored = getStoredTheme() ?? 'system'
    applyTheme(stored)

    if (stored !== 'system') {
      return
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => applyTheme('system')

    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  return null
}
