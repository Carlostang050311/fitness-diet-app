export interface User {
  id: number
  username: string
  passwordHash: string
  avatar?: string
  theme?: string
  createdAt: string
}

export interface CalendarDay {
  date: string
  userId: number
  bodyPart: string
  trainingExercises: string[]
  breakfast: string[]
  lunch: string[]
  dinner: string[]
  trainingImages: string[]
  dietImages: string[]
  cycleDay: number
  diary: string
}

export interface Goal {
  id: number
  userId: number
  content: string
  deadline: string
  status: 'pending' | 'completed'
  createdAt: string
  remindersEnabled: boolean
}

export interface ExerciseCategory {
  id: number
  userId: number
  name: string
  createdAt: string
}

export interface Exercise {
  id: number
  userId: number
  categoryId: number
  name: string
  videoUrl: string
  createdAt: string
}

export interface DailyRecord {
  id: number
  userId: number
  date: string
  type: 'training' | 'diet'
  content: string
  images: string[]
  createdAt: string
}

export interface DiaryEntry {
  id: number
  userId: number
  date: string
  content: string
  createdAt: string
  updatedAt: string
}

export type TabType = 'training' | 'diet'

export interface NavItem {
  path: string
  label: string
  icon: string
}

export type PasswordStrength = 'weak' | 'medium' | 'strong'

export interface PasswordValidationResult {
  strength: PasswordStrength
  score: number
  requirements: {
    minLength: boolean
    hasUppercase: boolean
    hasLowercase: boolean
    hasNumber: boolean
    hasSpecial: boolean
  }
  message: string
}

export type ThemeId = 'default' | 'dopamine' | 'orange' | 'macaron' | 'cyber' | 'forest' | 'sunset' | 'ocean' | 'lavender' | 'cherry' | 'mint'

export interface Badge {
  id: string
  userId?: number
  name: string
  description: string
  icon: string
  category: 'streak' | 'training' | 'diet' | 'goal' | 'swim'
  tier: 'bronze' | 'silver' | 'gold' | 'diamond'
  requirement: number
  unlockedAt?: string
}

export interface SwimRecord {
  id: number
  userId: number
  date: string
  distance: number
  duration: number
  strokeType: 'freestyle' | 'breaststroke' | 'backstroke' | 'butterfly' | 'mixed'
  calories: number
  notes: string
  createdAt: string
}

export interface ThemeConfig {
  id: ThemeId
  name: string
  emoji: string
  colors: {
    bg: string
    card: string
    primary: string
    primaryText: string
    secondary: string
    accent: string
    border: string
    headerBg: string
    headerText: string
    navBg: string
    navActive: string
    navInactive: string
    particle: string
    glow: string
  }
  particleCount: number
  glowIntensity: number
}
