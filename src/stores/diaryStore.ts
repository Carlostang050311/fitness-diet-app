import { create } from 'zustand'
import type { DiaryEntry } from '@/types'
import { dbOperations, initDB } from '@/db'

interface DiaryState {
  entries: Record<string, DiaryEntry>
  isLoading: boolean
  loadEntry: (date: string, userId: number) => Promise<void>
  saveEntry: (date: string, userId: number, content: string) => Promise<void>
}

export const useDiaryStore = create<DiaryState>((set, get) => ({
  entries: {},
  isLoading: false,

  loadEntry: async (date: string, userId: number) => {
    try {
      await initDB()
      const entry = await dbOperations.diary.getByDate(date, userId)
      if (entry) {
        set((state) => ({
          entries: { ...state.entries, [date]: entry }
        }))
      }
    } catch (err) {
      console.error('加载日记失败:', err)
    }
  },

  saveEntry: async (date: string, userId: number, content: string) => {
    try {
      await initDB()
      const existing = get().entries[date]
      if (existing) {
        const updated = { ...existing, content, updatedAt: new Date().toISOString() }
        await dbOperations.diary.update(updated)
        set((state) => ({
          entries: { ...state.entries, [date]: updated }
        }))
      } else {
        const newEntry = await dbOperations.diary.create({
          userId,
          date,
          content,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
        set((state) => ({
          entries: { ...state.entries, [date]: newEntry }
        }))
      }
    } catch (err) {
      console.error('保存日记失败:', err)
    }
  }
}))
