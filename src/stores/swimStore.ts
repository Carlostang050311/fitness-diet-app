import { create } from 'zustand'
import type { SwimRecord } from '@/types'
import { dbOperations, initDB } from '@/db'

interface SwimState {
  records: SwimRecord[]
  isLoading: boolean
  loadRecords: (userId: number) => Promise<void>
  addRecord: (record: Omit<SwimRecord, 'id'>) => Promise<SwimRecord>
  deleteRecord: (id: number) => Promise<void>
}

export const useSwimStore = create<SwimState>((set) => ({
  records: [],
  isLoading: false,

  loadRecords: async (userId: number) => {
    try {
      await initDB()
      const records = await dbOperations.swimRecords.getByUserId(userId)
      set({ records })
    } catch (err) {
      console.error('加载游泳记录失败:', err)
    }
  },

  addRecord: async (record: Omit<SwimRecord, 'id'>) => {
    try {
      await initDB()
      const saved = await dbOperations.swimRecords.create(record)
      set((state) => ({ records: [...state.records, saved] }))
      return saved
    } catch (err) {
      console.error('添加游泳记录失败:', err)
      throw err
    }
  },

  deleteRecord: async (id: number) => {
    try {
      await initDB()
      await dbOperations.swimRecords.delete(id)
      set((state) => ({ records: state.records.filter((r) => r.id !== id) }))
    } catch (err) {
      console.error('删除游泳记录失败:', err)
    }
  }
}))

export function calculateSwimCalories(distance: number, duration: number, weightKg: number = 70): number {
  const speedKmh = (distance / 1000) / (duration / 60)
  let met: number
  if (speedKmh < 2) met = 6
  else if (speedKmh < 3) met = 8
  else if (speedKmh < 4) met = 10
  else met = 12
  return Math.round(met * weightKg * (duration / 60))
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h > 0) return `${h}小时${m > 0 ? m + '分钟' : ''}`
  return `${m}分钟`
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}公里`
  return `${meters}米`
}

export const strokeTypeLabels: Record<string, string> = {
  freestyle: '自由泳',
  breaststroke: '蛙泳',
  backstroke: '仰泳',
  butterfly: '蝶泳',
  mixed: '混合泳'
}
