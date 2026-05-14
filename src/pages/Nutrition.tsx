import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, Plus, X, Flame, Beef, Wheat, Droplets } from 'lucide-react'
import { useCalendarStore } from '@/stores/calendarStore'
import { useAuthStore } from '@/stores/authStore'
import { soundManager } from '@/utils/sound'
import {
  searchFoods, foodCategories, calculateNutrition, sumNutrition,
  DAILY_RECOMMENDED, type FoodItem, type FoodPortion, type NutritionSummary
} from '@/utils/nutrition'

type MealType = 'breakfast' | 'lunch' | 'dinner'

const mealLabels: Record<MealType, string> = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' }

export default function NutritionPage() {
  const navigate = useNavigate()
  const { calendarData, updateDiet } = useCalendarStore()
  const { currentUser } = useAuthStore()

  const [activeMeal, setActiveMeal] = useState<MealType>('breakfast')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [showSearch, setShowSearch] = useState(false)
  const [mealFoods, setMealFoods] = useState<Record<MealType, FoodPortion[]>>({
    breakfast: [],
    lunch: [],
    dinner: []
  })

  const searchResults = useMemo(() => searchFoods(searchQuery, selectedCategory), [searchQuery, selectedCategory])

  const addFood = (food: FoodItem, portions: number = 1) => {
    const grams = food.defaultAmount * portions
    const nutrition = calculateNutrition(food, grams)
    const portion: FoodPortion = {
      foodId: food.id,
      foodName: food.name,
      amount: grams,
      unit: 'g',
      nutrition
    }
    setMealFoods((prev) => ({
      ...prev,
      [activeMeal]: [...prev[activeMeal], portion]
    }))
    soundManager.playClick()
  }

  const removeFood = (mealType: MealType, index: number) => {
    setMealFoods((prev) => ({
      ...prev,
      [mealType]: prev[mealType].filter((_, i) => i !== index)
    }))
    soundManager.playClick()
  }

  const mealNutrition = useMemo(() => {
    const result: Record<MealType, NutritionSummary> = {
      breakfast: sumNutrition(mealFoods.breakfast.map((f) => f.nutrition)),
      lunch: sumNutrition(mealFoods.lunch.map((f) => f.nutrition)),
      dinner: sumNutrition(mealFoods.dinner.map((f) => f.nutrition))
    }
    return result
  }, [mealFoods])

  const totalNutrition = useMemo(() =>
    sumNutrition([mealNutrition.breakfast, mealNutrition.lunch, mealNutrition.dinner]),
    [mealNutrition]
  )

  const saveToCalendar = async () => {
    if (!currentUser) return
    const today = new Date()
    const y = today.getFullYear()
    const m = String(today.getMonth() + 1).padStart(2, '0')
    const d = String(today.getDate()).padStart(2, '0')
    const dateStr = `${y}-${m}-${d}`

    for (const meal of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
      if (mealFoods[meal].length > 0) {
        const existing = calendarData[dateStr]?.[meal] || []
        const foodNames = mealFoods[meal].map((f) => `${f.foodName} ${f.amount}${f.unit}`)
        await updateDiet(dateStr, currentUser.id, meal, [...existing, ...foodNames])
      }
    }
    soundManager.playSuccess()
    navigate(-1)
  }

  const NutrientBar = ({ label, value, max, color, icon }: { label: string; value: number; max: number; color: string; icon: React.ReactNode }) => {
    const pct = Math.min(Math.round((value / max) * 100), 100)
    return (
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5">
            {icon}
            <span className="text-xs text-neutral-600">{label}</span>
          </div>
          <span className="text-xs font-medium text-neutral-900">
            {value}{label === '热量' ? 'kcal' : 'g'}
            <span className="text-neutral-400"> / {max}{label === '热量' ? 'kcal' : 'g'}</span>
          </span>
        </div>
        <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => { soundManager.playClick(); navigate(-1) }} className="p-2 rounded-xl bg-white border border-neutral-100 bounce-click">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-neutral-900">营养分析</h2>
          <p className="text-xs text-neutral-500 mt-0.5">记录食物，追踪每日营养摄入</p>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <h3 className="text-sm font-semibold text-neutral-900 mb-3">今日营养总览</h3>
        <NutrientBar label="热量" value={totalNutrition.calories} max={DAILY_RECOMMENDED.calories} color="#ef4444" icon={<Flame size={12} className="text-red-500" />} />
        <NutrientBar label="蛋白质" value={totalNutrition.protein} max={DAILY_RECOMMENDED.protein} color="#3b82f6" icon={<Beef size={12} className="text-blue-500" />} />
        <NutrientBar label="碳水" value={totalNutrition.carbs} max={DAILY_RECOMMENDED.carbs} color="#f59e0b" icon={<Wheat size={12} className="text-amber-500" />} />
        <NutrientBar label="脂肪" value={totalNutrition.fat} max={DAILY_RECOMMENDED.fat} color="#10b981" icon={<Droplets size={12} className="text-green-500" />} />
      </div>

      <div className="flex gap-2 mb-4">
        {(['breakfast', 'lunch', 'dinner'] as MealType[]).map((meal) => (
          <button
            key={meal}
            onClick={() => { setActiveMeal(meal); soundManager.playClick() }}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{
              backgroundColor: activeMeal === meal ? 'var(--color-primary)' : 'var(--color-bg)',
              color: activeMeal === meal ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
            }}
          >
            {mealLabels[meal]}
          </button>
        ))}
      </div>

      <div className="card p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-neutral-900">{mealLabels[activeMeal]}食物</h3>
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}
          >
            <Plus size={14} />
            添加食物
          </button>
        </div>

        {mealFoods[activeMeal].length > 0 ? (
          <div className="space-y-2">
            {mealFoods[activeMeal].map((food, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50">
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900">{food.foodName}</p>
                  <p className="text-xs text-neutral-500">{food.amount}{food.unit} · {food.nutrition.calories}kcal</p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-[10px] text-blue-500">蛋白{food.nutrition.protein}g</span>
                    <span className="text-[10px] text-amber-500">碳水{food.nutrition.carbs}g</span>
                    <span className="text-[10px] text-green-500">脂肪{food.nutrition.fat}g</span>
                  </div>
                </div>
                <button onClick={() => removeFood(activeMeal, i)} className="p-1.5 rounded-lg hover:bg-neutral-200">
                  <X size={14} className="text-neutral-400" />
                </button>
              </div>
            ))}
            <div className="pt-2 border-t border-neutral-100">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-500">小计</span>
                <span className="font-medium text-neutral-900">
                  {mealNutrition[activeMeal].calories}kcal · 蛋白{mealNutrition[activeMeal].protein}g · 碳水{mealNutrition[activeMeal].carbs}g · 脂肪{mealNutrition[activeMeal].fat}g
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-400 text-sm">还没有添加食物</p>
            <p className="text-neutral-300 text-xs mt-1">点击上方"添加食物"开始记录</p>
          </div>
        )}
      </div>

      {(mealFoods.breakfast.length > 0 || mealFoods.lunch.length > 0 || mealFoods.dinner.length > 0) && (
        <button onClick={saveToCalendar} className="w-full btn-primary py-3.5 text-base mb-4">
          保存到今日饮食记录
        </button>
      )}

      {showSearch && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center fade-enter">
          <div className="bg-white w-full max-w-md rounded-t-3xl max-h-[85vh] flex flex-col modal-center-enter">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100 shrink-0">
              <h3 className="text-lg font-bold">添加食物</h3>
              <button onClick={() => { setShowSearch(false); setSearchQuery('') }} className="p-2 rounded-xl hover:bg-neutral-100">
                <X size={20} />
              </button>
            </div>

            <div className="px-4 pt-3 shrink-0">
              <div className="relative mb-3">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索食物名称..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-200"
                  autoFocus
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-2">
                {foodCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
                    style={{
                      backgroundColor: selectedCategory === cat ? 'var(--color-primary)' : 'var(--color-bg)',
                      color: selectedCategory === cat ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-2">
              {searchResults.map((food) => (
                <button
                  key={food.id}
                  onClick={() => addFood(food)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors text-left"
                >
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{food.name}</p>
                    <p className="text-xs text-neutral-500">{food.defaultAmount}g · {food.category}</p>
                  </div>
                  <div className="text-right">
                    {(() => {
                      const nutrition = calculateNutrition(food, food.defaultAmount)
                      return (
                        <>
                          <p className="text-sm font-medium text-neutral-900">{nutrition.calories}kcal</p>
                          <div className="flex gap-2">
                            <span className="text-[10px] text-blue-500">蛋白{nutrition.protein}g</span>
                            <span className="text-[10px] text-amber-500">碳水{nutrition.carbs}g</span>
                            <span className="text-[10px] text-green-500">脂肪{nutrition.fat}g</span>
                          </div>
                        </>
                      )
                    })()}
                  </div>
                </button>
              ))}
              {searchResults.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-neutral-400 text-sm">未找到匹配的食物</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
