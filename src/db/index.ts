import type { User, CalendarDay, Goal, ExerciseCategory, Exercise, DailyRecord, DiaryEntry, Badge, SwimRecord } from '@/types'

const DB_NAME = 'FitnessAppDB'
const DB_VERSION = 5

let db: IDBDatabase | null = null

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result

      if (!database.objectStoreNames.contains('users')) {
        const userStore = database.createObjectStore('users', { keyPath: 'id', autoIncrement: true })
        userStore.createIndex('username', 'username', { unique: true })
      }

      if (!database.objectStoreNames.contains('calendar')) {
        const calendarStore = database.createObjectStore('calendar', { keyPath: 'date' })
        calendarStore.createIndex('userId', 'userId', { unique: false })
      }

      if (!database.objectStoreNames.contains('goals')) {
        const goalStore = database.createObjectStore('goals', { keyPath: 'id', autoIncrement: true })
        goalStore.createIndex('userId', 'userId', { unique: false })
        goalStore.createIndex('status', 'status', { unique: false })
      }

      if (!database.objectStoreNames.contains('exerciseCategories')) {
        const catStore = database.createObjectStore('exerciseCategories', { keyPath: 'id', autoIncrement: true })
        catStore.createIndex('userId', 'userId', { unique: false })
      }

      if (!database.objectStoreNames.contains('exercises')) {
        const exStore = database.createObjectStore('exercises', { keyPath: 'id', autoIncrement: true })
        exStore.createIndex('categoryId', 'categoryId', { unique: false })
        exStore.createIndex('userId', 'userId', { unique: false })
      }

      if (!database.objectStoreNames.contains('dailyRecords')) {
        const recordStore = database.createObjectStore('dailyRecords', { keyPath: 'id', autoIncrement: true })
        recordStore.createIndex('userId', 'userId', { unique: false })
        recordStore.createIndex('date', 'date', { unique: false })
        recordStore.createIndex('type', 'type', { unique: false })
      }

      if (!database.objectStoreNames.contains('diary')) {
        const diaryStore = database.createObjectStore('diary', { keyPath: 'id', autoIncrement: true })
        diaryStore.createIndex('userId', 'userId', { unique: false })
        diaryStore.createIndex('date', 'date', { unique: false })
        diaryStore.createIndex('userId_date', ['userId', 'date'], { unique: true })
      }

      if (!database.objectStoreNames.contains('badges')) {
        const badgeStore = database.createObjectStore('badges', { keyPath: 'id' })
        badgeStore.createIndex('userId', 'userId', { unique: false })
        badgeStore.createIndex('category', 'category', { unique: false })
      }

      if (!database.objectStoreNames.contains('swimRecords')) {
        const swimStore = database.createObjectStore('swimRecords', { keyPath: 'id', autoIncrement: true })
        swimStore.createIndex('userId', 'userId', { unique: false })
        swimStore.createIndex('date', 'date', { unique: false })
      }
    }
  })
}

const getStore = (storeName: string, mode: IDBTransactionMode = 'readonly') => {
  if (!db) throw new Error('Database not initialized')
  const transaction = db.transaction(storeName, mode)
  return transaction.objectStore(storeName)
}

