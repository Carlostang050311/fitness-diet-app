export interface FoodItem {
  id: string
  name: string
  category: string
  caloriesPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
  fiberPer100g: number
  defaultUnit: string
  defaultAmount: number
  portionSizes: number[]
}

export interface NutritionSummary {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}

export interface MealNutrition {
  mealType: 'breakfast' | 'lunch' | 'dinner'
  foods: FoodPortion[]
  nutrition: NutritionSummary
}

export interface FoodPortion {
  foodId: string
  foodName: string
  amount: number
  unit: string
  nutrition: NutritionSummary
}

export const DAILY_RECOMMENDED: NutritionSummary = {
  calories: 2000,
  protein: 60,
  carbs: 300,
  fat: 65,
  fiber: 25
}

export const foodDatabase: FoodItem[] = [
  { id: 'f001', name: '米饭', category: '主食', caloriesPer100g: 116, proteinPer100g: 2.6, carbsPer100g: 25.9, fatPer100g: 0.3, fiberPer100g: 0.3, defaultUnit: '碗', defaultAmount: 150, portionSizes: [50, 100, 150, 200, 250] },
  { id: 'f002', name: '馒头', category: '主食', caloriesPer100g: 221, proteinPer100g: 7.0, carbsPer100g: 47.0, fatPer100g: 1.1, fiberPer100g: 1.3, defaultUnit: '个', defaultAmount: 100, portionSizes: [50, 100, 150] },
  { id: 'f003', name: '面条(煮)', category: '主食', caloriesPer100g: 110, proteinPer100g: 3.4, carbsPer100g: 22.8, fatPer100g: 0.5, fiberPer100g: 0.4, defaultUnit: '碗', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f004', name: '全麦面包', category: '主食', caloriesPer100g: 246, proteinPer100g: 8.5, carbsPer100g: 43.3, fatPer100g: 3.5, fiberPer100g: 6.0, defaultUnit: '片', defaultAmount: 40, portionSizes: [20, 40, 60, 80] },
  { id: 'f005', name: '红薯', category: '主食', caloriesPer100g: 99, proteinPer100g: 1.6, carbsPer100g: 23.1, fatPer100g: 0.2, fiberPer100g: 1.6, defaultUnit: '个', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f006', name: '玉米', category: '主食', caloriesPer100g: 112, proteinPer100g: 4.0, carbsPer100g: 22.8, fatPer100g: 1.2, fiberPer100g: 2.9, defaultUnit: '根', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f007', name: '燕麦', category: '主食', caloriesPer100g: 377, proteinPer100g: 13.5, carbsPer100g: 66.3, fatPer100g: 6.7, fiberPer100g: 10.3, defaultUnit: '勺', defaultAmount: 40, portionSizes: [20, 30, 40, 50, 60] },
  { id: 'f008', name: '鸡胸肉', category: '肉类', caloriesPer100g: 133, proteinPer100g: 31.0, carbsPer100g: 0, fatPer100g: 1.2, fiberPer100g: 0, defaultUnit: '块', defaultAmount: 150, portionSizes: [50, 100, 150, 200, 250] },
  { id: 'f009', name: '鸡腿', category: '肉类', caloriesPer100g: 181, proteinPer100g: 26.0, carbsPer100g: 0, fatPer100g: 8.0, fiberPer100g: 0, defaultUnit: '个', defaultAmount: 120, portionSizes: [60, 80, 100, 120, 150] },
  { id: 'f010', name: '牛肉(瘦)', category: '肉类', caloriesPer100g: 125, proteinPer100g: 22.0, carbsPer100g: 0, fatPer100g: 4.2, fiberPer100g: 0, defaultUnit: '块', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f011', name: '猪肉(瘦)', category: '肉类', caloriesPer100g: 143, proteinPer100g: 20.3, carbsPer100g: 1.5, fatPer100g: 6.2, fiberPer100g: 0, defaultUnit: '块', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f012', name: '三文鱼', category: '海鲜', caloriesPer100g: 139, proteinPer100g: 21.6, carbsPer100g: 0, fatPer100g: 5.9, fiberPer100g: 0, defaultUnit: '块', defaultAmount: 120, portionSizes: [60, 80, 100, 120, 150] },
  { id: 'f013', name: '虾', category: '海鲜', caloriesPer100g: 93, proteinPer100g: 20.6, carbsPer100g: 0.2, fatPer100g: 0.9, fiberPer100g: 0, defaultUnit: '份', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f014', name: '带鱼', category: '海鲜', caloriesPer100g: 127, proteinPer100g: 17.7, carbsPer100g: 0, fatPer100g: 4.9, fiberPer100g: 0, defaultUnit: '条', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f015', name: '鸡蛋', category: '蛋奶', caloriesPer100g: 144, proteinPer100g: 13.3, carbsPer100g: 1.5, fatPer100g: 8.8, fiberPer100g: 0, defaultUnit: '个', defaultAmount: 60, portionSizes: [30, 60, 90, 120] },
  { id: 'f016', name: '牛奶', category: '蛋奶', caloriesPer100g: 54, proteinPer100g: 3.0, carbsPer100g: 3.4, fatPer100g: 3.2, fiberPer100g: 0, defaultUnit: '杯', defaultAmount: 250, portionSizes: [100, 150, 200, 250, 300] },
  { id: 'f017', name: '酸奶', category: '蛋奶', caloriesPer100g: 72, proteinPer100g: 3.5, carbsPer100g: 9.3, fatPer100g: 2.5, fiberPer100g: 0, defaultUnit: '杯', defaultAmount: 200, portionSizes: [100, 150, 200, 250] },
  { id: 'f018', name: '豆腐', category: '豆制品', caloriesPer100g: 81, proteinPer100g: 8.1, carbsPer100g: 4.2, fatPer100g: 3.7, fiberPer100g: 0.4, defaultUnit: '块', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f019', name: '豆浆', category: '豆制品', caloriesPer100g: 31, proteinPer100g: 3.0, carbsPer100g: 1.2, fatPer100g: 1.6, fiberPer100g: 0.1, defaultUnit: '杯', defaultAmount: 300, portionSizes: [100, 150, 200, 300] },
  { id: 'f020', name: '西兰花', category: '蔬菜', caloriesPer100g: 36, proteinPer100g: 4.1, carbsPer100g: 4.3, fatPer100g: 0.6, fiberPer100g: 1.6, defaultUnit: '份', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f021', name: '菠菜', category: '蔬菜', caloriesPer100g: 28, proteinPer100g: 2.6, carbsPer100g: 3.6, fatPer100g: 0.3, fiberPer100g: 1.7, defaultUnit: '份', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f022', name: '番茄', category: '蔬菜', caloriesPer100g: 19, proteinPer100g: 0.9, carbsPer100g: 3.5, fatPer100g: 0.2, fiberPer100g: 0.5, defaultUnit: '个', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f023', name: '黄瓜', category: '蔬菜', caloriesPer100g: 15, proteinPer100g: 0.7, carbsPer100g: 2.9, fatPer100g: 0.2, fiberPer100g: 0.5, defaultUnit: '根', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f024', name: '胡萝卜', category: '蔬菜', caloriesPer100g: 37, proteinPer100g: 1.0, carbsPer100g: 8.1, fatPer100g: 0.2, fiberPer100g: 2.7, defaultUnit: '根', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f025', name: '生菜', category: '蔬菜', caloriesPer100g: 13, proteinPer100g: 1.3, carbsPer100g: 1.3, fatPer100g: 0.3, fiberPer100g: 0.7, defaultUnit: '份', defaultAmount: 100, portionSizes: [50, 100, 150, 200] },
  { id: 'f026', name: '苹果', category: '水果', caloriesPer100g: 53, proteinPer100g: 0.2, carbsPer100g: 13.7, fatPer100g: 0.2, fiberPer100g: 1.7, defaultUnit: '个', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f027', name: '香蕉', category: '水果', caloriesPer100g: 93, proteinPer100g: 1.4, carbsPer100g: 22.2, fatPer100g: 0.2, fiberPer100g: 1.2, defaultUnit: '根', defaultAmount: 120, portionSizes: [60, 90, 120, 150] },
  { id: 'f028', name: '橙子', category: '水果', caloriesPer100g: 48, proteinPer100g: 0.8, carbsPer100g: 11.1, fatPer100g: 0.2, fiberPer100g: 0.6, defaultUnit: '个', defaultAmount: 200, portionSizes: [100, 150, 200, 250] },
  { id: 'f029', name: '葡萄', category: '水果', caloriesPer100g: 44, proteinPer100g: 0.5, carbsPer100g: 10.3, fatPer100g: 0.2, fiberPer100g: 0.4, defaultUnit: '份', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f030', name: '西瓜', category: '水果', caloriesPer100g: 31, proteinPer100g: 0.5, carbsPer100g: 6.8, fatPer100g: 0.1, fiberPer100g: 0.3, defaultUnit: '块', defaultAmount: 300, portionSizes: [100, 200, 300, 500] },
  { id: 'f031', name: '花生', category: '坚果', caloriesPer100g: 563, proteinPer100g: 24.8, carbsPer100g: 13.3, fatPer100g: 44.3, fiberPer100g: 5.5, defaultUnit: '把', defaultAmount: 30, portionSizes: [15, 30, 45, 60] },
  { id: 'f032', name: '核桃', category: '坚果', caloriesPer100g: 646, proteinPer100g: 14.9, carbsPer100g: 9.6, fatPer100g: 58.8, fiberPer100g: 9.5, defaultUnit: '个', defaultAmount: 30, portionSizes: [15, 30, 45, 60] },
  { id: 'f033', name: '杏仁', category: '坚果', caloriesPer100g: 578, proteinPer100g: 22.0, carbsPer100g: 19.7, fatPer100g: 45.4, fiberPer100g: 8.0, defaultUnit: '把', defaultAmount: 30, portionSizes: [15, 30, 45, 60] },
  { id: 'f034', name: '蛋白粉', category: '补剂', caloriesPer100g: 380, proteinPer100g: 75.0, carbsPer100g: 10.0, fatPer100g: 3.0, fiberPer100g: 0, defaultUnit: '勺', defaultAmount: 30, portionSizes: [15, 30, 45, 60] },
  { id: 'f035', name: '饺子', category: '主食', caloriesPer100g: 227, proteinPer100g: 8.5, carbsPer100g: 28.0, fatPer100g: 8.0, fiberPer100g: 1.0, defaultUnit: '份', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f036', name: '包子', category: '主食', caloriesPer100g: 227, proteinPer100g: 7.0, carbsPer100g: 35.0, fatPer100g: 7.0, fiberPer100g: 1.0, defaultUnit: '个', defaultAmount: 100, portionSizes: [50, 100, 150, 200] },
  { id: 'f037', name: '粥(白粥)', category: '主食', caloriesPer100g: 46, proteinPer100g: 1.1, carbsPer100g: 9.8, fatPer100g: 0.3, fiberPer100g: 0.1, defaultUnit: '碗', defaultAmount: 300, portionSizes: [100, 150, 200, 300] },
  { id: 'f038', name: '排骨', category: '肉类', caloriesPer100g: 264, proteinPer100g: 18.0, carbsPer100g: 1.5, fatPer100g: 20.4, fiberPer100g: 0, defaultUnit: '份', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f039', name: '鸡翅', category: '肉类', caloriesPer100g: 194, proteinPer100g: 22.0, carbsPer100g: 0, fatPer100g: 11.0, fiberPer100g: 0, defaultUnit: '个', defaultAmount: 80, portionSizes: [40, 60, 80, 100, 120] },
  { id: 'f040', name: '鳕鱼', category: '海鲜', caloriesPer100g: 88, proteinPer100g: 20.4, carbsPer100g: 0, fatPer100g: 0.6, fiberPer100g: 0, defaultUnit: '块', defaultAmount: 120, portionSizes: [60, 80, 100, 120, 150] },
  { id: 'f041', name: '奶酪', category: '蛋奶', caloriesPer100g: 328, proteinPer100g: 25.7, carbsPer100g: 3.5, fatPer100g: 23.5, fiberPer100g: 0, defaultUnit: '片', defaultAmount: 30, portionSizes: [15, 30, 45, 60] },
  { id: 'f042', name: '土豆', category: '蔬菜', caloriesPer100g: 76, proteinPer100g: 2.0, carbsPer100g: 16.5, fatPer100g: 0.2, fiberPer100g: 0.7, defaultUnit: '个', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f043', name: '茄子', category: '蔬菜', caloriesPer100g: 23, proteinPer100g: 1.1, carbsPer100g: 4.6, fatPer100g: 0.2, fiberPer100g: 1.3, defaultUnit: '根', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
  { id: 'f044', name: '蘑菇', category: '蔬菜', caloriesPer100g: 24, proteinPer100g: 2.7, carbsPer100g: 4.1, fatPer100g: 0.1, fiberPer100g: 1.8, defaultUnit: '份', defaultAmount: 150, portionSizes: [50, 100, 150, 200] },
  { id: 'f045', name: '猕猴桃', category: '水果', caloriesPer100g: 56, proteinPer100g: 0.8, carbsPer100g: 11.9, fatPer100g: 0.6, fiberPer100g: 2.6, defaultUnit: '个', defaultAmount: 100, portionSizes: [50, 100, 150, 200] },
  { id: 'f046', name: '蓝莓', category: '水果', caloriesPer100g: 57, proteinPer100g: 0.7, carbsPer100g: 14.5, fatPer100g: 0.3, fiberPer100g: 2.4, defaultUnit: '份', defaultAmount: 100, portionSizes: [50, 100, 150, 200] },
  { id: 'f047', name: '鸡蛋白', category: '蛋奶', caloriesPer100g: 48, proteinPer100g: 11.0, carbsPer100g: 0.7, fatPer100g: 0.2, fiberPer100g: 0, defaultUnit: '个', defaultAmount: 33, portionSizes: [33, 66, 99] },
  { id: 'f048', name: '牛油果', category: '水果', caloriesPer100g: 161, proteinPer100g: 2.0, carbsPer100g: 6.7, fatPer100g: 15.3, fiberPer100g: 2.1, defaultUnit: '个', defaultAmount: 100, portionSizes: [50, 100, 150, 200] },
  { id: 'f049', name: '糙米饭', category: '主食', caloriesPer100g: 123, proteinPer100g: 2.7, carbsPer100g: 25.5, fatPer100g: 0.9, fiberPer100g: 1.8, defaultUnit: '碗', defaultAmount: 150, portionSizes: [50, 100, 150, 200, 250] },
  { id: 'f050', name: '紫薯', category: '主食', caloriesPer100g: 82, proteinPer100g: 1.6, carbsPer100g: 18.5, fatPer100g: 0.2, fiberPer100g: 1.7, defaultUnit: '个', defaultAmount: 200, portionSizes: [100, 150, 200, 300] },
]

export const foodCategories = ['全部', '主食', '肉类', '海鲜', '蛋奶', '豆制品', '蔬菜', '水果', '坚果', '补剂']

export function searchFoods(query: string, category?: string): FoodItem[] {
  let results = foodDatabase
  if (category && category !== '全部') {
    results = results.filter((f) => f.category === category)
  }
  if (query.trim()) {
    const q = query.trim().toLowerCase()
    results = results.filter((f) => f.name.toLowerCase().includes(q))
  }
  return results
}

export function calculateNutrition(food: FoodItem, grams: number): NutritionSummary {
  const multiplier = grams / 100
  return {
    calories: Math.round(food.caloriesPer100g * multiplier),
    protein: Math.round(food.proteinPer100g * multiplier * 10) / 10,
    carbs: Math.round(food.carbsPer100g * multiplier * 10) / 10,
    fat: Math.round(food.fatPer100g * multiplier * 10) / 10,
    fiber: Math.round(food.fiberPer100g * multiplier * 10) / 10
  }
}

export function sumNutrition(items: NutritionSummary[]): NutritionSummary {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: Math.round((acc.protein + item.protein) * 10) / 10,
      carbs: Math.round((acc.carbs + item.carbs) * 10) / 10,
      fat: Math.round((acc.fat + item.fat) * 10) / 10,
      fiber: Math.round((acc.fiber + item.fiber) * 10) / 10
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  )
}

export const COMMON_PORTIONS = [50, 100, 150, 200, 250, 300]

export function formatFoodEntry(foodName: string, grams: number): string {
  return `${foodName} ${grams}g`
}

export function parseFoodEntry(entry: string): { name: string; grams: number } | null {
  const match = entry.match(/^(.+?)\s*(\d+)g?$/)
  if (match) {
    return { name: match[1].trim(), grams: parseInt(match[2]) }
  }
  return null
}
