import { create } from 'zustand'
import type { Goal } from '@/types'
import { dbOperations, initDB } from '@/db'

interface GoalState {
  goals: Goal[]
  isLoading: boolean
  loadGoals: (userId: number) => Promise<void>
  addGoal: (goal: Omit<Goal, 'id'>) => Promise<void>
  updateGoal: (goal: Goal) => Promise<void>
  completeGoal: (id: number) => Promise<void>
  deleteGoal: (id: number) => Promise<void>
}

export const useGoalStore = create<GoalState>((set, get) => ({
  goals: [],
  isLoading: false,

  loadGoals: async (userId: number) => {
    set({ isLoading: true })
    try {
      await initDB()
      const goals = await dbOperations.goals.getByUserId(userId)
      set({ goals, isLoading: false })
    } catch (err) {
      console.error('加载目标失败:', err)
      set({ isLoading: false })
    }
  },

  addGoal: async (goal: Omit<Goal, 'id'>) => {
    try {
      await initDB()
      const newGoal = await dbOperations.goals.create(goal)
      set((state) => ({ goals: [...state.goals, newGoal] }))
    } catch (err) {
      console.error('添加目标失败:', err)
    }
  },

  updateGoal: async (goal: Goal) => {
    try {
      await initDB()
      await dbOperations.goals.update(goal)
      set((state) => ({
        goals: state.goals.map((g) => (g.id === goal.id ? goal : g))
      }))
    } catch (err) {
      console.error('更新目标失败:', err)
    }
  },

  completeGoal: async (id: number) => {
    const goal = get().goals.find((g) => g.id === id)
    if (!goal) return
    const updated = { ...goal, status: 'completed' as const }
    await get().updateGoal(updated)
  },

  deleteGoal: async (id: number) => {
    try {
      await initDB()
      await dbOperations.goals.delete(id)
      set((state) => ({
        goals: state.goals.filter((g) => g.id !== id)
      }))
    } catch (err) {
      console.error('删除目标失败:', err)
    }
  }
}))
