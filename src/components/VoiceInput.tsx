import { createContext, useContext, useState, useCallback, useRef, useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Capacitor } from '@capacitor/core'
import { SpeechRecognition } from '@capacitor-community/speech-recognition'
import { useAuthStore } from '@/stores/authStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useGoalStore } from '@/stores/goalStore'
import { useSwimStore, calculateSwimCalories } from '@/stores/swimStore'
import { soundManager } from '@/utils/sound'
import { searchFoods, calculateNutrition, foodDatabase, type FoodItem } from '@/utils/nutrition'

interface VoiceResult {
  type: 'training' | 'diet' | 'goal' | 'swim' | 'unknown'
  data: Record<string, any>
}

interface VoiceInputContextType {
  isListening: boolean
  transcript: string
  isProcessing: boolean
  lastResult: VoiceResult | null
  error: string | null
  toggleVoice: () => void
  apiKey: string
  setApiKey: (key: string) => void
  showSettings: boolean
  setShowSettings: (show: boolean) => void
  isSupported: boolean
}

const VoiceInputContext = createContext<VoiceInputContextType>({
  isListening: false,
  transcript: '',
  isProcessing: false,
  lastResult: null,
  error: null,
  toggleVoice: () => {},
  apiKey: '',
  setApiKey: () => {},
  showSettings: false,
  setShowSettings: () => {},
  isSupported: false
})

export const useVoiceInput = () => useContext(VoiceInputContext)

const ENCRYPT_KEY = 'fd_app_v1'

function simpleEncrypt(text: string): string {
  return btoa(encodeURIComponent(text).split('').reverse().join('') + ENCRYPT_KEY)
}

function simpleDecrypt(encoded: string): string {
  try {
    const decoded = atob(encoded)
    const withoutKey = decoded.slice(0, -ENCRYPT_KEY.length)
    return decodeURIComponent(withoutKey.split('').reverse().join(''))
  } catch {
    return ''
  }
}

function getStoredApiKey(): string {
  try {
    const stored = localStorage.getItem('voice_api_key')
    return stored ? simpleDecrypt(stored) : ''
  } catch {
    return ''
  }
}

function storeApiKey(key: string) {
  if (key) {
    localStorage.setItem('voice_api_key', simpleEncrypt(key))
  } else {
    localStorage.removeItem('voice_api_key')
  }
}

const MEAL_KEYWORDS: Record<string, string> = {
  '早餐': 'breakfast', '早饭': 'breakfast', '早上': 'breakfast', '早晨': 'breakfast', '清早': 'breakfast',
  '午餐': 'lunch', '午饭': 'lunch', '中午': 'lunch', '午间': 'lunch',
  '晚餐': 'dinner', '晚饭': 'dinner', '晚上': 'dinner', '晚间': 'dinner', '夜里': 'dinner', '夜宵': 'dinner',
}

const BODY_PART_KEYWORDS: Record<string, string> = {
  '胸': '胸部', '胸肌': '胸部', '卧推': '胸部', '背': '背部', '背肌': '背部', '引体': '背部', '划船': '背部',
  '腿': '腿部', '深蹲': '腿部', '蹲': '腿部', '肩': '肩部', '推举': '肩部', '臂': '手臂', '二头': '手臂',
  '三头': '手臂', '核心': '核心', '腹': '核心', '腹肌': '核心', '臀': '臀部', '臀推': '臀部',
}

const QUANTITY_MAP: Record<string, number> = {
  '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5,
  '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
  '半': 0.5, '零': 0,
}

const FOOD_ALIASES: Record<string, string> = {
  '鸡胸': '鸡胸肉', '鸡腿肉': '鸡腿', '瘦牛肉': '牛肉(瘦)', '瘦猪肉': '猪肉(瘦)',
  '牛排': '牛肉(瘦)', '猪排': '猪肉(瘦)', '三文鱼刺身': '三文鱼', '大虾': '虾',
  '明虾': '虾', '基围虾': '虾', '白粥': '粥(白粥)', '小米粥': '粥(白粥)',
  '全麦吐司': '全麦面包', '吐司': '全麦面包', '西蓝花': '西兰花', '西红柿': '番茄',
  '洋芋': '土豆', '马铃薯': '土豆', '地瓜': '红薯', '山芋': '红薯',
  '果仁': '花生', '牛油果': '牛油果', '鸡蛋清': '鸡蛋白', '蛋白': '鸡蛋白',
  '蛋黄': '鸡蛋', '鲜奶': '牛奶', '纯牛奶': '牛奶', '鲜榨果汁': '橙子',
  '奇异果': '猕猴桃', '火龙果': '蓝莓', '圣女果': '番茄',
  '米饭一碗': '米饭', '一碗米饭': '米饭', '一杯牛奶': '牛奶',
  '一个鸡蛋': '鸡蛋', '一个苹果': '苹果', '一根香蕉': '香蕉',
}

