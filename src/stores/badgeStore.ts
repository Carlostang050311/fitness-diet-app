import { create } from 'zustand'
import type { Badge } from '@/types'
import { dbOperations, initDB } from '@/db'
import { badgeDefinitions, checkBadges } from '@/utils/badges'

interface BadgeState {
  badges: Badge[]
  isLoading: boolean
  loadBadges: (userId: number) => Promise<void>
  checkAndUnlock: (userId: number, calendarData: Record<string, any>, goals: any[], swimRecords: any[]) => Promise<Badge[]>
}

export const useBadgeStore = create<BadgeState>((set, get) => ({
  badges: [],
  isLoading: false,

  loadBadges: async (userId: number) => {
    try {
      await initDB()
      const badges = await dbOperations.badges.getByUserId(userId)
      set({ badges })
    } catch (err) {
      console.error('加载徽章失败:', err)
    }
  },

  checkAndUnlock: async (userId: number, calendarData: Record<string, any>, goals: any[], swimRecords: any[]) => {
    try {
      await initDB()
      const existingBadges = get().badges
      const existingIds = new Set(existingBadges.map((b) => b.id))
      const eligibleIds = checkBadges(calendarData, goals, swimRecords)
      const newBadgeIds = eligibleIds.filter((id) => !existingIds.has(id))

      const newlyUnlocked: Badge[] = []
      for (const badgeId of newBadgeIds) {
        const def = badgeDefinitions.find((b) => b.id === badgeId)
        if (def) {
          const badge: Badge = {
            ...def,
            userId,
            unlockedAt: new Date().toISOString()
          }
          await dbOperations.badges.save(badge)
          newlyUnlocked.push(badge)
        }
      }

      if (newlyUnlocked.length > 0) {
        set((state) => ({ badges: [...state.badges, ...newlyUnlocked] }))
      }

      return newlyUnlocked
    } catch (err) {
      console.error('检查徽章失败:', err)
      return []
    }
  }
}))