export const dbOperations = {
  users: {
    create: (user: Omit<User, 'id'>): Promise<User> => {
      return new Promise((resolve, reject) => {
        const store = getStore('users', 'readwrite')
        const request = store.add(user)
        request.onsuccess = () => resolve({ ...user, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByUsername: (username: string): Promise<User | undefined> => {
      return new Promise((resolve, reject) => {
        const store = getStore('users')
        const index = store.index('username')
        const request = index.get(username)
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    },
    getById: (id: number): Promise<User | undefined> => {
      return new Promise((resolve, reject) => {
        const store = getStore('users')
        const request = store.get(id)
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    },
    update: (user: User): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('users', 'readwrite')
        const request = store.put(user)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  },

  calendar: {
    getByDate: (date: string, userId: number): Promise<CalendarDay | undefined> => {
      return new Promise((resolve, reject) => {
        const store = getStore('calendar')
        const request = store.get(date)
        request.onsuccess = () => {
          const result = request.result
          if (result && result.userId === userId) resolve(result)
          else resolve(undefined)
        }
        request.onerror = () => reject(request.error)
      })
    },
    save: (day: CalendarDay): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('calendar', 'readwrite')
        const request = store.put(day)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<CalendarDay[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('calendar')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    }
  },

  goals: {
    create: (goal: Omit<Goal, 'id'>): Promise<Goal> => {
      return new Promise((resolve, reject) => {
        const store = getStore('goals', 'readwrite')
        const request = store.add(goal)
        request.onsuccess = () => resolve({ ...goal, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<Goal[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('goals')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    update: (goal: Goal): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('goals', 'readwrite')
        const request = store.put(goal)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    delete: (id: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('goals', 'readwrite')
        const request = store.delete(id)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  },

  exerciseCategories: {
    create: (cat: Omit<ExerciseCategory, 'id'>): Promise<ExerciseCategory> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exerciseCategories', 'readwrite')
        const request = store.add(cat)
        request.onsuccess = () => resolve({ ...cat, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<ExerciseCategory[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exerciseCategories')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    update: (cat: ExerciseCategory): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exerciseCategories', 'readwrite')
        const request = store.put(cat)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    delete: (id: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exerciseCategories', 'readwrite')
        const request = store.delete(id)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  },

  exercises: {
    create: (exercise: Omit<Exercise, 'id'>): Promise<Exercise> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exercises', 'readwrite')
        const request = store.add(exercise)
        request.onsuccess = () => resolve({ ...exercise, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByCategoryId: (categoryId: number): Promise<Exercise[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exercises')
        const index = store.index('categoryId')
        const request = index.getAll(categoryId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<Exercise[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exercises')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    update: (exercise: Exercise): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exercises', 'readwrite')
        const request = store.put(exercise)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    delete: (id: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('exercises', 'readwrite')
        const request = store.delete(id)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  },

  dailyRecords: {
    create: (record: Omit<DailyRecord, 'id'>): Promise<DailyRecord> => {
      return new Promise((resolve, reject) => {
        const store = getStore('dailyRecords', 'readwrite')
        const request = store.add(record)
        request.onsuccess = () => resolve({ ...record, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<DailyRecord[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('dailyRecords')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    getByDate: (date: string, userId: number): Promise<DailyRecord[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('dailyRecords')
        const index = store.index('date')
        const request = index.getAll(date)
        request.onsuccess = () => {
          const results = request.result || []
          resolve(results.filter((r: DailyRecord) => r.userId === userId))
        }
        request.onerror = () => reject(request.error)
      })
    },
    update: (record: DailyRecord): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('dailyRecords', 'readwrite')
        const request = store.put(record)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    delete: (id: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('dailyRecords', 'readwrite')
        const request = store.delete(id)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  },

  diary: {
    create: (entry: Omit<DiaryEntry, 'id'>): Promise<DiaryEntry> => {
      return new Promise((resolve, reject) => {
        const store = getStore('diary', 'readwrite')
        const request = store.add(entry)
        request.onsuccess = () => resolve({ ...entry, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByDate: (date: string, userId: number): Promise<DiaryEntry | undefined> => {
      return new Promise((resolve, reject) => {
        const store = getStore('diary')
        const index = store.index('userId_date')
        const request = index.get([userId, date])
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<DiaryEntry[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('diary')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    update: (entry: DiaryEntry): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('diary', 'readwrite')
        const request = store.put(entry)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    delete: (id: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('diary', 'readwrite')
        const request = store.delete(id)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  },

  badges: {
    save: (badge: Badge): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('badges', 'readwrite')
        const request = store.put(badge)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<Badge[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('badges')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    getById: (id: string): Promise<Badge | undefined> => {
      return new Promise((resolve, reject) => {
        const store = getStore('badges')
        const request = store.get(id)
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    }
  },

  swimRecords: {
    create: (record: Omit<SwimRecord, 'id'>): Promise<SwimRecord> => {
      return new Promise((resolve, reject) => {
        const store = getStore('swimRecords', 'readwrite')
        const request = store.add(record)
        request.onsuccess = () => resolve({ ...record, id: request.result as number })
        request.onerror = () => reject(request.error)
      })
    },
    getByUserId: (userId: number): Promise<SwimRecord[]> => {
      return new Promise((resolve, reject) => {
        const store = getStore('swimRecords')
        const index = store.index('userId')
        const request = index.getAll(userId)
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
      })
    },
    delete: (id: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const store = getStore('swimRecords', 'readwrite')
        const request = store.delete(id)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  }
}