const CONTAINER_UNIT_GRAMS: Record<string, number> = {
  '碗': 150, '杯': 250, '个': 60, '块': 150, '片': 40,
  '根': 200, '份': 150, '把': 30, '勺': 40, '条': 150,
  '盘': 200, '碟': 100, '袋': 100, '包': 80, '瓶': 500,
  '罐': 330, '桶': 500, '盒': 200, '口': 30, '块儿': 150,
  '大碗': 300, '小碗': 100, '大杯': 400, '小杯': 150,
}

function normalizeFoodName(text: string): string {
  let name = text.trim()
  for (const [alias, standard] of Object.entries(FOOD_ALIASES)) {
    if (name === alias) {
      name = standard
      break
    }
  }
  return name
}

function fuzzyMatchFood(inputName: string): FoodItem | null {
  const normalizedName = normalizeFoodName(inputName)
  const exactMatch = searchFoods(normalizedName)
  if (exactMatch.length > 0) return exactMatch[0]

  for (const food of foodDatabase) {
    if (normalizedName.includes(food.name) || food.name.includes(normalizedName)) {
      return food
    }
  }

  for (const [alias, standard] of Object.entries(FOOD_ALIASES)) {
    if (inputName.includes(alias)) {
      const matched = searchFoods(standard)
      if (matched.length > 0) return matched[0]
    }
  }

  return null
}

function parseChineseNumber(text: string): number | null {
  const match = text.match(/(\d+)/)
  if (match) return parseInt(match[1])
  for (const [cn, num] of Object.entries(QUANTITY_MAP)) {
    if (text.includes(cn)) return num
  }
  return null
}

function inferMealByTime(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 10) return 'breakfast'
  if (hour >= 10 && hour < 14) return 'lunch'
  if (hour >= 14 && hour < 17) return 'lunch'
  return 'dinner'
}

