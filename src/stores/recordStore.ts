import { create } from 'zustand'
import type { DailyRecord } from '@/types'
import { dbOperations, initDB } from '@/db'

interface RecordState {
  records: DailyRecord[]
  isLoading: boolean
  loadRecords: (userId: number) => Promise<void>
  loadRecordsByDate: (date: string, userId: number) => Promise<void>
  addRecord: (record: Omit<DailyRecord, 'id'>) => Promise<void>
  updateRecord: (record: DailyRecord) => Promise<void>
  deleteRecord: (id: number) => Promise<void>
}

export const useRecordStore = create<RecordState>((set) => ({
  records: [],
  isLoading: false,

  loadRecords: async (userId: number) => {
    set({ isLoading: true })
    try {
      await initDB()
      const records = await dbOperations.dailyRecords.getByUserId(userId)
      set({ records, isLoading: false })
    } catch (err) {
      console.error('加载记录失败:', err)
      set({ isLoading: false })
    }
  },

  loadRecordsByDate: async (date: string, userId: number) => {
    set({ isLoading: true })
    try {
      await initDB()
      const records = await dbOperations.dailyRecords.getByDate(date, userId)
      set({ records, isLoading: false })
    } catch (err) {
      console.error('加载记录失败:', err)
      set({ isLoading: false })
    }
  },

  addRecord: async (record: Omit<DailyRecord, 'id'>) => {
    try {
      await initDB()
      const newRecord = await dbOperations.dailyRecords.create(record)
      set((state) => ({ records: [newRecord, ...state.records] }))
    } catch (err) {
      console.error('添加记录失败:', err)
    }
  },

  updateRecord: async (record: DailyRecord) => {
    try {
      await initDB()
      await dbOperations.dailyRecords.update(record)
      set((state) => ({
        records: state.records.map((r) => (r.id === record.id ? record : r))
      }))
    } catch (err) {
      console.error('更新记录失败:', err)
    }
  },

  deleteRecord: async (id: number) => {
    try {
      await initDB()
      await dbOperations.dailyRecords.delete(id)
      set((state) => ({
        records: state.records.filter((r) => r.id !== id)
      }))
    } catch (err) {
      console.error('删除记录失败:', err)
    }
  }
}))
