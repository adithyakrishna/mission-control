import * as React from 'react'
import { createFileRoute, useRouterState } from '@tanstack/react-router'
import { Monitor, Moon, Sun } from 'lucide-react'

import type { Theme } from '@/lib/theme'
import { applyTheme, getStoredTheme } from '@/lib/theme'
import { AppSidebar } from '@/components/app-sidebar'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'

type ThemeOption = {
  value: Theme
  title: string
  description: string
  icon: typeof Monitor
}

const themeOptions: Array<ThemeOption> = [
  {
    value: 'system',
    title: 'System',
    description: 'Follow your device appearance settings.',
    icon: Monitor,
  },
  {
    value: 'light',
    title: 'Light',
    description: 'Keep the interface bright and clear.',
    icon: Sun,
  },
  {
    value: 'dark',
    title: 'Dark',
    description: 'Dim the UI for low-light environments.',
    icon: Moon,
  },
]

export const Route = createFileRoute('/settings')({
  component: SettingsRoute,
})

function SettingsRoute() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const [theme, setTheme] = React.useState<Theme>('system')

  React.useEffect(() => {
    const stored = getStoredTheme()
    if (stored) {
      setTheme(stored)
      return
    }

    setTheme('system')
  }, [])

  const handleThemeChange = (value: string) => {
    if (value !== 'system' && value !== 'light' && value !== 'dark') {
      return
    }

    const nextTheme = value as Theme
    setTheme(nextTheme)
    applyTheme(nextTheme)
  }

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-medium">Settings</span>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-6">
          <p className="text-sm text-muted-foreground">{pathname}</p>
          <RadioGroup value={theme} onValueChange={handleThemeChange}>
            {themeOptions.map((option) => (
              <Label
                key={option.value}
                htmlFor={`theme-${option.value}`}
                className="flex items-start gap-4 rounded-lg border px-4 py-3 shadow-sm transition-colors hover:bg-accent"
              >
                <RadioGroupItem
                  id={`theme-${option.value}`}
                  value={option.value}
                  className="mt-1"
                />
                <div className="flex items-start gap-3">
                  <option.icon className="mt-0.5 size-4 text-muted-foreground" />
                  <div className="grid gap-1">
                    <span className="text-sm font-medium">{option.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </div>
                </div>
              </Label>
            ))}
          </RadioGroup>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