function extractGrams(text: string, foodName: string, defaultGrams: number): number {
  const foodIndex = text.indexOf(foodName)
  const textAfter = foodIndex >= 0 ? text.substring(foodIndex + foodName.length) : text
  const textBefore = foodIndex >= 0 ? text.substring(0, foodIndex) : ''

  const directGramsMatch = textAfter.match(/^\s*(\d+(?:\.\d+)?)\s*(克|g|G|千克|kg|KG)/) ||
    text.match(new RegExp(`${escapeRegExp(foodName)}[^\\d]*(\\d+(?:\\.\\d+)?)\\s*(克|g|G|千克|kg|KG)`))
  if (directGramsMatch) {
    const val = parseFloat(directGramsMatch[1])
    const unit = directGramsMatch[2]
    if (unit === '千克' || unit.toLowerCase() === 'kg') return val * 1000
    return val
  }

  const traditionalMatch = textAfter.match(/^\s*(\d+(?:\.\d+)?)\s*(斤|公斤|两)/) ||
    textBefore.match(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(斤|公斤|两)\\s*${escapeRegExp(foodName)}`)) ||
    text.match(new RegExp(`${escapeRegExp(foodName)}[^\\d]*(\\d+(?:\\.\\d+)?)\\s*(斤|公斤|两)`))
  if (traditionalMatch) {
    const val = parseFloat(traditionalMatch[1])
    const unit = traditionalMatch[2]
    if (unit === '斤') return val * 500
    if (unit === '公斤') return val * 1000
    if (unit === '两') return val * 50
  }

  const containerMatch = textAfter.match(/^\s*(大|小)?(碗|杯|个|块|片|根|份|把|勺|条|盘|碟|袋|包|瓶|罐|桶|盒)/) ||
    textBefore.match(new RegExp(`(一|两|三|四|五|半|\\d+)\\s*(大|小)?(碗|杯|个|块|片|根|份|把|勺|条|盘|碟|袋|包|瓶|罐|桶|盒)\\s*${escapeRegExp(foodName)}`))
  if (containerMatch) {
    const sizePrefix = containerMatch[1] || containerMatch[2] || ''
    const unit = containerMatch[2] || containerMatch[3]
    const qtyText = containerMatch[0].match(/^(一|两|三|四|五|半|\d+)/)
    const qty = qtyText ? (parseChineseNumber(qtyText[1]) || 1) : 1
    const unitKey = sizePrefix ? `${sizePrefix}${unit}` : unit
    const gramsPerUnit = CONTAINER_UNIT_GRAMS[unitKey] || CONTAINER_UNIT_GRAMS[unit] || defaultGrams
    return gramsPerUnit * qty
  }

  const qtyBeforeMatch = textBefore.match(/(一|两|三|四|五|六|七|八|九|十|半|\d+)\s*$/)
  if (qtyBeforeMatch) {
    const qty = parseChineseNumber(qtyBeforeMatch[1])
    if (qty && qty > 0) return defaultGrams * qty
  }

  return defaultGrams
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function localParseVoice(text: string): VoiceResult {
  let mealType = ''
  for (const [keyword, meal] of Object.entries(MEAL_KEYWORDS)) {
    if (text.includes(keyword)) {
      mealType = meal
      break
    }
  }
  if (!mealType) {
    mealType = inferMealByTime()
  }

  const foodItems: string[] = []
  const processedRanges: [number, number][] = []

  const sortedFoods = [...foodDatabase].sort((a, b) => b.name.length - a.name.length)

  for (const food of sortedFoods) {
    let searchIndex = 0
    while (searchIndex < text.length) {
      const idx = text.indexOf(food.name, searchIndex)
      if (idx === -1) break

      const endIdx = idx + food.name.length
      const overlaps = processedRanges.some(([s, e]) => (idx >= s && idx < e) || (endIdx > s && endIdx <= e))
      if (!overlaps) {
        const grams = extractGrams(text, food.name, food.defaultAmount)
        const entry = `${food.name} ${Math.round(grams)}g`
        if (!foodItems.includes(entry)) {
          foodItems.push(entry)
        }
        processedRanges.push([idx, endIdx])
      }
      searchIndex = endIdx
    }
  }

  for (const [alias, standardName] of Object.entries(FOOD_ALIASES)) {
    if (foodItems.some(item => item.startsWith(standardName))) continue
    if (text.includes(alias)) {
      const matchedFood = searchFoods(standardName)
      if (matchedFood.length > 0) {
        const grams = extractGrams(text, alias, matchedFood[0].defaultAmount)
        const entry = `${standardName} ${Math.round(grams)}g`
        if (!foodItems.includes(entry)) {
          foodItems.push(entry)
        }
      }
    }
  }

  let bodyPart = ''
  const exerciseItems: string[] = []
  for (const [keyword, part] of Object.entries(BODY_PART_KEYWORDS)) {
    if (text.includes(keyword)) {
      bodyPart = part
      break
    }
  }

  const exerciseKeywords = ['卧推', '深蹲', '硬拉', '引体向上', '划船', '推举', '弯举', '飞鸟', '卷腹', '平板支撑', '臀推', '侧平举', '高位下拉', '腿举', '腿弯举', '哑铃', '杠铃', '拉力器', '绳索']
  for (const ex of exerciseKeywords) {
    if (text.includes(ex) && !exerciseItems.includes(ex)) {
      exerciseItems.push(ex)
    }
  }

  const swimMatch = text.match(/游[了过]?\s*(\d+)\s*米/)
  const durationMatch = text.match(/(\d+)\s*分钟/)
  if (swimMatch) {
    return {
      type: 'swim',
      data: {
        distance: parseInt(swimMatch[1]),
        duration: durationMatch ? parseInt(durationMatch[1]) : 30,
        strokeType: text.includes('蛙泳') ? 'breaststroke' : text.includes('仰泳') ? 'backstroke' : text.includes('蝶泳') ? 'butterfly' : 'freestyle'
      }
    }
  }

  if (foodItems.length > 0) {
    return { type: 'diet', data: { meal: mealType, items: foodItems } }
  }

  if (bodyPart || exerciseItems.length > 0) {
    return { type: 'training', data: { bodyPart, exercises: exerciseItems } }
  }

  const goalKeywords = ['目标', '计划', '坚持', '每天', '每周', '想要', '希望', '争取']
  if (goalKeywords.some(k => text.includes(k))) {
    return { type: 'goal', data: { content: text, deadline: '' } }
  }

  if (text.length > 2) {
    const gramsMatch = text.match(/(\d+(?:\.\d+)?)\s*(克|g|G|斤|公斤|两|千克|kg)/)
    const cleanText = text.replace(/^(我今天|今天|我)?(早|中|晚)(餐|饭)?[吃了喝了]+/, '').trim()
    const traditionalMatch = text.match(/(\d+(?:\.\d+)?)\s*(斤|公斤|两)/)
    
    let grams = 100
    let itemText = cleanText
    
    if (gramsMatch) {
      const val = parseFloat(gramsMatch[1])
      const unit = gramsMatch[2]
      if (unit === '斤') grams = val * 500
      else if (unit === '公斤') grams = val * 1000
      else if (unit === '两') grams = val * 50
      else if (unit === '千克' || unit.toLowerCase() === 'kg') grams = val * 1000
      else grams = val
      itemText = cleanText.replace(/\d+(?:\.\d+)?\s*(克|g|G|斤|公斤|两|千克|kg)/, '').trim()
    } else if (traditionalMatch) {
      const val = parseFloat(traditionalMatch[1])
      const unit = traditionalMatch[2]
      if (unit === '斤') grams = val * 500
      else if (unit === '公斤') grams = val * 1000
      else if (unit === '两') grams = val * 50
      itemText = cleanText.replace(/\d+(?:\.\d+)?\s*(斤|公斤|两)/, '').trim()
    }

    if (itemText) {
      return { type: 'diet', data: { meal: mealType, items: [`${itemText} ${Math.round(grams)}g`] } }
    }
  }

  return { type: 'unknown', data: {} }
}

async function parseWithDeepseek(text: string, apiKey: string): Promise<VoiceResult> {
  const foodList = foodDatabase.map(f => `${f.name}(${f.defaultAmount}g/${f.defaultUnit})`).join('、')
  const now = new Date()
  const currentHour = now.getHours()
  const currentTimeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(currentHour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  let timeHint = ''
  if (currentHour >= 5 && currentHour < 10) timeHint = '当前是早晨，默认为早餐'
  else if (currentHour >= 10 && currentHour < 14) timeHint = '当前是中午，默认为午餐'
  else if (currentHour >= 14 && currentHour < 17) timeHint = '当前是下午，默认为午餐'
  else timeHint = '当前是晚上，默认为晚餐'

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是一个专业的健身饮食数据解析助手。用户通过语音输入健身或饮食相关内容，你需要将其精准解析为结构化JSON数据。

当前时间：${currentTimeStr}（${timeHint}）

【返回格式规则】
只返回纯JSON，不要任何其他文字、标记或解释。如果无法识别，返回：{"type":"unknown","data":{}}

【类型判断与格式】

1. 饮食记录(type: "diet"):
{"type":"diet","data":{"meal":"breakfast","items":["鸡蛋 60g","牛奶 250g","米饭 200g"]}}

meal映射规则：
- 早餐/早饭/早上/早晨/清早/早点 → breakfast
- 午餐/午饭/中午/午间/午饭 → lunch  
- 晚餐/晚饭/晚上/晚间/夜里/夜宵 → dinner
- 未提及用餐时间：根据当前时间判断（${timeHint}）

items格式规则（关键！）：
- 每项格式必须是："食物名 克数g"（注意：克数是纯数字+g，不要带"克"字）
- 克数必须为整数

克数推算规则（优先级从高到低）：
① 用户明确说了克数：直接使用
  - "200克鸡胸肉" → "鸡胸肉 200g"
  - "半斤牛肉" → "牛肉(瘦) 250g"（1斤=500g，半斤=250g）
  - "三两猪肉" → "猪肉(瘦) 150g"（1两=50g）
② 用户用了容器量词：按常见份量换算
  - "一碗米饭" → "米饭 150g"  "两碗米饭" → "米饭 300g"
  - "一杯牛奶" → "牛奶 250g"  "大杯牛奶" → "牛奶 400g"
  - "一个鸡蛋" → "鸡蛋 60g"   "两个鸡蛋" → "鸡蛋 120g"
  - "一块鸡胸肉" → "鸡胸肉 150g"
  - "一片全麦面包" → "全麦面包 40g"
  - "一根香蕉" → "香蕉 120g"
  - "一盘西兰花" → "西兰花 200g"
  - "一把花生" → "花生 30g"
  - "一勺蛋白粉" → "蛋白粉 30g"
③ 用户只说了食物名：使用系统默认克数

食物名称标准化：
- 系统已知食物：${foodList}
- 如果用户提到的食物在列表中，必须使用列表中的标准名称
- 别名映射：鸡胸→鸡胸肉、牛排→牛肉(瘦)、西红柿→番茄、洋芋/马铃薯→土豆、地瓜→红薯、蛋白→鸡蛋白、白粥→粥(白粥)、吐司→全麦面包、奇异果→猕猴桃
- 不在列表中的食物，使用用户原始表述

2. 训练记录(type: "training"):
{"type":"training","data":{"bodyPart":"胸部","exercises":["卧推","飞鸟"]}}
- bodyPart可选: 胸部/背部/腿部/肩部/手臂/核心/臀部/全身
- exercises为具体动作名称数组

3. 目标(type: "goal"):
{"type":"goal","data":{"content":"每天跑步30分钟","deadline":"2025-06-30"}}

4. 游泳记录(type: "swim"):
{"type":"swim","data":{"distance":1500,"duration":45,"strokeType":"freestyle"}}
- strokeType可选: freestyle/breaststroke/backstroke/butterfly/mixed

【复合输入处理】
如果用户一次说了多种类型的内容，选择最主要的一个类型返回。如果同时提到饮食和训练，优先返回饮食记录。

【示例】
用户："我中午吃了200克鸡胸肉和一碗米饭"
→ {"type":"diet","data":{"meal":"lunch","items":["鸡胸肉 200g","米饭 150g"]}}

用户："早上喝了一杯牛奶吃了两个鸡蛋"
→ {"type":"diet","data":{"meal":"breakfast","items":["牛奶 250g","鸡蛋 120g"]}}

用户："今天练了胸，做了卧推和飞鸟"
→ {"type":"training","data":{"bodyPart":"胸部","exercises":["卧推","飞鸟"]}}

用户："晚上吃了半斤牛肉"
→ {"type":"diet","data":{"meal":"dinner","items":["牛肉(瘦) 250g"]}}`
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.1,
      max_tokens: 400
    })
  })

  if (!response.ok) {
    throw new Error(`API调用失败: ${response.status}`)
  }

  const result = await response.json()
  const content = result.choices?.[0]?.message?.content || ''

  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return { type: 'unknown', data: {} }
  }

  return JSON.parse(jsonMatch[0]) as VoiceResult
}

