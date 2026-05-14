import type { ThemeConfig, ThemeId } from '@/types'

export const themes: Record<ThemeId, ThemeConfig> = {
  default: {
    id: 'default',
    name: '极简黑白',
    emoji: '⬛',
    colors: {
      bg: '#fafafa', card: '#ffffff', primary: '#171717', primaryText: '#ffffff',
      secondary: '#525252', accent: '#a3a3a3', border: '#e5e5e5',
      headerBg: '#171717', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#171717', navInactive: '#a3a3a3',
      particle: '#171717', glow: '#171717'
    },
    particleCount: 8, glowIntensity: 0.1
  },
  dopamine: {
    id: 'dopamine',
    name: '多巴胺',
    emoji: '🌈',
    colors: {
      bg: '#fef9c3', card: '#ffffff', primary: '#e11d48', primaryText: '#ffffff',
      secondary: '#7c3aed', accent: '#06b6d4', border: '#fde68a',
      headerBg: 'linear-gradient(135deg, #e11d48, #7c3aed)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#e11d48', navInactive: '#a78bfa',
      particle: '#e11d48', glow: '#7c3aed'
    },
    particleCount: 20, glowIntensity: 0.4
  },
  orange: {
    id: 'orange',
    name: '活力橙',
    emoji: '🍊',
    colors: {
      bg: '#fff7ed', card: '#ffffff', primary: '#ea580c', primaryText: '#ffffff',
      secondary: '#c2410c', accent: '#fb923c', border: '#fed7aa',
      headerBg: 'linear-gradient(135deg, #ea580c, #f97316)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#ea580c', navInactive: '#fdba74',
      particle: '#f97316', glow: '#ea580c'
    },
    particleCount: 15, glowIntensity: 0.3
  },
  macaron: {
    id: 'macaron',
    name: '马卡龙',
    emoji: '🧁',
    colors: {
      bg: '#fdf2f8', card: '#ffffff', primary: '#ec4899', primaryText: '#ffffff',
      secondary: '#a855f7', accent: '#f472b6', border: '#fbcfe8',
      headerBg: 'linear-gradient(135deg, #ec4899, #a855f7)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#ec4899', navInactive: '#d8b4fe',
      particle: '#f472b6', glow: '#c084fc'
    },
    particleCount: 18, glowIntensity: 0.35
  },
  cyber: {
    id: 'cyber',
    name: '赛博朋克',
    emoji: '🤖',
    colors: {
      bg: '#0a0a0a', card: '#1a1a2e', primary: '#00ff88', primaryText: '#0a0a0a',
      secondary: '#ff0080', accent: '#00d4ff', border: '#2a2a4a',
      headerBg: 'linear-gradient(135deg, #0a0a0a, #1a1a2e)', headerText: '#00ff88',
      navBg: '#1a1a2e', navActive: '#00ff88', navInactive: '#4a4a6a',
      particle: '#00ff88', glow: '#ff0080'
    },
    particleCount: 25, glowIntensity: 0.6
  },
  forest: {
    id: 'forest',
    name: '森林绿',
    emoji: '🌲',
    colors: {
      bg: '#f0fdf4', card: '#ffffff', primary: '#16a34a', primaryText: '#ffffff',
      secondary: '#15803d', accent: '#4ade80', border: '#bbf7d0',
      headerBg: 'linear-gradient(135deg, #16a34a, #15803d)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#16a34a', navInactive: '#86efac',
      particle: '#22c55e', glow: '#16a34a'
    },
    particleCount: 12, glowIntensity: 0.25
  },
  sunset: {
    id: 'sunset',
    name: '日落黄昏',
    emoji: '🌅',
    colors: {
      bg: '#fef3c7', card: '#ffffff', primary: '#dc2626', primaryText: '#ffffff',
      secondary: '#ea580c', accent: '#f59e0b', border: '#fde68a',
      headerBg: 'linear-gradient(135deg, #dc2626, #ea580c)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#dc2626', navInactive: '#fbbf24',
      particle: '#ef4444', glow: '#f59e0b'
    },
    particleCount: 14, glowIntensity: 0.35
  },
  ocean: {
    id: 'ocean',
    name: '深海蓝',
    emoji: '🌊',
    colors: {
      bg: '#eff6ff', card: '#ffffff', primary: '#1d4ed8', primaryText: '#ffffff',
      secondary: '#1e40af', accent: '#3b82f6', border: '#bfdbfe',
      headerBg: 'linear-gradient(135deg, #1d4ed8, #1e40af)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#1d4ed8', navInactive: '#93c5fd',
      particle: '#3b82f6', glow: '#1d4ed8'
    },
    particleCount: 16, glowIntensity: 0.3
  },
  lavender: {
    id: 'lavender',
    name: '薰衣草',
    emoji: '💜',
    colors: {
      bg: '#faf5ff', card: '#ffffff', primary: '#7c3aed', primaryText: '#ffffff',
      secondary: '#6d28d9', accent: '#a78bfa', border: '#ddd6fe',
      headerBg: 'linear-gradient(135deg, #7c3aed, #6d28d9)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#7c3aed', navInactive: '#c4b5fd',
      particle: '#8b5cf6', glow: '#7c3aed'
    },
    particleCount: 14, glowIntensity: 0.3
  },
  cherry: {
    id: 'cherry',
    name: '樱花粉',
    emoji: '🌸',
    colors: {
      bg: '#fff1f2', card: '#ffffff', primary: '#e11d48', primaryText: '#ffffff',
      secondary: '#be123c', accent: '#fb7185', border: '#fecdd3',
      headerBg: 'linear-gradient(135deg, #e11d48, #be123c)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#e11d48', navInactive: '#fda4af',
      particle: '#f43f5e', glow: '#e11d48'
    },
    particleCount: 16, glowIntensity: 0.35
  },
  mint: {
    id: 'mint',
    name: '薄荷清',
    emoji: '🍃',
    colors: {
      bg: '#f0fdfa', card: '#ffffff', primary: '#0d9488', primaryText: '#ffffff',
      secondary: '#0f766e', accent: '#2dd4bf', border: '#99f6e4',
      headerBg: 'linear-gradient(135deg, #0d9488, #0f766e)', headerText: '#ffffff',
      navBg: '#ffffff', navActive: '#0d9488', navInactive: '#5eead4',
      particle: '#14b8a6', glow: '#0d9488'
    },
    particleCount: 12, glowIntensity: 0.25
  }
}

export const getTheme = (id: ThemeId): ThemeConfig => themes[id] || themes.default

export const themeList = Object.values(themes)
