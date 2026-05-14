import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Trophy } from 'lucide-react'
import { useBadgeStore } from '@/stores/badgeStore'
import { useAuthStore } from '@/stores/authStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useGoalStore } from '@/stores/goalStore'
import { useSwimStore } from '@/stores/swimStore'
import { soundManager } from '@/utils/sound'
import { badgeDefinitions, tierColors, tierLabels, categoryLabels } from '@/utils/badges'

export default function BadgesPage() {
  const navigate = useNavigate()
  const { currentUser } = useAuthStore()
  const { badges, loadBadges, checkAndUnlock } = useBadgeStore()
  const { calendarData } = useCalendarStore()
  const { goals } = useGoalStore()
  const { records: swimRecords } = useSwimStore()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([])

  useEffect(() => {
    if (currentUser) {
      loadBadges(currentUser.id)
    }
  }, [currentUser, loadBadges])

  useEffect(() => {
    if (currentUser) {
      checkAndUnlock(currentUser.id, calendarData, goals, swimRecords).then((newBadges) => {
        if (newBadges.length > 0) {
          setNewlyUnlocked(newBadges.map((b) => b.id))
          soundManager.playSuccess()
          setTimeout(() => setNewlyUnlocked([]), 3000)
        }
      })
    }
  }, [currentUser, calendarData, goals, swimRecords, checkAndUnlock])

  const unlockedIds = useMemo(() => new Set(badges.map((b) => b.id)), [badges])

  const categories = ['all', ...Object.keys(categoryLabels)]

  const filteredBadges = useMemo(() => {
    if (activeCategory === 'all') return badgeDefinitions
    return badgeDefinitions.filter((b) => b.category === activeCategory)
  }, [activeCategory])

  const totalBadges = badgeDefinitions.length
  const unlockedCount = badges.length
  const progress = totalBadges > 0 ? Math.round((unlockedCount / totalBadges) * 100) : 0

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => { soundManager.playClick(); navigate(-1) }} className="p-2 rounded-xl bg-white border border-neutral-100 bounce-click">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-neutral-900">成就徽章</h2>
          <p className="text-xs text-neutral-500 mt-0.5">已解锁 {unlockedCount} / {totalBadges} 个成就</p>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFD70015', color: '#B8860B' }}>
            <Trophy size={24} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-neutral-900">成就进度</p>
            <p className="text-xs text-neutral-500">{progress}% 完成</p>
          </div>
          <span className="text-2xl font-bold text-amber-600">{unlockedCount}</span>
        </div>
        <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-amber-400 to-amber-600" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); soundManager.playClick() }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
            style={{
              backgroundColor: activeCategory === cat ? 'var(--color-primary)' : 'var(--color-bg)',
              color: activeCategory === cat ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
            }}
          >
            {cat === 'all' ? '全部' : categoryLabels[cat]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {filteredBadges.map((badge) => {
          const unlocked = unlockedIds.has(badge.id)
          const isNew = newlyUnlocked.includes(badge.id)
          const tier = tierColors[badge.tier]
          const unlockedBadge = badges.find((b) => b.id === badge.id)

          return (
            <div
              key={badge.id}
              className={`card p-3 relative transition-all ${isNew ? 'ring-2 ring-amber-400 scale-105' : ''}`}
              style={{
                opacity: unlocked ? 1 : 0.5,
                borderColor: unlocked ? tier.border : 'transparent'
              }}
            >
              {isNew && (
                <div className="absolute -top-2 -right-2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full font-medium animate-bounce">
                  NEW
                </div>
              )}
              <div className="text-center">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-2 text-2xl"
                  style={{ backgroundColor: unlocked ? tier.bg : '#f5f5f5' }}
                >
                  {unlocked ? badge.icon : '🔒'}
                </div>
                <p className="text-sm font-semibold text-neutral-900 mb-0.5">{badge.name}</p>
                <p className="text-[10px] text-neutral-500 mb-1.5">{badge.description}</p>
                <span
                  className="inline-block text-[10px] px-2 py-0.5 rounded-full font-medium"
                  style={{ backgroundColor: tier.bg, color: tier.text }}
                >
                  {tierLabels[badge.tier]}
                </span>
                {unlockedBadge && (
                  <p className="text-[9px] text-neutral-400 mt-1">
                    {new Date(unlockedBadge.unlockedAt!).toLocaleDateString()} 解锁
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
