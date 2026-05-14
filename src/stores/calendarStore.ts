import { create } from 'zustand'
import type { CalendarDay } from '@/types'
import { dbOperations, initDB } from '@/db'
import { getCycleDay } from '@/utils/date'

interface CalendarState {
  currentDate: string
  calendarData: Record<string, CalendarDay>
  isLoading: boolean
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error'
  setCurrentDate: (date: string) => void
  loadDay: (date: string, userId: number) => Promise<void>
  loadRecentDays: (userId: number, days?: number) => Promise<void>
  saveDay: (day: CalendarDay) => Promise<void>
  updateTraining: (date: string, userId: number, bodyPart: string, exercises: string[]) => Promise<void>
  updateDiet: (date: string, userId: number, meal: 'breakfast' | 'lunch' | 'dinner', items: string[]) => Promise<void>
  updateTrainingImages: (date: string, userId: number, images: string[]) => Promise<void>
  updateDietImages: (date: string, userId: number, images: string[]) => Promise<void>
}

const getEmptyDay = (date: string, userId: number): CalendarDay => ({
  date,
  userId,
  bodyPart: '',
  trainingExercises: [],
  breakfast: [],
  lunch: [],
  dinner: [],
  trainingImages: [],
  dietImages: [],
  cycleDay: getCycleDay(date),
  diary: ''
})

const formatDateLocal = (d: Date): string => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  currentDate: formatDateLocal(new Date()),
  calendarData: {},
  isLoading: false,
  syncStatus: 'idle',

  setCurrentDate: (date: string) => {
    set({ currentDate: date })
  },

  loadDay: async (date: string, userId: number) => {
    try {
      set({ syncStatus: 'syncing' })
      await initDB()
      const day = await dbOperations.calendar.getByDate(date, userId)
      if (day) {
        set((state) => ({
          calendarData: { ...state.calendarData, [date]: day },
          syncStatus: 'synced'
        }))
      } else {
        set((state) => ({
          calendarData: { ...state.calendarData, [date]: getEmptyDay(date, userId) },
          syncStatus: 'synced'
        }))
      }
      setTimeout(() => set({ syncStatus: 'idle' }), 1500)
    } catch (err) {
      console.error('加载日历数据失败:', err)
      set({ syncStatus: 'error' })
    }
  },

  loadRecentDays: async (userId: number, days: number = 30) => {
    try {
      set({ isLoading: true, syncStatus: 'syncing' })
      await initDB()
      const allDays = await dbOperations.calendar.getByUserId(userId)
      const dataMap: Record<string, CalendarDay> = {}
      const today = new Date()

      for (let i = 0; i < days; i++) {
        const d = new Date(today)
        d.setDate(d.getDate() - i)
        const dateStr = formatDateLocal(d)
        const existing = allDays.find((day: CalendarDay) => day.date === dateStr)
        dataMap[dateStr] = existing || getEmptyDay(dateStr, userId)
      }

      set((state) => ({
        calendarData: { ...state.calendarData, ...dataMap },
        isLoading: false,
        syncStatus: 'synced'
      }))
      setTimeout(() => set({ syncStatus: 'idle' }), 1500)
    } catch (err) {
      console.error('加载历史数据失败:', err)
      set({ isLoading: false, syncStatus: 'error' })
    }
  },

  saveDay: async (day: CalendarDay) => {
    try {
      set({ syncStatus: 'syncing' })
      await initDB()
      await dbOperations.calendar.save(day)
      set((state) => ({
        calendarData: { ...state.calendarData, [day.date]: day },
        syncStatus: 'synced'
      }))
      setTimeout(() => set({ syncStatus: 'idle' }), 1000)
    } catch (err) {
      console.error('保存日历数据失败:', err)
      set({ syncStatus: 'error' })
    }
  },

  updateTraining: async (date: string, userId: number, bodyPart: string, exercises: string[]) => {
    const current = get().calendarData[date] || getEmptyDay(date, userId)
    const updated = { ...current, bodyPart, trainingExercises: exercises }
    await get().saveDay(updated)
  },

  updateDiet: async (date: string, userId: number, meal: 'breakfast' | 'lunch' | 'dinner', items: string[]) => {
    const current = get().calendarData[date] || getEmptyDay(date, userId)
    const updated = { ...current, [meal]: items }
    await get().saveDay(updated)
  },

  updateTrainingImages: async (date: string, userId: number, images: string[]) => {
    const current = get().calendarData[date] || getEmptyDay(date, userId)
    const updated = { ...current, trainingImages: images }
    await get().saveDay(updated)
  },

  updateDietImages: async (date: string, userId: number, images: string[]) => {
    const current = get().calendarData[date] || getEmptyDay(date, userId)
    const updated = { ...current, dietImages: images }
    await get().saveDay(updated)
  }
}))
