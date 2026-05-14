import { useState, useEffect, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, X, ImageIcon, CalendarDays, BookOpen, Waves, Trash2, Flame, Beef, Wheat, Droplets } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { useSwimStore, calculateSwimCalories, formatDuration, formatDistance, strokeTypeLabels } from '@/stores/swimStore'
import { useBadgeStore } from '@/stores/badgeStore'
import { useGoalStore } from '@/stores/goalStore'
import {
  formatDate,
  getShortDayName,
  isToday,
  getMonthDays,
  getMonthYear,
  addMonths,
  isSameMonth,
  getCycleDay,
  getCycleLabel,
  getThreeWeekDays
} from '@/utils/date'
import { soundManager } from '@/utils/sound'
import { searchFoods, calculateNutrition, sumNutrition, DAILY_RECOMMENDED, parseFoodEntry, type NutritionSummary } from '@/utils/nutrition'
import FoodPicker from '@/components/FoodPicker'
import type { TabType, SwimRecord } from '@/types'

type ExtendedTabType = TabType | 'swim'

export default function CalendarPage() {
  const { currentUser } = useAuthStore()
  const {
    currentDate,
    calendarData,
    setCurrentDate,
    loadDay,
    updateTraining,
    updateDiet,
    updateTrainingImages
  } = useCalendarStore()

  const { entries: diaryEntries, loadEntry, saveEntry } = useDiaryStore()
  const { records: swimRecords, loadRecords: loadSwimRecords, addRecord: addSwimRecord, deleteRecord: deleteSwimRecord } = useSwimStore()
  const { checkAndUnlock } = useBadgeStore()
  const { goals } = useGoalStore()

  const [activeTab, setActiveTab] = useState<ExtendedTabType>('training')
  const [showFullCalendar, setShowFullCalendar] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [showTrainingModal, setShowTrainingModal] = useState(false)
  const [showDietModal, setShowDietModal] = useState(false)
  const [showDiaryModal, setShowDiaryModal] = useState(false)
  const [showSwimModal, setShowSwimModal] = useState(false)
  const [diaryText, setDiaryText] = useState('')

  const [bodyPart, setBodyPart] = useState('')
  const [exerciseInput, setExerciseInput] = useState('')
  const [exercises, setExercises] = useState<string[]>([])
  const [dietInput, setDietInput] = useState('')
  const [dietItems, setDietItems] = useState<string[]>([])
  const [trainingImages, setTrainingImages] = useState<string[]>([])
  const [dietImages, setDietImages] = useState<string[]>([])

  const [swimDistance, setSwimDistance] = useState('')
  const [swimDuration, setSwimDuration] = useState('')
  const [swimStrokeType, setSwimStrokeType] = useState<SwimRecord['strokeType']>('freestyle')
  const [swimNotes, setSwimNotes] = useState('')

  const [showFoodPicker, setShowFoodPicker] = useState(false)
  const [targetMealType, setTargetMealType] = useState<'breakfast' | 'lunch' | 'dinner'>('breakfast')

  const currentDayData = calendarData[currentDate] || {
    date: currentDate,
    userId: currentUser?.id || 0,
    bodyPart: '',
    trainingExercises: [],
    breakfast: [],
    lunch: [],
    dinner: [],
    trainingImages: [],
    dietImages: [],
    cycleDay: getCycleDay(currentDate),
    diary: ''
  }

  const cycleDay = getCycleDay(currentDate)
  const cycleLabel = getCycleLabel(cycleDay)

  useEffect(() => {
    if (currentUser) {
      loadDay(currentDate, currentUser.id)
    }
  }, [currentDate, currentUser, loadDay])

  useEffect(() => {
    if (currentUser) {
      loadSwimRecords(currentUser.id)
    }
  }, [currentUser, loadSwimRecords])

  useEffect(() => {
    if (currentDayData) {
      setBodyPart(currentDayData.bodyPart || '')
      setExercises(currentDayData.trainingExercises || [])
      setTrainingImages(currentDayData.trainingImages || [])
      setDietImages(currentDayData.dietImages || [])
    }
  }, [currentDayData.bodyPart, currentDayData.trainingExercises, currentDayData.trainingImages, currentDayData.dietImages])

  const handlePrevMonth = () => {
    soundManager.playClick()
    setCurrentMonth(addMonths(currentMonth, -1))
  }

  const handleNextMonth = () => {
    soundManager.playClick()
    setCurrentMonth(addMonths(currentMonth, 1))
  }

  const handleDateSelect = (date: Date) => {
    soundManager.playClick()
    const dateStr = formatDate(date)
    setCurrentDate(dateStr)
    setShowFullCalendar(false)
  }

  const handleAddExercise = () => {
    if (exerciseInput.trim()) {
      setExercises([...exercises, exerciseInput.trim()])
      setExerciseInput('')
    }
  }

  const handleRemoveExercise = (index: number) => {
    soundManager.playDelete()
    setExercises(exercises.filter((_, i) => i !== index))
  }

  const handleSaveTraining = async () => {
    if (currentUser) {
      await updateTraining(currentDate, currentUser.id, bodyPart, exercises)
      await updateTrainingImages(currentDate, currentUser.id, trainingImages)
      soundManager.playSuccess()
      setShowTrainingModal(false)
    }
  }

  const handleAddDiet = () => {
    if (dietInput.trim()) {
      setDietItems([...dietItems, dietInput.trim()])
      setDietInput('')
    }
  }

  const handleRemoveDiet = (index: number) => {
    soundManager.playDelete()
    setDietItems(dietItems.filter((_, i) => i !== index))
  }

  const openDietModal = (meal: 'breakfast' | 'lunch' | 'dinner') => {
    setTargetMealType(meal)
    setShowFoodPicker(true)
  }

  const handleFoodConfirm = async (foodEntry: string) => {
    if (!currentUser) return
    
    const existingItems = currentDayData[targetMealType] || []
    const newItems = [...existingItems, foodEntry]
    await updateDiet(currentDate, currentUser.id, targetMealType, newItems)
    soundManager.playSuccess()
  }

  const handleSaveDiet = async () => {
    if (currentUser) {
      await updateDiet(currentDate, currentUser.id, targetMealType, dietItems)
      soundManager.playSuccess()
      setShowDietModal(false)
    }
  }

  const handleImageUpload = (type: 'training' | 'diet') => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.multiple = true
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files
      if (files) {
        Array.from(files).forEach((file) => {
          const reader = new FileReader()
          reader.onloadend = () => {
            if (type === 'training') {
              setTrainingImages((prev) => [...prev, reader.result as string])
            } else {
              setDietImages((prev) => [...prev, reader.result as string])
            }
          }
          reader.readAsDataURL(file)
        })
      }
    }
    input.click()
  }

  const removeImage = (type: 'training' | 'diet', index: number) => {
    soundManager.playDelete()
    if (type === 'training') {
      setTrainingImages(trainingImages.filter((_, i) => i !== index))
    } else {
      setDietImages(dietImages.filter((_, i) => i !== index))
    }
  }

  const handleSaveSwim = async () => {
    if (!currentUser || !swimDistance || !swimDuration) return
    const dist = parseInt(swimDistance)
    const dur = parseInt(swimDuration)
    if (isNaN(dist) || isNaN(dur) || dist <= 0 || dur <= 0) return

    const calories = calculateSwimCalories(dist, dur)
    await addSwimRecord({
      userId: currentUser.id,
      date: currentDate,
      distance: dist,
      duration: dur,
      strokeType: swimStrokeType,
      calories,
      notes: swimNotes.trim(),
      createdAt: new Date().toISOString()
    })

    await checkAndUnlock(currentUser.id, calendarData, goals, useSwimStore.getState().records)

    soundManager.playSuccess()
    setSwimDistance('')
    setSwimDuration('')
    setSwimStrokeType('freestyle')
    setSwimNotes('')
    setShowSwimModal(false)
  }

  const handleDeleteSwim = async (id: number) => {
    await deleteSwimRecord(id)
    soundManager.playDelete()
  }

  const todaySwimRecords = swimRecords.filter((r) => r.date === currentDate)

  const mealLabels = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐'
  }

  const dayNutrition = useMemo(() => {
    const mealNutritions: NutritionSummary[] = []
    for (const meal of ['breakfast', 'lunch', 'dinner'] as const) {
      const items = currentDayData[meal] || []
      for (const itemName of items) {
        const parsed = parseFoodEntry(itemName)
        if (parsed) {
          const matched = searchFoods(parsed.name)
          if (matched.length > 0) {
            mealNutritions.push(calculateNutrition(matched[0], parsed.grams))
          }
        }
      }
    }
    return sumNutrition(mealNutritions)
  }, [currentDayData.breakfast, currentDayData.lunch, currentDayData.dinner])

  const mealNutritionMap = useMemo(() => {
    const result: Record<string, NutritionSummary> = {}
    for (const meal of ['breakfast', 'lunch', 'dinner'] as const) {
      const items = currentDayData[meal] || []
      const nutritions: NutritionSummary[] = []
      for (const itemName of items) {
        const parsed = parseFoodEntry(itemName)
        if (parsed) {
          const matched = searchFoods(parsed.name)
          if (matched.length > 0) {
            nutritions.push(calculateNutrition(matched[0], parsed.grams))
          }
        }
      }
      result[meal] = sumNutrition(nutritions)
    }
    return result
  }, [currentDayData.breakfast, currentDayData.lunch, currentDayData.dinner])

  const threeWeekDays = getThreeWeekDays()
  const todayStr = formatDate(new Date())
  const monthDays = getMonthDays(currentMonth.getFullYear(), currentMonth.getMonth())

  const weekRows: Date[][] = []
  for (let i = 0; i < threeWeekDays.length; i += 7) {
    weekRows.push(threeWeekDays.slice(i, i + 7))
  }

  return (
    <div className="page-container">
      {/* Three-Week Calendar */}
      <div
        className="card p-4 mb-4 cursor-pointer active:scale-[0.98] transition-transform"
        onClick={() => {
          soundManager.playOpen()
          setShowFullCalendar(true)
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">{getMonthYear(new Date())}</h2>
            <p className="text-xs text-neutral-500">点击展开完整日历</p>
          </div>
          <CalendarDays size={20} className="text-neutral-400" />
        </div>
        <div className="grid grid-cols-7 gap-1">
          {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
            <div key={d} className="text-center text-xs text-neutral-400 py-1">{d}</div>
          ))}
          {threeWeekDays.map((day, i) => {
            const dateStr = formatDate(day)
            const isSelected = dateStr === currentDate
            const isTodayDate = dateStr === todayStr
            const dayData = calendarData[dateStr]
            const hasData = dayData && (dayData.bodyPart || (dayData.breakfast && dayData.breakfast.length > 0))
            return (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation()
                  handleDateSelect(day)
                }}
                className={`relative text-center py-1.5 rounded-lg text-sm transition-all ${
                  isSelected
                    ? 'bg-neutral-900 text-white shadow-md'
                    : isTodayDate
                    ? 'bg-neutral-200 text-neutral-900 font-extrabold ring-2 ring-neutral-900 ring-offset-1'
                    : 'text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {day.getDate()}
                {hasData && !isSelected && !isTodayDate && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-neutral-400 rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Cycle Info */}
      <div className="card p-4 mb-4 bg-neutral-900 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-neutral-400 mb-1">今日训练周期</p>
            <p className="text-lg font-bold">{cycleLabel}</p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3].map((d) => (
              <div
                key={d}
                className={`w-3 h-3 rounded-full ${
                  d === cycleDay ? 'bg-white' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Date Selector */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {Array.from({ length: 7 }, (_, i) => {
          const d = new Date()
          d.setDate(d.getDate() - 3 + i)
          const dateStr = formatDate(d)
          const isSelected = dateStr === currentDate
          const today = isToday(dateStr)

          return (
            <button
              key={dateStr}
              onClick={() => handleDateSelect(d)}
              className={`flex flex-col items-center min-w-[52px] py-2 px-1 rounded-xl transition-all duration-300 bounce-click ${
                isSelected
                  ? 'bg-neutral-900 text-white shadow-lg'
                  : today
                  ? 'bg-neutral-100 text-neutral-900'
                  : 'bg-white text-neutral-600 border border-neutral-100'
              }`}
            >
              <span className="text-xs">{getShortDayName(d)}</span>
              <span className="text-lg font-bold mt-0.5">{d.getDate()}</span>
            </button>
          )
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-4">
        <button
          onClick={() => { soundManager.playToggle(); setActiveTab('training') }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 bounce-click ${
            activeTab === 'training'
              ? 'bg-neutral-900 text-white shadow-lg'
              : 'bg-white text-neutral-600 border border-neutral-100'
          }`}
        >
          训练计划
        </button>
        <button
          onClick={() => { soundManager.playToggle(); setActiveTab('diet') }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 bounce-click ${
            activeTab === 'diet'
              ? 'bg-neutral-900 text-white shadow-lg'
              : 'bg-white text-neutral-600 border border-neutral-100'
          }`}
        >
          饮食记录
        </button>
        <button
          onClick={() => { soundManager.playToggle(); setActiveTab('swim') }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 bounce-click ${
            activeTab === 'swim'
              ? 'bg-neutral-900 text-white shadow-lg'
              : 'bg-white text-neutral-600 border border-neutral-100'
          }`}
        >
          游泳
        </button>
        <button
          onClick={() => {
            soundManager.playOpen()
            if (currentUser) loadEntry(currentDate, currentUser.id)
            const entry = diaryEntries[currentDate]
            setDiaryText(entry?.content || '')
            setShowDiaryModal(true)
          }}
          className="py-2.5 px-3 rounded-xl text-sm font-medium bg-white text-neutral-600 border border-neutral-100 bounce-click"
        >
          <BookOpen size={18} />
        </button>
      </div>

      {/* Content */}
      {activeTab === 'training' ? (
        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-neutral-900">训练部位</h3>
                <p className="text-xs text-neutral-400 mt-0.5">如：练胸、练背、练腿</p>
              </div>
              <button
                onClick={() => {
                  soundManager.playOpen()
                  setShowTrainingModal(true)
                }}
                className="p-2 rounded-xl bg-neutral-900 text-white bounce-click"
              >
                <Plus size={18} />
              </button>
            </div>
            {currentDayData.bodyPart ? (
              <div className="bg-neutral-100 text-neutral-900 px-3 py-2 rounded-xl inline-block text-sm font-medium">
                {currentDayData.bodyPart}
              </div>
            ) : (
              <p className="text-sm text-neutral-400">点击右上角添加训练部位</p>
            )}
          </div>

          <div className="card p-4">
            <h3 className="font-semibold text-neutral-900 mb-3">训练动作</h3>
            {currentDayData.trainingExercises && currentDayData.trainingExercises.length > 0 ? (
              <div className="space-y-2">
                {currentDayData.trainingExercises.map((exercise, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-neutral-50 px-3 py-2.5 rounded-xl"
                  >
                    <span className="text-sm text-neutral-700">{exercise}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-400">暂无训练动作，点击上方添加</p>
            )}
          </div>

          {currentDayData.trainingImages && currentDayData.trainingImages.length > 0 && (
            <div className="card p-4">
              <h3 className="font-semibold text-neutral-900 mb-3">训练照片</h3>
              <div className="grid grid-cols-3 gap-2">
                {currentDayData.trainingImages.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt={`训练照片 ${index + 1}`}
                    className="w-full aspect-square object-cover rounded-xl"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'diet' ? (
        <div className="space-y-3">
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">今日营养总览</h3>
            <div className="grid grid-cols-4 gap-2">
              <div className="text-center p-2 rounded-xl bg-red-50">
                <Flame size={14} className="mx-auto text-red-500 mb-1" />
                <p className="text-sm font-bold text-neutral-900">{dayNutrition.calories}</p>
                <p className="text-[10px] text-neutral-500">热量kcal</p>
                <div className="h-1 rounded-full bg-red-100 mt-1 overflow-hidden">
                  <div className="h-full rounded-full bg-red-500 transition-all" style={{ width: `${Math.min(dayNutrition.calories / DAILY_RECOMMENDED.calories * 100, 100)}%` }} />
                </div>
              </div>
              <div className="text-center p-2 rounded-xl bg-blue-50">
                <Beef size={14} className="mx-auto text-blue-500 mb-1" />
                <p className="text-sm font-bold text-neutral-900">{dayNutrition.protein}g</p>
                <p className="text-[10px] text-neutral-500">蛋白质</p>
                <div className="h-1 rounded-full bg-blue-100 mt-1 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${Math.min(dayNutrition.protein / DAILY_RECOMMENDED.protein * 100, 100)}%` }} />
                </div>
              </div>
              <div className="text-center p-2 rounded-xl bg-amber-50">
                <Wheat size={14} className="mx-auto text-amber-500 mb-1" />
                <p className="text-sm font-bold text-neutral-900">{dayNutrition.carbs}g</p>
                <p className="text-[10px] text-neutral-500">碳水</p>
                <div className="h-1 rounded-full bg-amber-100 mt-1 overflow-hidden">
                  <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${Math.min(dayNutrition.carbs / DAILY_RECOMMENDED.carbs * 100, 100)}%` }} />
                </div>
              </div>
              <div className="text-center p-2 rounded-xl bg-green-50">
                <Droplets size={14} className="mx-auto text-green-500 mb-1" />
                <p className="text-sm font-bold text-neutral-900">{dayNutrition.fat}g</p>
                <p className="text-[10px] text-neutral-500">脂肪</p>
                <div className="h-1 rounded-full bg-green-100 mt-1 overflow-hidden">
                  <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${Math.min(dayNutrition.fat / DAILY_RECOMMENDED.fat * 100, 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {(['breakfast', 'lunch', 'dinner'] as const).map((meal) => {
            const mealNut = mealNutritionMap[meal]
            return (
              <div key={meal} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-neutral-900">{mealLabels[meal]}</h3>
                    {mealNut.calories > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-500 font-medium">{mealNut.calories}kcal</span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      soundManager.playOpen()
                      openDietModal(meal)
                    }}
                    className="p-2 rounded-xl bg-neutral-900 text-white bounce-click"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                {currentDayData[meal] && currentDayData[meal].length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {currentDayData[meal].map((item, index) => {
                        const parsed = parseFoodEntry(item)
                        const grams = parsed?.grams || 100
                        const matched = parsed ? searchFoods(parsed.name) : []
                        const itemNutrition = matched.length > 0 ? calculateNutrition(matched[0], grams) : null
                        return (
                          <span
                            key={index}
                            className="bg-neutral-100 text-neutral-700 px-3 py-1.5 rounded-xl text-sm"
                          >
                            {item}
                            {itemNutrition && itemNutrition.calories > 0 && <span className="text-neutral-400 text-xs ml-1">{itemNutrition.calories}kcal</span>}
                          </span>
                        )
                      })}
                    </div>
                    {mealNut.calories > 0 && (
                      <div className="flex gap-3 pt-2 border-t border-neutral-100">
                        <span className="text-[10px] text-blue-500">蛋白{mealNut.protein}g</span>
                        <span className="text-[10px] text-amber-500">碳水{mealNut.carbs}g</span>
                        <span className="text-[10px] text-green-500">脂肪{mealNut.fat}g</span>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-neutral-400">点击右上角添加{mealLabels[meal]}内容</p>
                )}
              </div>
            )
          })}

          {currentDayData.dietImages && currentDayData.dietImages.length > 0 && (
            <div className="card p-4">
              <h3 className="font-semibold text-neutral-900 mb-3">饮食照片</h3>
              <div className="grid grid-cols-3 gap-2">
                {currentDayData.dietImages.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt={`饮食照片 ${index + 1}`}
                    className="w-full aspect-square object-cover rounded-xl"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'swim' ? (
        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-neutral-900">游泳记录</h3>
                <p className="text-xs text-neutral-400 mt-0.5">记录距离、时长和泳姿</p>
              </div>
              <button
                onClick={() => { soundManager.playOpen(); setShowSwimModal(true) }}
                className="p-2 rounded-xl bg-neutral-900 text-white bounce-click"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {todaySwimRecords.length > 0 ? (
            todaySwimRecords.map((record) => (
              <div key={record.id} className="card p-4">
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                    {strokeTypeLabels[record.strokeType]}
                  </span>
                  <button onClick={() => handleDeleteSwim(record.id)} className="p-1 rounded-lg hover:bg-neutral-100">
                    <Trash2 size={14} className="text-neutral-400" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="text-center p-2 rounded-lg bg-neutral-50">
                    <p className="text-sm font-bold text-neutral-900">{formatDistance(record.distance)}</p>
                    <p className="text-[10px] text-neutral-500">距离</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-neutral-50">
                    <p className="text-sm font-bold text-neutral-900">{formatDuration(record.duration)}</p>
                    <p className="text-[10px] text-neutral-500">时长</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-neutral-50">
                    <p className="text-sm font-bold text-neutral-900">{record.calories}kcal</p>
                    <p className="text-[10px] text-neutral-500">消耗</p>
                  </div>
                </div>
                {record.notes && (
                  <p className="text-xs text-neutral-500 mt-2 pt-2 border-t border-neutral-100">{record.notes}</p>
                )}
              </div>
            ))
          ) : (
            <div className="card p-8 text-center">
              <Waves size={32} className="mx-auto text-neutral-200 mb-2" />
              <p className="text-neutral-400 text-sm">今天还没有游泳记录</p>
              <p className="text-neutral-300 text-xs mt-1">点击上方 + 开始记录</p>
            </div>
          )}
        </div>
      ) : null}

      {/* Full Calendar Modal */}
      {showFullCalendar && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center fade-enter">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 max-h-[85vh] overflow-y-auto modal-enter">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <button onClick={handlePrevMonth} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                  <ChevronLeft size={20} />
                </button>
                <h3 className="text-lg font-bold">{getMonthYear(currentMonth)}</h3>
                <button onClick={handleNextMonth} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                  <ChevronRight size={20} />
                </button>
              </div>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowFullCalendar(false)
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
                <div key={d} className="text-center text-xs text-neutral-400 py-2 font-medium">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((day, i) => {
                const dateStr = formatDate(day)
                const isSelected = dateStr === currentDate
                const isTodayDate = dateStr === todayStr
                const inCurrentMonth = isSameMonth(day, currentMonth.getFullYear(), currentMonth.getMonth())
                const dayData = calendarData[dateStr]
                const hasData = dayData && (dayData.bodyPart || (dayData.breakfast && dayData.breakfast.length > 0))

                return (
                  <button
                    key={i}
                    onClick={() => handleDateSelect(day)}
                    className={`relative text-center py-2 rounded-xl text-sm transition-all duration-200 bounce-click ${
                      isSelected
                        ? 'bg-neutral-900 text-white shadow-lg'
                        : isTodayDate
                        ? 'bg-neutral-200 text-neutral-900 font-extrabold ring-2 ring-neutral-900 ring-offset-1'
                        : inCurrentMonth
                        ? 'text-neutral-700 hover:bg-neutral-50'
                        : 'text-neutral-300'
                    }`}
                  >
                    {day.getDate()}
                    {hasData && inCurrentMonth && !isSelected && !isTodayDate && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-neutral-400 rounded-full" />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-100">
              <p className="text-xs text-neutral-500">选择日期查看详细计划</p>
            </div>
          </div>
        </div>
      )}

      {/* Training Modal */}
      {showTrainingModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 max-h-[80vh] flex flex-col modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h3 className="text-lg font-bold">编辑训练计划</h3>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowTrainingModal(false)
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pb-4 min-h-0">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">训练部位</label>
                <input
                  type="text"
                  placeholder="如：练胸、练背、练腿"
                  value={bodyPart}
                  onChange={(e) => setBodyPart(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">训练动作</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="添加动作，如：龙门架"
                    value={exerciseInput}
                    onChange={(e) => setExerciseInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddExercise()}
                    className="input-field flex-1"
                  />
                  <button onClick={handleAddExercise} className="btn-primary px-3">
                    <Plus size={18} />
                  </button>
                </div>
                <div className="space-y-2">
                  {exercises.map((ex, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-neutral-50 px-3 py-2 rounded-xl"
                    >
                      <span className="text-sm">{ex}</span>
                      <button
                        onClick={() => handleRemoveExercise(index)}
                        className="text-neutral-400 hover:text-red-500 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">添加照片</label>
                <button
                  onClick={() => handleImageUpload('training')}
                  className="flex items-center gap-2 w-full py-3 border-2 border-dashed border-neutral-200 rounded-xl text-neutral-500 hover:border-neutral-900 hover:text-neutral-900 transition-colors"
                >
                  <ImageIcon size={18} />
                  <span className="text-sm">点击上传训练照片</span>
                </button>
                {trainingImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {trainingImages.map((img, index) => (
                      <div key={index} className="relative">
                        <img
                          src={img}
                          alt={`训练照片 ${index + 1}`}
                          className="w-full aspect-square object-cover rounded-xl"
                        />
                        <button
                          onClick={() => removeImage('training', index)}
                          className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-4 border-t border-neutral-100">
              <button onClick={handleSaveTraining} className="w-full btn-primary py-3.5 text-base">
                保存训练计划
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diet Modal */}
      {showDietModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 max-h-[80vh] flex flex-col modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h3 className="text-lg font-bold">编辑{mealLabels[targetMealType]}</h3>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowDietModal(false)
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pb-4 min-h-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={`添加${mealLabels[targetMealType]}内容，如：燕麦、鸡蛋`}
                  value={dietInput}
                  onChange={(e) => setDietInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddDiet()}
                  className="input-field flex-1"
                />
                <button onClick={handleAddDiet} className="btn-primary px-3">
                  <Plus size={18} />
                </button>
              </div>

              <div className="space-y-2">
                {dietItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-neutral-50 px-3 py-2 rounded-xl"
                  >
                    <span className="text-sm">{item}</span>
                    <button
                      onClick={() => handleRemoveDiet(index)}
                      className="text-neutral-400 hover:text-red-500 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">添加照片</label>
                <button
                  onClick={() => handleImageUpload('diet')}
                  className="flex items-center gap-2 w-full py-3 border-2 border-dashed border-neutral-200 rounded-xl text-neutral-500 hover:border-neutral-900 hover:text-neutral-900 transition-colors"
                >
                  <ImageIcon size={18} />
                  <span className="text-sm">点击上传饮食照片</span>
                </button>
                {dietImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {dietImages.map((img, index) => (
                      <div key={index} className="relative">
                        <img
                          src={img}
                          alt={`饮食照片 ${index + 1}`}
                          className="w-full aspect-square object-cover rounded-xl"
                        />
                        <button
                          onClick={() => removeImage('diet', index)}
                          className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-4 border-t border-neutral-100">
              <button onClick={handleSaveDiet} className="w-full btn-primary py-3.5 text-base">
                保存{mealLabels[targetMealType]}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Swim Modal */}
      {showSwimModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 max-h-[80vh] flex flex-col modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <Waves size={20} />
                <h3 className="text-lg font-bold">记录游泳</h3>
              </div>
              <button onClick={() => { soundManager.playClose(); setShowSwimModal(false) }} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pb-4 min-h-0">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">游泳距离（米）</label>
                <input type="number" value={swimDistance} onChange={(e) => setSwimDistance(e.target.value)} placeholder="例如：1500" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">游泳时长（分钟）</label>
                <input type="number" value={swimDuration} onChange={(e) => setSwimDuration(e.target.value)} placeholder="例如：45" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">泳姿类型</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.entries(strokeTypeLabels) as [string, string][]).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setSwimStrokeType(key as SwimRecord['strokeType'])}
                      className="py-2 rounded-xl text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: swimStrokeType === key ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: swimStrokeType === key ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">备注（选填）</label>
                <input type="text" value={swimNotes} onChange={(e) => setSwimNotes(e.target.value)} placeholder="记录感受..." className="input-field" />
              </div>
              {swimDistance && swimDuration && (
                <div className="p-3 rounded-xl bg-blue-50 text-center">
                  <p className="text-xs text-blue-600 mb-1">预估消耗</p>
                  <p className="text-xl font-bold text-blue-700">{calculateSwimCalories(parseInt(swimDistance) || 0, parseInt(swimDuration) || 0)} kcal</p>
                </div>
              )}
            </div>

            <div className="shrink-0 pt-4 border-t border-neutral-100">
              <button onClick={handleSaveSwim} disabled={!swimDistance || !swimDuration} className="w-full btn-primary py-3.5 text-base disabled:opacity-50">
                保存记录
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diary Modal */}
      {showDiaryModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 max-h-[80vh] flex flex-col modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen size={20} />
                <h3 className="text-lg font-bold">日记</h3>
              </div>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowDiaryModal(false)
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-xs mb-3 text-neutral-400">{currentDate}</p>
            <textarea
              value={diaryText}
              onChange={(e) => setDiaryText(e.target.value)}
              placeholder="记录今天的健身心路历程..."
              className="input-field flex-1 min-h-[200px] resize-none"
            />
            <div className="shrink-0 pt-4 border-t border-neutral-100">
              <button
                onClick={async () => {
                  if (currentUser && diaryText.trim()) {
                    await saveEntry(currentDate, currentUser.id, diaryText.trim())
                    soundManager.playSuccess()
                  }
                  setShowDiaryModal(false)
                }}
                className="w-full btn-primary py-3.5 text-base"
              >
                保存日记
              </button>
            </div>
          </div>
        </div>
      )}

      <FoodPicker
        isOpen={showFoodPicker}
        onClose={() => setShowFoodPicker(false)}
        onConfirm={handleFoodConfirm}
        mealType={targetMealType}
      />
    </div>
  )
}
