import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Search, Plus, Minus, Check, X, ChevronDown, ChevronUp, ArrowRight, ArrowLeft } from 'lucide-react'
import { searchFoods, calculateNutrition, COMMON_PORTIONS, formatFoodEntry, foodDatabase, foodCategories, type FoodItem, type NutritionSummary } from '@/utils/nutrition'

interface FoodPickerProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (foodName: string, grams: number) => void
  mealType: 'breakfast' | 'lunch' | 'dinner'
}

interface RecentFood {
  name: string
  grams: number
  timestamp: number
}

function getRecentFoods(): RecentFood[] {
  try {
    const stored = localStorage.getItem('recentFoods')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function addRecentFood(name: string, grams: number) {
  const recent = getRecentFoods()
  const existing = recent.findIndex((f) => f.name === name)
  if (existing >= 0) {
    recent[existing] = { name, grams, timestamp: Date.now() }
  } else {
    recent.unshift({ name, grams, timestamp: Date.now() })
  }
  localStorage.setItem('recentFoods', JSON.stringify(recent.slice(0, 10)))
}

export default function FoodPicker({ isOpen, onClose, onConfirm, mealType }: FoodPickerProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null)
  const [grams, setGrams] = useState(100)
  const [showGramsInput, setShowGramsInput] = useState(false)
  const [gramsInputValue, setGramsInputValue] = useState('100')
  const [expandedCategories, setExpandedCategories] = useState<string[]>([])
  const [currentStep, setCurrentStep] = useState(1)
  const sliderRef = useRef<HTMLInputElement>(null)

  const recentFoods = getRecentFoods()

  const nutrition: NutritionSummary = selectedFood
    ? calculateNutrition(selectedFood, grams)
    : { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1)
      setSelectedFood(null)
      setGrams(100)
      setSearchQuery('')
    }
  }, [isOpen])

  useEffect(() => {
    if (selectedFood) {
      setGrams(selectedFood.defaultAmount)
      setGramsInputValue(String(selectedFood.defaultAmount))
    }
  }, [selectedFood])

  useEffect(() => {
    setGramsInputValue(String(grams))
  }, [grams])

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food)
    setGrams(food.defaultAmount)
    setGramsInputValue(String(food.defaultAmount))
    setCurrentStep(2)
  }

  const handleGramChange = (value: number) => {
    const clamped = Math.max(1, Math.min(500, value))
    setGrams(clamped)
    setGramsInputValue(String(clamped))
  }

  const handleGramsInputChange = (value: string) => {
    setGramsInputValue(value)
    const num = parseInt(value)
    if (!isNaN(num)) {
      handleGramChange(num)
    }
  }

  const handleQuickPortion = (g: number) => {
    setGrams(g)
    setGramsInputValue(String(g))
  }

  const handleConfirm = () => {
    if (selectedFood) {
      addRecentFood(selectedFood.name, grams)
      onConfirm(formatFoodEntry(selectedFood.name, grams), grams)
      onClose()
    }
  }

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    )
  }

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 bg-black/60 flex items-end justify-center fade-enter"
      style={{ zIndex: 9999 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl shadow-2xl animate-slide-up flex flex-col"
        style={{ backgroundColor: 'var(--color-card-bg, #ffffff)', maxHeight: '85vh' }}
      >
        <div className="shrink-0 px-6 pt-4 pb-3" style={{ backgroundColor: 'var(--color-card-bg, #ffffff)' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold" style={{ color: 'var(--color-text, #171717)' }}>
              第{currentStep}/3步 - 添加饮食
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-neutral-100 transition-colors"
            >
              <X size={20} style={{ color: 'var(--color-text-secondary, #737373)' }} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex-1 h-1.5 rounded-full transition-colors"
                style={{ backgroundColor: step <= currentStep ? 'var(--color-primary, #3b82f6)' : '#e5e5e5' }}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--color-text-secondary, #737373)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索食物..."
                  className="input-field pl-10"
                />
              </div>

              {recentFoods.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                    最近添加
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {recentFoods.map((food, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          const found = foodDatabase.find((f) => f.name === food.name)
                          if (found) {
                            handleFoodSelect(found)
                            setGrams(food.grams)
                            setGramsInputValue(String(food.grams))
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl text-sm"
                        style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}
                      >
                        {food.name} {food.grams}g
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {foodCategories.map((category) => {
                  const categoryFoods = searchFoods(searchQuery, category)
                  if (category !== '全部' && categoryFoods.length === 0) return null
                  return (
                    <div key={category}>
                      <button
                        onClick={() => toggleCategory(category)}
                        className="flex items-center justify-between w-full py-2 text-left"
                      >
                        <span className="font-medium" style={{ color: 'var(--color-text, #171717)' }}>
                          {category}
                        </span>
                        {category !== '全部' && (
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-border, #e5e5e5)', color: 'var(--color-text-secondary, #737373)' }}>
                            {categoryFoods.length}
                          </span>
                        )}
                        {category !== '全部' && (
                          expandedCategories.includes(category) ? (
                            <ChevronUp size={16} style={{ color: 'var(--color-text-secondary, #737373)' }} />
                          ) : (
                            <ChevronDown size={16} style={{ color: 'var(--color-text-secondary, #737373)' }} />
                          )
                        )}
                      </button>
                      {(category === '全部' || expandedCategories.includes(category)) && (
                        <div className="grid grid-cols-2 gap-2 pl-2">
                          {categoryFoods.map((food) => (
                            <button
                              key={food.id}
                              onClick={() => handleFoodSelect(food)}
                              className="p-3 rounded-xl text-left transition-colors hover:bg-neutral-50"
                              style={{ backgroundColor: 'var(--color-border, #f5f5f5)' }}
                            >
                              <div className="font-medium text-sm" style={{ color: 'var(--color-text, #171717)' }}>
                                {food.name}
                              </div>
                              <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                                约{food.defaultAmount}g/{food.defaultUnit} · {Math.round(food.caloriesPer100g * food.defaultAmount / 100)}kcal
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {currentStep === 2 && selectedFood && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-3"
                  style={{ backgroundColor: 'rgba(59,130,246,0.1)' }}
                >
                  <span className="text-2xl">🍽️</span>
                </div>
                <h4 className="text-xl font-bold" style={{ color: 'var(--color-text, #171717)' }}>
                  {selectedFood.name}
                </h4>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                  {selectedFood.category} · 一份约{selectedFood.defaultAmount}g
                </p>
              </div>

              <div className="card p-4">
                <h5 className="text-sm font-medium mb-4" style={{ color: 'var(--color-text, #171717)' }}>
                  选择克数
                </h5>

                <div className="flex items-center justify-center gap-6 mb-6">
                  <button
                    onClick={() => handleGramChange(grams - 10)}
                    className="w-12 h-12 rounded-full flex items-center justify-center active:scale-95 transition-transform"
                    style={{ backgroundColor: 'var(--color-border, #f5f5f5)' }}
                  >
                    <Minus size={20} style={{ color: 'var(--color-text, #171717)' }} />
                  </button>

                  <div className="text-center">
                    <div className="relative inline-flex items-baseline">
                      {showGramsInput ? (
                        <input
                          type="number"
                          value={gramsInputValue}
                          onChange={(e) => handleGramsInputChange(e.target.value)}
                          onBlur={() => {
                            const num = parseInt(gramsInputValue)
                            if (isNaN(num) || num < 1) {
                              setGrams(100)
                              setGramsInputValue('100')
                            }
                            setShowGramsInput(false)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const num = parseInt(gramsInputValue)
                              if (!isNaN(num) && num >= 1) {
                                setShowGramsInput(false)
                              }
                            }
                          }}
                          className="w-24 text-center text-3xl font-bold border-b-2 border-primary py-1 bg-transparent"
                          style={{ color: 'var(--color-primary, #3b82f6)' }}
                          autoFocus
                        />
                      ) : (
                        <button
                          onClick={() => setShowGramsInput(true)}
                          className="text-3xl font-bold"
                          style={{ color: 'var(--color-primary, #3b82f6)' }}
                        >
                          {grams}
                        </button>
                      )}
                      <span className="text-lg font-medium ml-2" style={{ color: 'var(--color-text-secondary, #737373)' }}>g</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleGramChange(grams + 10)}
                    className="w-12 h-12 rounded-full flex items-center justify-center active:scale-95 transition-transform"
                    style={{ backgroundColor: 'var(--color-border, #f5f5f5)' }}
                  >
                    <Plus size={20} style={{ color: 'var(--color-text, #171717)' }} />
                  </button>
                </div>

                <div className="mb-4">
                  <input
                    ref={sliderRef}
                    type="range"
                    min="1"
                    max="500"
                    value={grams}
                    onChange={(e) => handleGramChange(parseInt(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{ backgroundColor: 'var(--color-border, #e5e5e5)' }}
                  />
                  <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                    <span>1g</span>
                    <span>100g</span>
                    <span>250g</span>
                    <span>500g</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(selectedFood.portionSizes.length > 0 ? selectedFood.portionSizes : COMMON_PORTIONS).map((size) => (
                    <button
                      key={size}
                      onClick={() => handleQuickPortion(size)}
                      className={`px-4 py-1.5 rounded-xl text-sm transition-colors ${
                        grams === size
                          ? 'font-medium'
                          : ''
                      }`}
                      style={{
                        backgroundColor: grams === size ? 'var(--color-primary, #3b82f6)' : 'var(--color-border, #f5f5f5)',
                        color: grams === size ? 'white' : 'var(--color-text, #171717)'
                      }}
                    >
                      {size}g
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-3 flex items-center justify-between">
                <span className="text-sm text-blue-700">预估热量</span>
                <span className="text-lg font-bold text-blue-700">{nutrition.calories} kcal</span>
              </div>
            </div>
          )}

          {currentStep === 3 && selectedFood && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-3"
                  style={{ backgroundColor: 'rgba(34,197,94,0.1)' }}
                >
                  <span className="text-2xl">📊</span>
                </div>
                <h4 className="text-xl font-bold" style={{ color: 'var(--color-text, #171717)' }}>
                  营养分析
                </h4>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                  {selectedFood.name} · {grams}g
                </p>
              </div>

              <div className="card p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">🔥</span>
                      <span className="text-xs font-medium text-red-600">热量</span>
                    </div>
                    <p className="text-2xl font-bold text-red-600">{nutrition.calories}</p>
                    <p className="text-xs text-red-500">kcal</p>
                    <div className="mt-2 h-1.5 bg-red-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500 rounded-full transition-all"
                        style={{ width: `${Math.min(nutrition.calories / 500 * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">🥩</span>
                      <span className="text-xs font-medium text-blue-600">蛋白质</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{nutrition.protein}</p>
                    <p className="text-xs text-blue-500">g</p>
                    <div className="mt-2 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${Math.min(nutrition.protein / 30 * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-amber-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">🌾</span>
                      <span className="text-xs font-medium text-amber-600">碳水化合物</span>
                    </div>
                    <p className="text-2xl font-bold text-amber-600">{nutrition.carbs}</p>
                    <p className="text-xs text-amber-500">g</p>
                    <div className="mt-2 h-1.5 bg-amber-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all"
                        style={{ width: `${Math.min(nutrition.carbs / 50 * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">🫒</span>
                      <span className="text-xs font-medium text-green-600">脂肪</span>
                    </div>
                    <p className="text-2xl font-bold text-green-600">{nutrition.fat}</p>
                    <p className="text-xs text-green-500">g</p>
                    <div className="mt-2 h-1.5 bg-green-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all"
                        style={{ width: `${Math.min(nutrition.fat / 20 * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {nutrition.fiber > 0 && (
                  <div className="mt-3 pt-3 border-t border-neutral-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm" style={{ color: 'var(--color-text-secondary, #737373)' }}>膳食纤维</span>
                      <span className="font-medium" style={{ color: 'var(--color-text, #171717)' }}>
                        {nutrition.fiber}g
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="card p-4">
                <h5 className="text-sm font-medium mb-3" style={{ color: 'var(--color-text, #171717)' }}>
                  添加到 {mealType === 'breakfast' ? '早餐' : mealType === 'lunch' ? '午餐' : '晚餐'}
                </h5>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium" style={{ color: 'var(--color-text, #171717)' }}>
                      {selectedFood.name} {grams}g
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                      约 {nutrition.calories}kcal
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 px-6 py-4 border-t border-neutral-100" style={{ backgroundColor: 'var(--color-card-bg, #ffffff)' }}>
          {currentStep === 1 && (
            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-xl text-sm font-medium"
              style={{ backgroundColor: 'var(--color-border, #f5f5f5)', color: 'var(--color-text-secondary, #737373)' }}
            >
              取消
            </button>
          )}

          {currentStep === 2 && selectedFood && (
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentStep(1)}
                className="py-3.5 px-4 rounded-xl text-sm font-medium flex items-center gap-1"
                style={{ backgroundColor: 'var(--color-border, #f5f5f5)', color: 'var(--color-text-secondary, #737373)' }}
              >
                <ArrowLeft size={16} />
                返回
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="flex-1 btn-primary py-3.5 text-sm font-medium flex items-center justify-center gap-2"
              >
                下一步：查看营养
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          {currentStep === 3 && selectedFood && (
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentStep(2)}
                className="py-3.5 px-4 rounded-xl text-sm font-medium flex items-center gap-1"
                style={{ backgroundColor: 'var(--color-border, #f5f5f5)', color: 'var(--color-text-secondary, #737373)' }}
              >
                <ArrowLeft size={16} />
                返回
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-3.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 text-white active:scale-[0.98] transition-transform"
                style={{ backgroundColor: '#22c55e' }}
              >
                <Check size={18} />
                确认添加到{mealType === 'breakfast' ? '早餐' : mealType === 'lunch' ? '午餐' : '晚餐'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
