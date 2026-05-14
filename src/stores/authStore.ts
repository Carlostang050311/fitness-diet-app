import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { dbOperations, initDB } from '@/db'
import bcryptjs from 'bcryptjs'

interface AuthState {
  currentUser: User | null
  isLoading: boolean
  error: string | null
  login: (username: string, password: string) => Promise<boolean>
  register: (username: string, password: string) => Promise<boolean>
  logout: () => void
  clearError: () => void
  updateAvatar: (avatar: string) => Promise<void>
  updateUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isLoading: false,
      error: null,

      login: async (username: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          await initDB()
          const user = await dbOperations.users.getByUsername(username)
          if (!user) {
            set({ error: '用户名或密码错误', isLoading: false })
            return false
          }
          const isValid = await bcryptjs.compare(password, user.passwordHash)
          if (!isValid) {
            set({ error: '用户名或密码错误', isLoading: false })
            return false
          }
          set({ currentUser: user, isLoading: false })
          return true
        } catch (err) {
          set({ error: '登录失败，请重试', isLoading: false })
          return false
        }
      },

      register: async (username: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          await initDB()
          const existingUser = await dbOperations.users.getByUsername(username)
          if (existingUser) {
            set({ error: '用户名已存在', isLoading: false })
            return false
          }
          const passwordHash = await bcryptjs.hash(password, 10)
          const newUser = await dbOperations.users.create({
            username,
            passwordHash,
            createdAt: new Date().toISOString()
          })
          set({ currentUser: newUser, isLoading: false })
          return true
        } catch (err) {
          set({ error: '注册失败，请重试', isLoading: false })
          return false
        }
      },

      logout: () => {
        set({ currentUser: null, error: null })
      },

      clearError: () => {
        set({ error: null })
      },

      updateAvatar: async (avatar: string) => {
        const user = get().currentUser
        if (!user) return
        try {
          await initDB()
          const updated = { ...user, avatar }
          await dbOperations.users.update(updated)
          set({ currentUser: updated })
        } catch (err) {
          console.error('更新头像失败:', err)
        }
      },

      updateUser: (user: User) => {
        set({ currentUser: user })
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ currentUser: state.currentUser })
    }
  )
)
