import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, LogOut, ChevronRight, User, Palette, BookOpen, Bell, BellOff } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useGoalStore } from '@/stores/goalStore'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useThemeStore } from '@/stores/themeStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { soundManager } from '@/utils/sound'
import { themeList } from '@/utils/themes'
import { requestNotificationPermission, checkNotificationPermission } from '@/utils/reminders'
import { DogDumbbell, DogTrophy, DogChart, DogDownload, DogNutrition, DogPhoto } from '@/components/AnimalIcons'
import type { ThemeId } from '@/types'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { currentUser, logout, updateAvatar } = useAuthStore()
  const { calendarData } = useCalendarStore()
  const { goals } = useGoalStore()
  const { categories, exercises } = useExerciseStore()
  const { currentThemeId, setTheme } = useThemeStore()
  const { entries: diaryEntries, loadEntry, saveEntry } = useDiaryStore()

  const [showThemePicker, setShowThemePicker] = useState(false)
  const [showRecords, setShowRecords] = useState(false)
  const [showImages, setShowImages] = useState(false)
  const [showDiary, setShowDiary] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [diaryText, setDiaryText] = useState('')
  const [notificationEnabled, setNotificationEnabled] = useState(checkNotificationPermission())
  const fileInputRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (currentUser && showDiary) {
      loadEntry(today, currentUser.id)
    }
  }, [showDiary, currentUser, today, loadEntry])

  useEffect(() => {
    if (showDiary && diaryEntries[today]) {
      setDiaryText(diaryEntries[today].content)
    }
  }, [showDiary, diaryEntries, today])

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        updateAvatar(reader.result as string)
        soundManager.playSuccess()
      }
      reader.readAsDataURL(file)
    }
  }

  const handleLogout = () => {
    soundManager.playClick()
    logout()
    navigate('/login')
  }

  const handleThemeChange = (id: ThemeId) => {
    soundManager.playClick()
    setTheme(id)
  }

  const handleNotificationToggle = async () => {
    const granted = await requestNotificationPermission()
    setNotificationEnabled(granted)
    soundManager.playToggle()
  }

  const handleSaveDiary = async () => {
    if (currentUser && diaryText.trim()) {
      await saveEntry(today, currentUser.id, diaryText.trim())
      soundManager.playSuccess()
    }
  }

  const allTrainingImages = Object.entries(calendarData).flatMap(([date, d]) =>
    (d.trainingImages || []).map((img: string) => ({ date, img, type: 'training' as const }))
  )
  const allDietImages = Object.entries(calendarData).flatMap(([date, d]) =>
    (d.dietImages || []).map((img: string) => ({ date, img, type: 'diet' as const }))
  )
  const allImages = [...allTrainingImages, ...allDietImages]
  const imageDates = [...new Set(allImages.map((i) => i.date))].sort().reverse()
  const filteredImages = selectedDate ? allImages.filter((i) => i.date === selectedDate) : allImages

  const stats = {
    trainingDays: Object.values(calendarData).filter((d) => d.bodyPart).length,
    dietRecords: Object.values(calendarData).filter((d) => d.breakfast.length > 0 || d.lunch.length > 0 || d.dinner.length > 0).length,
    goalsTotal: goals.length,
    goalsCompleted: goals.filter((g) => g.status === 'completed').length,
    categories: categories.length,
    exercises: exercises.length
  }

  const goalRate = stats.goalsTotal > 0 ? Math.round((stats.goalsCompleted / stats.goalsTotal) * 100) : 0

  return (
    <div className="page-container">
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="relative w-20 h-20 rounded-full flex items-center justify-center overflow-hidden border-2 border-dashed transition-colors bounce-click"
            style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg)' }}
          >
            {currentUser?.avatar ? (
              <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User size={32} style={{ color: 'var(--color-nav-inactive)' }} />
            )}
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <Camera size={20} className="text-white" />
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </button>
          <div className="flex-1">
            <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>{currentUser?.username}</h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-nav-inactive)' }}>健身小白成长中</p>
            <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${goalRate}%`,
                  backgroundColor: 'var(--color-primary)'
                }}
              />
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--color-nav-inactive)' }}>目标完成率 {goalRate}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        {[
          { icon: DogDumbbell, label: '训练天数', value: stats.trainingDays },
          { icon: DogNutrition, label: '饮食记录', value: stats.dietRecords },
          { icon: DogTrophy, label: '完成率', value: `${goalRate}%` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-3 text-center">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}
            >
              <Icon size={26} />
            </div>
            <p className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>{value}</p>
            <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-nav-inactive)' }}>{label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2.5 mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider px-1" style={{ color: 'var(--color-nav-inactive)' }}>功能</h3>

        <button
          onClick={() => { soundManager.playOpen(); navigate('/stats') }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <DogChart size={28} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>数据统计</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>图表分析训练与饮食数据</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); navigate('/nutrition') }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <DogNutrition size={28} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>营养分析</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>追踪卡路里和营养成分</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); navigate('/badges') }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <DogTrophy size={28} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>成就徽章</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>解锁健身成就徽章</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); navigate('/export') }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <DogDownload size={28} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>数据导出</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>导出CSV、PDF格式数据</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); setShowThemePicker(true) }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <Palette size={18} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>主题切换</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>选择你喜欢的风格</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); setShowDiary(true) }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <BookOpen size={18} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>今日日记</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>记录你的健身心路</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); setShowImages(true) }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <DogPhoto size={28} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>照片墙</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>按日期查看照片 ({allImages.length})</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={handleNotificationToggle}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              {notificationEnabled ? <Bell size={18} /> : <BellOff size={18} />}
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>目标提醒</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>
                {notificationEnabled ? '已开启通知' : '点击开启通知'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>

        <button
          onClick={() => { soundManager.playOpen(); setShowRecords(true) }}
          className="card w-full p-4 flex items-center justify-between text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}>
              <DogDumbbell size={28} />
            </div>
            <div>
              <p className="font-medium" style={{ color: 'var(--color-primary)' }}>训练记录</p>
              <p className="text-xs" style={{ color: 'var(--color-nav-inactive)' }}>查看所有训练计划</p>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--color-border)' }} />
        </button>
      </div>

      <button onClick={handleLogout} className="w-full py-3.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors" style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-nav-inactive)', border: '1px solid var(--color-border)' }}>
        <LogOut size={18} />
        退出登录
      </button>

      {showThemePicker && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 max-h-[80vh] overflow-y-auto modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">选择主题</h3>
              <button onClick={() => { soundManager.playClose(); setShowThemePicker(false) }} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                <ChevronRight size={20} className="rotate-90" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {themeList.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleThemeChange(theme.id)}
                  className="p-3 rounded-2xl border-2 transition-all bounce-click"
                  style={{
                    borderColor: currentThemeId === theme.id ? theme.colors.primary : 'transparent',
                    backgroundColor: theme.colors.bg
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{theme.emoji}</span>
                    <span className="text-xs font-medium" style={{ color: theme.colors.primary }}>{theme.name}</span>
                  </div>
                  <div className="flex gap-1">
                    {[theme.colors.primary, theme.colors.accent, theme.colors.secondary].map((c, i) => (
                      <div key={i} className="w-5 h-5 rounded-full" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showDiary && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 max-h-[80vh] flex flex-col modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h3 className="text-lg font-bold">今日日记</h3>
              <button onClick={() => { soundManager.playClose(); setShowDiary(false) }} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                <ChevronRight size={20} className="rotate-90" />
              </button>
            </div>
            <p className="text-xs mb-3" style={{ color: 'var(--color-nav-inactive)' }}>{today}</p>
            <textarea
              value={diaryText}
              onChange={(e) => setDiaryText(e.target.value)}
              placeholder="记录今天的健身心路历程..."
              className="input-field flex-1 min-h-[200px] resize-none"
            />
            <div className="shrink-0 pt-4 border-t border-neutral-100">
              <button onClick={handleSaveDiary} className="w-full btn-primary py-3.5 text-base">
                保存日记
              </button>
            </div>
          </div>
        </div>
      )}

      {showImages && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-md rounded-3xl p-6 max-h-[80vh] overflow-y-auto modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">照片墙</h3>
              <button onClick={() => { soundManager.playClose(); setShowImages(false); setSelectedDate(null) }} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                <ChevronRight size={20} className="rotate-90" />
              </button>
            </div>

            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedDate(null)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: !selectedDate ? 'var(--color-primary)' : 'var(--color-bg)',
                  color: !selectedDate ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
                }}
              >
                全部
              </button>
              {imageDates.map((date) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: selectedDate === date ? 'var(--color-primary)' : 'var(--color-bg)',
                    color: selectedDate === date ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
                  }}
                >
                  {date}
                </button>
              ))}
            </div>

            {filteredImages.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {filteredImages.map((item, index) => (
                  <div key={index} className="relative aspect-square">
                    <img src={item.img} alt="" className="w-full h-full object-cover rounded-xl" />
                    <span className="absolute bottom-1 left-1 text-[10px] bg-black/50 text-white px-1.5 py-0.5 rounded-lg">
                      {item.date.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <DogPhoto size={48} />
                <p className="text-neutral-400 text-sm">还没有照片</p>
              </div>
            )}
          </div>
        </div>
      )}

      {showRecords && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-md rounded-3xl p-6 max-h-[80vh] overflow-y-auto modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">训练记录</h3>
              <button onClick={() => { soundManager.playClose(); setShowRecords(false) }} className="p-2 rounded-xl hover:bg-neutral-100 bounce-click">
                <ChevronRight size={20} className="rotate-90" />
              </button>
            </div>
            <div className="space-y-3">
              {Object.values(calendarData)
                .filter((day) => day.bodyPart || day.trainingExercises.length > 0)
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((day) => (
                  <div key={day.date} className="card p-4">
                    <p className="text-xs mb-2" style={{ color: 'var(--color-nav-inactive)' }}>{day.date}</p>
                    {day.bodyPart && <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-primary)' }}>{day.bodyPart}</p>}
                    <div className="flex flex-wrap gap-1">
                      {day.trainingExercises.map((ex, i) => (
                        <span key={i} className="text-xs px-2 py-1 rounded-lg" style={{ backgroundColor: 'var(--color-bg)' }}>{ex}</span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
