import { create } from 'zustand'
import type { ExerciseCategory, Exercise } from '@/types'
import { dbOperations, initDB } from '@/db'

interface ExerciseState {
  categories: ExerciseCategory[]
  exercises: Exercise[]
  isLoading: boolean
  loadCategories: (userId: number) => Promise<void>
  loadExercises: (userId: number) => Promise<void>
  addCategory: (category: Omit<ExerciseCategory, 'id'>) => Promise<void>
  updateCategory: (category: ExerciseCategory) => Promise<void>
  deleteCategory: (id: number) => Promise<void>
  addExercise: (exercise: Omit<Exercise, 'id'>) => Promise<void>
  updateExercise: (exercise: Exercise) => Promise<void>
  deleteExercise: (id: number) => Promise<void>
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
  categories: [],
  exercises: [],
  isLoading: false,

  loadCategories: async (userId: number) => {
    set({ isLoading: true })
    try {
      await initDB()
      const categories = await dbOperations.exerciseCategories.getByUserId(userId)
      set({ categories, isLoading: false })
    } catch (err) {
      console.error('加载分类失败:', err)
      set({ isLoading: false })
    }
  },

  loadExercises: async (userId: number) => {
    set({ isLoading: true })
    try {
      await initDB()
      const exercises = await dbOperations.exercises.getByUserId(userId)
      set({ exercises, isLoading: false })
    } catch (err) {
      console.error('加载动作失败:', err)
      set({ isLoading: false })
    }
  },

  addCategory: async (category: Omit<ExerciseCategory, 'id'>) => {
    try {
      await initDB()
      const newCategory = await dbOperations.exerciseCategories.create(category)
      set((state) => ({ categories: [...state.categories, newCategory] }))
    } catch (err) {
      console.error('添加分类失败:', err)
    }
  },

  updateCategory: async (category: ExerciseCategory) => {
    try {
      await initDB()
      await dbOperations.exerciseCategories.update(category)
      set((state) => ({
        categories: state.categories.map((c) => (c.id === category.id ? category : c))
      }))
    } catch (err) {
      console.error('更新分类失败:', err)
    }
  },

  deleteCategory: async (id: number) => {
    try {
      await initDB()
      await dbOperations.exerciseCategories.delete(id)
      const exercisesToDelete = get().exercises.filter((e) => e.categoryId === id)
      for (const ex of exercisesToDelete) {
        await dbOperations.exercises.delete(ex.id)
      }
      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
        exercises: state.exercises.filter((e) => e.categoryId !== id)
      }))
    } catch (err) {
      console.error('删除分类失败:', err)
    }
  },

  addExercise: async (exercise: Omit<Exercise, 'id'>) => {
    try {
      await initDB()
      const newExercise = await dbOperations.exercises.create(exercise)
      set((state) => ({ exercises: [...state.exercises, newExercise] }))
    } catch (err) {
      console.error('添加动作失败:', err)
    }
  },

  updateExercise: async (exercise: Exercise) => {
    try {
      await initDB()
      await dbOperations.exercises.update(exercise)
      set((state) => ({
        exercises: state.exercises.map((e) => (e.id === exercise.id ? exercise : e))
      }))
    } catch (err) {
      console.error('更新动作失败:', err)
    }
  },

  deleteExercise: async (id: number) => {
    try {
      await initDB()
      await dbOperations.exercises.delete(id)
      set((state) => ({
        exercises: state.exercises.filter((e) => e.id !== id)
      }))
    } catch (err) {
      console.error('删除动作失败:', err)
    }
  }
}))