async function applyVoiceResult(result: VoiceResult): Promise<boolean> {
  const { currentUser } = useAuthStore.getState()
  if (!currentUser) return false

  const today = new Date()
  const y = today.getFullYear()
  const m = String(today.getMonth() + 1).padStart(2, '0')
  const d = String(today.getDate()).padStart(2, '0')
  const dateStr = `${y}-${m}-${d}`

  const { updateTraining, updateDiet, loadDay } = useCalendarStore.getState()
  const { addGoal } = useGoalStore.getState()
  const { addRecord } = useSwimStore.getState()

  switch (result.type) {
    case 'training': {
      const { bodyPart, exercises } = result.data
      if (bodyPart || exercises?.length > 0) {
        await loadDay(dateStr, currentUser.id)
        const existing = useCalendarStore.getState().calendarData[dateStr]
        const currentExercises = existing?.trainingExercises || []
        const newExercises = [...currentExercises]
        for (const ex of (exercises || [])) {
          if (!newExercises.includes(ex)) {
            newExercises.push(ex)
          }
        }
        await updateTraining(dateStr, currentUser.id, bodyPart || existing?.bodyPart || '', newExercises)
        return true
      }
      break
    }
    case 'diet': {
      const { meal, items } = result.data
      if (items?.length > 0) {
        const mealType = meal || 'breakfast'
        const validMealTypes = ['breakfast', 'lunch', 'dinner'] as const
        if (!validMealTypes.includes(mealType as any)) break
        await loadDay(dateStr, currentUser.id)
        const existing = useCalendarStore.getState().calendarData[dateStr]
        const currentItems = (existing?.[mealType as 'breakfast' | 'lunch' | 'dinner'] as string[]) || []
        const newItems = [...currentItems]
        for (const item of items) {
          if (!newItems.includes(item)) {
            newItems.push(item)
          }
        }
        await updateDiet(dateStr, currentUser.id, mealType as 'breakfast' | 'lunch' | 'dinner', newItems)
        return true
      }
      break
    }
    case 'goal': {
      const { content, deadline } = result.data
      if (content) {
        await addGoal({
          userId: currentUser.id,
          content,
          deadline: deadline || dateStr,
          status: 'pending',
          createdAt: new Date().toISOString(),
          remindersEnabled: false
        })
        return true
      }
      break
    }
    case 'swim': {
      const { distance, duration, strokeType } = result.data
      if (distance && duration) {
        const calories = calculateSwimCalories(distance, duration)
        await addRecord({
          userId: currentUser.id,
          date: dateStr,
          distance,
          duration,
          strokeType: strokeType || 'freestyle',
          calories,
          notes: '',
          createdAt: new Date().toISOString()
        })
        return true
      }
      break
    }
  }
  return false
}

