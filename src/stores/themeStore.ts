import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeId } from '@/types'
import { getTheme } from '@/utils/themes'

interface ThemeState {
  currentThemeId: ThemeId
  setTheme: (id: ThemeId) => void
  getThemeColors: () => ReturnType<typeof getTheme>['colors']
  getThemeConfig: () => ReturnType<typeof getTheme>
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      currentThemeId: 'default' as ThemeId,

      setTheme: (id: ThemeId) => {
        set({ currentThemeId: id })
        const config = getTheme(id)
        const root = document.documentElement
        const c = config.colors
        root.style.setProperty('--color-bg', c.bg)
        root.style.setProperty('--color-card', c.card)
        root.style.setProperty('--color-primary', c.primary)
        root.style.setProperty('--color-primary-text', c.primaryText)
        root.style.setProperty('--color-secondary', c.secondary)
        root.style.setProperty('--color-accent', c.accent)
        root.style.setProperty('--color-border', c.border)
        root.style.setProperty('--color-header-bg', c.headerBg)
        root.style.setProperty('--color-header-text', c.headerText)
        root.style.setProperty('--color-nav-bg', c.navBg)
        root.style.setProperty('--color-nav-active', c.navActive)
        root.style.setProperty('--color-nav-inactive', c.navInactive)
        root.style.setProperty('--color-particle', c.particle)
        root.style.setProperty('--color-glow', c.glow)
        root.style.setProperty('--glow-intensity', String(config.glowIntensity))
      },

      getThemeColors: () => {
        return getTheme(get().currentThemeId).colors
      },

      getThemeConfig: () => {
        return getTheme(get().currentThemeId)
      }
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({ currentThemeId: state.currentThemeId })
    }
  )
)
