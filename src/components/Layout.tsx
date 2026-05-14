import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Calendar, Target, Dumbbell, User, LogOut, Mic, Loader2, Check } from 'lucide-react'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { useAuthStore } from '@/stores/authStore'
import { useGoalStore } from '@/stores/goalStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useThemeStore } from '@/stores/themeStore'
import GoalBanner from './GoalBanner'
import ParticleEffect from './ParticleEffect'
import { soundManager } from '@/utils/sound'
import { VoiceInputProvider, useVoiceInput } from '@/components/VoiceInput'

const navItems = [
  { path: '/', label: '日历', icon: Calendar },
  { path: '/goals', label: '目标', icon: Target },
  { path: '/exercises', label: '动作', icon: Dumbbell },
  { path: '/profile', label: '我的', icon: User },
]

function LayoutInner() {
  const location = useLocation()
  const navigate = useNavigate()
  const { currentUser, logout } = useAuthStore()
  const { goals, loadGoals } = useGoalStore()
  const { loadRecentDays, syncStatus } = useCalendarStore()
  const { currentThemeId, setTheme } = useThemeStore()
  const { isListening, toggleVoice } = useVoiceInput()

  useEffect(() => {
    if (currentUser) {
      loadGoals(currentUser.id)
      loadRecentDays(currentUser.id, 30)
    }
  }, [currentUser, loadGoals, loadRecentDays])

  useEffect(() => {
    setTheme(currentThemeId)
  }, [currentThemeId, setTheme])

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {})
      StatusBar.setStyle({ style: Style.Light }).catch(() => {})
      StatusBar.setBackgroundColor({ color: '#171717' }).catch(() => {})
    }
  }, [])

  const pendingGoals = goals.filter((g) => g.status === 'pending')

  const handleLogout = () => {
    soundManager.playClick()
    logout()
    navigate('/login')
  }

  const handleNav = (path: string) => {
    soundManager.playClick()
    navigate(path)
  }

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--color-bg)' }}>
      <ParticleEffect />

      <header
        className="px-4 py-3 sticky top-0 z-50 pt-safe"
        style={{
          background: 'var(--color-header-bg)',
          color: 'var(--color-header-text)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)'
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}
            >
              <Dumbbell size={18} />
            </div>
            <h1 className="text-base font-bold tracking-tight">练了吗</h1>
          </div>
          <div className="flex items-center gap-2">
            {syncStatus === 'syncing' && <Loader2 size={14} className="animate-spin opacity-50" />}
            {syncStatus === 'synced' && <Check size={14} className="opacity-50" />}
            <button
              onClick={toggleVoice}
              className={`p-2 rounded-xl transition-all bounce-click relative ${isListening ? 'animate-pulse' : ''}`}
              style={{ backgroundColor: isListening ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)', color: isListening ? 'var(--color-primary-text)' : 'inherit' }}
              title="语音输入"
            >
              <Mic size={16} />
              {isListening && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
              )}
            </button>
            <span className="text-sm opacity-70">{currentUser?.username}</span>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl transition-colors bounce-click"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <GoalBanner goals={pendingGoals} />

      <main className="safe-bottom relative z-10">
        <Outlet />
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 safe-bottom"
        style={{
          backgroundColor: 'var(--color-nav-bg)',
          borderTop: '1px solid var(--color-border)'
        }}
      >
        <div className="flex items-center justify-around py-2 px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            const Icon = item.icon
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className="nav-item bounce-click"
                style={{ color: isActive ? 'var(--color-nav-active)' : 'var(--color-nav-inactive)' }}
              >
                <div className={`relative ${isActive ? 'animate-bounce-soft' : ''}`}>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
                  {isActive && (
                    <span
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                      style={{ backgroundColor: 'var(--color-nav-active)' }}
                    />
                  )}
                </div>
                <span className="text-xs font-medium mt-0.5">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

export default function Layout() {
  return (
    <VoiceInputProvider>
      <LayoutInner />
    </VoiceInputProvider>
  )
}