function checkWebSpeechSupport(): boolean {
  return !!(typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition))
}

async function checkNativeSpeechSupport(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false
  try {
    const available = await SpeechRecognition.available()
    return available.available
  } catch {
    return false
  }
}

async function requestNativePermission(): Promise<boolean> {
  try {
    const permission = await SpeechRecognition.requestPermissions()
    return permission.speechRecognition === 'granted' || permission.speechRecognition === 'prompt'
  } catch {
    return false
  }
}

const MEAL_LABELS: Record<string, string> = {
  breakfast: '早餐', lunch: '午餐', dinner: '晚餐'
}

function getResultSummary(result: VoiceResult): string {
  switch (result.type) {
    case 'diet': {
      const { meal, items } = result.data
      const mealLabel = MEAL_LABELS[meal] || '饮食'
      return `${mealLabel}：${(items || []).join('、')}`
    }
    case 'training': {
      const { bodyPart, exercises } = result.data
      return `${bodyPart || '训练'}${exercises?.length > 0 ? '：' + exercises.join('、') : ''}`
    }
    case 'goal': {
      return result.data.content || '目标'
    }
    case 'swim': {
      const { distance, duration } = result.data
      return `游泳 ${distance}米 ${duration}分钟`
    }
    default:
      return '未识别'
  }
}

