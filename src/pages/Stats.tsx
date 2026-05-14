import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, TrendingUp, Utensils, Dumbbell, Target } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts'
import { useCalendarStore } from '@/stores/calendarStore'
import { useGoalStore } from '@/stores/goalStore'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useThemeStore } from '@/stores/themeStore'
import { soundManager } from '@/utils/sound'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316']

export default function StatsPage() {
  const navigate = useNavigate()
  const { calendarData } = useCalendarStore()
  const { goals } = useGoalStore()
  const { exercises, categories } = useExerciseStore()
  const { getThemeConfig } = useThemeStore()
  const themeConfig = getThemeConfig()
  const primaryColor = themeConfig.colors.primary

  const weeklyData = useMemo(() => {
    const days: { date: string; label: string; training: number; diet: number }[] = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const dateStr = `${y}-${m}-${day}`
      const data = calendarData[dateStr]
      days.push({
        date: dateStr,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        training: data?.bodyPart ? 1 : 0,
        diet: (data?.breakfast?.length || 0) + (data?.lunch?.length || 0) + (data?.dinner?.length || 0)
      })
    }
    return days
  }, [calendarData])

  const bodyPartData = useMemo(() => {
    const counts: Record<string, number> = {}
    Object.values(calendarData).forEach((d) => {
      if (d.bodyPart) {
        counts[d.bodyPart] = (counts[d.bodyPart] || 0) + 1
      }
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [calendarData])

  const goalData = useMemo(() => {
    const completed = goals.filter((g) => g.status === 'completed').length
    const pending = goals.filter((g) => g.status === 'pending').length
    return [
      { name: '已完成', value: completed },
      { name: '进行中', value: pending }
    ]
  }, [goals])

  const exerciseByCategory = useMemo(() => {
    return categories.map((cat) => ({
      name: cat.name,
      count: exercises.filter((e) => e.categoryId === cat.id).length
    })).filter((c) => c.count > 0)
  }, [categories, exercises])

  const totalTrainingDays = Object.values(calendarData).filter((d) => d.bodyPart).length
  const totalDietRecords = Object.values(calendarData).filter((d) => d.breakfast.length > 0 || d.lunch.length > 0 || d.dinner.length > 0).length
  const totalMeals = Object.values(calendarData).reduce((acc, d) => acc + d.breakfast.length + d.lunch.length + d.dinner.length, 0)

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => { soundManager.playClick(); navigate(-1) }}
          className="p-2 rounded-xl bg-white border border-neutral-100 bounce-click"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-neutral-900">数据统计</h2>
          <p className="text-xs text-neutral-500 mt-0.5">可视化分析你的健身饮食数据</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 mb-6">
        <div className="card p-3 text-center">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <Dumbbell size={16} />
          </div>
          <p className="text-lg font-bold text-neutral-900">{totalTrainingDays}</p>
          <p className="text-[10px] text-neutral-500">训练天数</p>
        </div>
        <div className="card p-3 text-center">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <Utensils size={16} />
          </div>
          <p className="text-lg font-bold text-neutral-900">{totalDietRecords}</p>
          <p className="text-[10px] text-neutral-500">饮食记录</p>
        </div>
        <div className="card p-3 text-center">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <Target size={16} />
          </div>
          <p className="text-lg font-bold text-neutral-900">{totalMeals}</p>
          <p className="text-[10px] text-neutral-500">总餐次</p>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} style={{ color: primaryColor }} />
          <h3 className="font-semibold text-neutral-900">近两周训练趋势</h3>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="training" fill="#3b82f6" radius={[4, 4, 0, 0]} name="训练" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <Utensils size={16} style={{ color: primaryColor }} />
          <h3 className="font-semibold text-neutral-900">近两周饮食记录</h3>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="diet" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="饮食条目" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {bodyPartData.length > 0 && (
        <div className="card p-4 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Dumbbell size={16} style={{ color: primaryColor }} />
            <h3 className="font-semibold text-neutral-900">训练部位分布</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-40 h-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={bodyPartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {bodyPartData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {bodyPartData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-neutral-600 flex-1 truncate">{item.name}</span>
                  <span className="text-xs font-medium text-neutral-900">{item.value}次</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {goalData.some((d) => d.value > 0) && (
        <div className="card p-4 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Target size={16} style={{ color: primaryColor }} />
            <h3 className="font-semibold text-neutral-900">目标完成情况</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={goalData}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={50}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#f59e0b" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {goalData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: index === 0 ? '#10b981' : '#f59e0b' }} />
                  <span className="text-xs text-neutral-600 flex-1">{item.name}</span>
                  <span className="text-xs font-medium text-neutral-900">{item.value}个</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {exerciseByCategory.length > 0 && (
        <div className="card p-4 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Dumbbell size={16} style={{ color: primaryColor }} />
            <h3 className="font-semibold text-neutral-900">动作分类统计</h3>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={exerciseByCategory} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={60} />
                <Tooltip />
                <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} name="动作数" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