export function VoiceInputProvider({ children }: { children: ReactNode }) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [pendingResult, setPendingResult] = useState<VoiceResult | null>(null)
  const [lastResult, setLastResult] = useState<VoiceResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [apiKey, setApiKeyState] = useState(getStoredApiKey)
  const [showSettings, setShowSettings] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<any>(null)

  const setApiKey = useCallback((key: string) => {
    setApiKeyState(key)
    storeApiKey(key)
  }, [])

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      checkNativeSpeechSupport().then((available) => {
        setIsSupported(available)
      })
    } else {
      setIsSupported(checkWebSpeechSupport())
    }
  }, [])

  const processTranscript = useCallback(async (text: string) => {
    if (!text.trim()) {
      setError('未检测到语音内容，请重试')
      return
    }

    setIsProcessing(true)
    try {
      let result: VoiceResult

      if (apiKey) {
        try {
          result = await parseWithDeepseek(text, apiKey)
        } catch {
          result = localParseVoice(text)
        }
      } else {
        result = localParseVoice(text)
      }

      if (result.type === 'unknown') {
        setError('未能识别语音内容，请尝试更明确的表述，如"我中午吃了200克米饭和一个鸡蛋"')
        setLastResult(null)
      } else {
        setPendingResult(result)
      }
    } catch (err: any) {
      setError(err.message || '语音处理失败')
      soundManager.playDelete()
    } finally {
      setIsProcessing(false)
    }
  }, [apiKey])

  const confirmResult = useCallback(async () => {
    if (!pendingResult) return
    const applied = await applyVoiceResult(pendingResult)
    if (applied) {
      soundManager.playSuccess()
      setLastResult(pendingResult)
    }
    setPendingResult(null)
  }, [pendingResult])

  const cancelResult = useCallback(() => {
    setPendingResult(null)
    soundManager.playDelete()
  }, [])

  const startWebSpeechRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('您的浏览器不支持语音识别，请使用Chrome浏览器')
      setShowSettings(true)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'zh-CN'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
      soundManager.playClick()
    }

    recognition.onresult = (event: any) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript
        } else {
          interimTranscript += event.results[i][0].transcript
        }
      }

      setTranscript(finalTranscript || interimTranscript)

      if (finalTranscript) {
        setIsListening(false)
        processTranscript(finalTranscript)
      }
    }

    recognition.onerror = (event: any) => {
      setIsListening(false)
      if (event.error === 'no-speech') {
        setError('未检测到语音，请重试')
      } else if (event.error === 'not-allowed') {
        setError('请允许麦克风权限后重试')
        setShowSettings(true)
      } else if (event.error === 'audio-capture') {
        setError('未找到麦克风设备，请检查设备连接')
      } else if (event.error === 'network') {
        setError('网络错误，请检查网络连接后重试')
      } else {
        setError(`语音识别错误: ${event.error}`)
      }
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }, [processTranscript])

  const startNativeSpeechRecognition = useCallback(async () => {
    try {
      const hasPermission = await requestNativePermission()
      if (!hasPermission) {
        setError('请允许麦克风权限后重试')
        setShowSettings(true)
        return
      }

      setIsListening(true)
      soundManager.playClick()

      await SpeechRecognition.start({
        language: 'zh-CN',
        partialResults: true,
        popup: false,
      })

      let finalText = ''

      SpeechRecognition.addListener('partialResults', (data: any) => {
        if (data.results?.length > 0) {
          finalText = data.results[0]
          setTranscript(finalText)
        }
      })

      const handleStop = async () => {
        setIsListening(false)
        SpeechRecognition.removeAllListeners()
        if (finalText) {
          await processTranscript(finalText)
        } else {
          setError('未检测到语音，请重试')
        }
      }

      SpeechRecognition.addListener('listeningState', (state: any) => {
        if (state.status === 'stopped') {
          handleStop()
        }
      })

      setTimeout(async () => {
        if (isListening) {
          try {
            await SpeechRecognition.stop()
          } catch {}
          if (finalText) {
            await handleStop()
          } else {
            setIsListening(false)
            SpeechRecognition.removeAllListeners()
            setError('语音识别超时，请重试')
          }
        }
      }, 15000)

    } catch (e: any) {
      setIsListening(false)
      SpeechRecognition.removeAllListeners()
      if (e?.message?.includes('permission') || e?.message?.includes('denied')) {
        setError('请允许麦克风权限后重试')
        setShowSettings(true)
      } else if (e?.message?.includes('not available') || e?.message?.includes('not supported')) {
        setError('此设备不支持语音识别功能')
      } else {
        setError(`语音识别启动失败: ${e?.message || '未知错误'}`)
      }
    }
  }, [processTranscript, isListening])

  const toggleVoice = useCallback(() => {
    if (isListening) {
      if (Capacitor.isNativePlatform()) {
        SpeechRecognition.stop().catch(() => {})
      } else {
        recognitionRef.current?.stop()
      }
      setIsListening(false)
      return
    }

    setError(null)
    setTranscript('')
    setLastResult(null)
    setPendingResult(null)

    if (Capacitor.isNativePlatform()) {
      startNativeSpeechRecognition()
    } else {
      startWebSpeechRecognition()
    }
  }, [isListening, startNativeSpeechRecognition, startWebSpeechRecognition])

  const dismissError = useCallback(() => {
    setError(null)
  }, [])

  const dismissResult = useCallback(() => {
    setLastResult(null)
  }, [])

  const confirmPortal = pendingResult ? createPortal(
    <div
      className="fixed inset-0 bg-black/60 flex items-end justify-center fade-enter"
      style={{ zIndex: 9999 }}
      onClick={(e) => { if (e.target === e.currentTarget) cancelResult() }}
    >
      <div className="w-full max-w-lg rounded-t-3xl shadow-2xl p-6 animate-slide-up" style={{ backgroundColor: 'var(--color-card-bg, #ffffff)', color: 'var(--color-text, #171717)' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">确认语音记录</h3>
          <button onClick={cancelResult} className="p-2 rounded-xl hover:bg-neutral-100">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="mb-4 p-3 rounded-xl" style={{ backgroundColor: 'rgba(59,130,246,0.1)' }}>
          <p className="text-xs" style={{ color: '#3b82f6' }}>语音识别：{transcript}</p>
        </div>

        <div className="mb-4 p-4 rounded-xl" style={{ backgroundColor: 'var(--color-border, #f5f5f5)' }}>
          <p className="text-sm font-medium mb-2">
            {pendingResult.type === 'diet' && '🍽️ 饮食记录'}
            {pendingResult.type === 'training' && '💪 训练记录'}
            {pendingResult.type === 'goal' && '🎯 目标'}
            {pendingResult.type === 'swim' && '🏊 游泳记录'}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-text-secondary, #737373)' }}>
            {getResultSummary(pendingResult)}
          </p>

          {pendingResult.type === 'diet' && pendingResult.data.items && (
            <div className="mt-3 space-y-2">
              {pendingResult.data.items.map((item: string, idx: number) => {
                const nameMatch = item.match(/^(.+?)\s*(\d+)g$/)
                const name = nameMatch ? nameMatch[1] : item
                const grams = nameMatch ? parseInt(nameMatch[2]) : 0
                const food: FoodItem | undefined = fuzzyMatchFood(name) || undefined
                const nutrition = food && grams > 0 ? calculateNutrition(food, grams) : null

                return (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--color-card-bg, #ffffff)' }}>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium">{food ? food.name : name} {grams}g</span>
                      {food && food.name !== name && (
                        <span className="text-xs ml-1" style={{ color: 'var(--color-text-secondary, #a3a3a3)' }}>(原: {name})</span>
                      )}
                    </div>
                    {nutrition && (
                      <span className="text-xs flex-shrink-0" style={{ color: 'var(--color-text-secondary, #737373)' }}>
                        {nutrition.calories}kcal · P{nutrition.protein}g
                      </span>
                    )}
                  </div>
                )
              })}
              {(() => {
                const totalCal = pendingResult.data.items.reduce((sum: number, item: string) => {
                  const nameMatch = item.match(/^(.+?)\s*(\d+)g$/)
                  if (!nameMatch) return sum
                  const food = fuzzyMatchFood(nameMatch[1])
                  if (!food) return sum
                  return sum + calculateNutrition(food, parseInt(nameMatch[2])).calories
                }, 0)
                const totalProtein = pendingResult.data.items.reduce((sum: number, item: string) => {
                  const nameMatch = item.match(/^(.+?)\s*(\d+)g$/)
                  if (!nameMatch) return sum
                  const food = fuzzyMatchFood(nameMatch[1])
                  if (!food) return sum
                  return Math.round((sum + calculateNutrition(food, parseInt(nameMatch[2])).protein) * 10) / 10
                }, 0)
                return totalCal > 0 ? (
                  <div className="space-y-1 pt-2 mt-2" style={{ borderTop: '1px solid var(--color-border, #e5e5e5)' }}>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">总计热量</span>
                      <span className="text-sm font-bold" style={{ color: '#ef4444' }}>{totalCal} kcal</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs" style={{ color: 'var(--color-text-secondary, #737373)' }}>蛋白质</span>
                      <span className="text-xs font-medium" style={{ color: '#3b82f6' }}>{totalProtein}g</span>
                    </div>
                  </div>
                ) : null
              })()}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={cancelResult}
            className="flex-1 py-3.5 rounded-xl text-sm font-medium"
            style={{ backgroundColor: 'var(--color-border, #f5f5f5)', color: 'var(--color-text-secondary, #737373)' }}
          >
            取消
          </button>
          <button
            onClick={confirmResult}
            className="flex-1 py-3.5 rounded-xl text-sm font-medium text-white active:scale-[0.98] transition-transform"
            style={{ backgroundColor: '#22c55e' }}
          >
            确认添加
          </button>
        </div>
      </div>
    </div>,
    document.body
  ) : null

  return (
    <VoiceInputContext.Provider value={{
      isListening,
      transcript,
      isProcessing,
      lastResult,
      error,
      toggleVoice,
      apiKey,
      setApiKey,
      showSettings,
      setShowSettings,
      isSupported
    }}>
      {children}

      {(isListening || isProcessing || error || (lastResult && lastResult.type !== 'unknown')) && !pendingResult && (
        <div className="fixed bottom-20 left-4 right-4 z-50 max-w-md mx-auto animate-slide-up">
          <div className="rounded-2xl shadow-2xl border p-4" style={{
            backgroundColor: 'var(--color-card-bg, #ffffff)',
            borderColor: 'var(--color-border, #e5e5e5)',
            color: 'var(--color-text, #171717)'
          }}>
            {isListening && (
              <div className="flex items-center gap-3">
                <div className="voice-wave-container">
                  <div className="voice-wave">
                    <span></span><span></span><span></span><span></span><span></span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>正在聆听...</p>
                  {transcript && <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-text-secondary, #737373)' }}>{transcript}</p>}
                </div>
                <button onClick={toggleVoice} className="text-xs font-medium px-3 py-1.5 rounded-lg" style={{ color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)' }}>停止</button>
              </div>
            )}

            {isProcessing && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center animate-spin" style={{ backgroundColor: 'var(--color-primary, #3b82f6)' }}>
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>AI 正在处理...</p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-text-secondary, #737373)' }}>{transcript}</p>
                </div>
              </div>
            )}

            {error && !isListening && !isProcessing && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg" style={{ backgroundColor: 'rgba(239,68,68,0.1)' }}>⚠️</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: '#ef4444' }}>{error}</p>
                </div>
                <button onClick={dismissError} className="text-xs px-2 py-1 rounded" style={{ color: 'var(--color-text-secondary, #a3a3a3)' }}>关闭</button>
              </div>
            )}

            {lastResult && lastResult.type !== 'unknown' && !isProcessing && !error && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg" style={{ backgroundColor: 'rgba(34,197,94,0.1)' }}>✅</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: '#16a34a' }}>
                    {lastResult.type === 'training' && '训练记录已添加'}
                    {lastResult.type === 'diet' && '饮食记录已添加'}
                    {lastResult.type === 'goal' && '目标已创建'}
                    {lastResult.type === 'swim' && '游泳记录已添加'}
                  </p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-text-secondary, #737373)' }}>{getResultSummary(lastResult)}</p>
                </div>
                <button onClick={dismissResult} className="text-xs px-2 py-1 rounded" style={{ color: 'var(--color-text-secondary, #a3a3a3)' }}>关闭</button>
              </div>
            )}
          </div>
        </div>
      )}

      {confirmPortal}

      {showSettings && createPortal(
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center fade-enter"
          style={{ zIndex: 9999 }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowSettings(false) }}
        >
          <div className="w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 modal-center-enter shadow-2xl" style={{ backgroundColor: 'var(--color-card-bg, #ffffff)', color: 'var(--color-text, #171717)' }}>
            <h3 className="text-lg font-bold mb-4">语音输入设置</h3>

            {!isSupported && (
              <div className="mb-4 p-3 rounded-xl text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                ⚠️ 当前设备不支持语音识别功能。请使用Chrome浏览器或确保设备已安装语音识别服务。
              </div>
            )}

            <div className="mb-4 p-3 rounded-xl text-sm" style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>
              💡 语音输入支持本地解析，无需API密钥也可使用基础功能。配置Deepseek API密钥可获得更精准的语义理解。
            </div>

            <p className="text-xs mb-3" style={{ color: 'var(--color-text-secondary, #737373)' }}>
              Deepseek API密钥用于增强语音解析精度。密钥将加密存储在本地，不会上传到任何服务器。
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text)' }}>Deepseek API 密钥（可选）</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-xxxxxxxxxxxxxxxx"
                className="input-field"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 py-3 rounded-xl text-sm font-medium bounce-click"
                style={{ backgroundColor: 'var(--color-border, #f5f5f5)', color: 'var(--color-text-secondary, #737373)' }}
              >
                关闭
              </button>
              <button
                onClick={() => { setApiKey(apiKey); setShowSettings(false) }}
                className="flex-1 btn-primary py-3 text-sm"
              >
                保存
              </button>
            </div>
            <p className="text-[10px] mt-3 leading-relaxed" style={{ color: 'var(--color-text-secondary, #a3a3a3)' }}>
              获取API密钥：访问 platform.deepseek.com 注册并创建API密钥。
            </p>
          </div>
        </div>,
        document.body
      )}
    </VoiceInputContext.Provider>
  )
}
