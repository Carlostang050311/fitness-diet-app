import type { Badge } from '@/types'

export const badgeDefinitions: Omit<Badge, 'unlockedAt'>[] = [
  { id: 'streak_7', name: '坚持一周', description: '连续打卡7天', icon: '🔥', category: 'streak', tier: 'bronze', requirement: 7 },
  { id: 'streak_30', name: '月度达人', description: '连续打卡30天', icon: '🔥', category: 'streak', tier: 'silver', requirement: 30 },
  { id: 'streak_100', name: '百日传奇', description: '连续打卡100天', icon: '🔥', category: 'streak', tier: 'gold', requirement: 100 },
  { id: 'streak_365', name: '年度英雄', description: '连续打卡365天', icon: '🔥', category: 'streak', tier: 'diamond', requirement: 365 },
  { id: 'train_10', name: '初入健身房', description: '完成10次训练', icon: '💪', category: 'training', tier: 'bronze', requirement: 10 },
  { id: 'train_50', name: '健身爱好者', description: '完成50次训练', icon: '💪', category: 'training', tier: 'silver', requirement: 50 },
  { id: 'train_100', name: '健身达人', description: '完成100次训练', icon: '💪', category: 'training', tier: 'gold', requirement: 100 },
  { id: 'train_500', name: '健身传奇', description: '完成500次训练', icon: '💪', category: 'training', tier: 'diamond', requirement: 500 },
  { id: 'diet_10', name: '饮食记录新手', description: '记录10天饮食', icon: '🥗', category: 'diet', tier: 'bronze', requirement: 10 },
  { id: 'diet_30', name: '饮食管理达人', description: '记录30天饮食', icon: '🥗', category: 'diet', tier: 'silver', requirement: 30 },
  { id: 'diet_100', name: '营养大师', description: '记录100天饮食', icon: '🥗', category: 'diet', tier: 'gold', requirement: 100 },
  { id: 'goal_1', name: '第一步', description: '完成1个目标', icon: '🎯', category: 'goal', tier: 'bronze', requirement: 1 },
  { id: 'goal_10', name: '目标猎手', description: '完成10个目标', icon: '🎯', category: 'goal', tier: 'silver', requirement: 10 },
  { id: 'goal_50', name: '目标终结者', description: '完成50个目标', icon: '🎯', category: 'goal', tier: 'gold', requirement: 50 },
  { id: 'swim_1', name: '下水啦', description: '记录1次游泳', icon: '🏊', category: 'swim', tier: 'bronze', requirement: 1 },
  { id: 'swim_10', name: '游泳健将', description: '记录10次游泳', icon: '🏊', category: 'swim', tier: 'silver', requirement: 10 },
  { id: 'swim_50', name: '水中飞鱼', description: '记录50次游泳', icon: '🏊', category: 'swim', tier: 'gold', requirement: 50 },
  { id: 'swim_dist_10k', name: '万米挑战', description: '累计游泳10公里', icon: '🌊', category: 'swim', tier: 'gold', requirement: 10000 },
  { id: 'swim_dist_50k', name: '马拉松泳者', description: '累计游泳50公里', icon: '🌊', category: 'swim', tier: 'diamond', requirement: 50000 },
]

export function calculateStreak(calendarData: Record<string, any>): number {
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const dateStr = `${y}-${m}-${day}`
    const data = calendarData[dateStr]
    if (data && (data.bodyPart || data.breakfast?.length > 0)) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  return streak
}

export function checkBadges(
  calendarData: Record<string, any>,
  goals: any[],
  swimRecords: any[]
): string[] {
  const newBadgeIds: string[] = []

  const trainingDays = Object.values(calendarData).filter((d: any) => d.bodyPart).length
  const dietDays = Object.values(calendarData).filter((d: any) => d.breakfast?.length > 0 || d.lunch?.length > 0 || d.dinner?.length > 0).length
  const completedGoals = goals.filter((g: any) => g.status === 'completed').length
  const swimCount = swimRecords.length
  const swimDistance = swimRecords.reduce((acc: number, r: any) => acc + (r.distance || 0), 0)
  const streak = calculateStreak(calendarData)

  for (const badge of badgeDefinitions) {
    let achieved = false
    switch (badge.category) {
      case 'streak': achieved = streak >= badge.requirement; break
      case 'training': achieved = trainingDays >= badge.requirement; break
      case 'diet': achieved = dietDays >= badge.requirement; break
      case 'goal': achieved = completedGoals >= badge.requirement; break
      case 'swim':
        if (badge.id.includes('dist')) {
          achieved = swimDistance >= badge.requirement
        } else {
          achieved = swimCount >= badge.requirement
        }
        break
    }
    if (achieved) newBadgeIds.push(badge.id)
  }

  return newBadgeIds
}

export const tierColors: Record<string, { bg: string; text: string; border: string }> = {
  bronze: { bg: '#CD7F3215', text: '#CD7F32', border: '#CD7F3240' },
  silver: { bg: '#C0C0C015', text: '#808080', border: '#C0C0C040' },
  gold: { bg: '#FFD70015', text: '#B8860B', border: '#FFD70040' },
  diamond: { bg: '#B9F2FF15', text: '#0099CC', border: '#B9F2FF40' }
}

export const tierLabels: Record<string, string> = {
  bronze: '铜',
  silver: '银',
  gold: '金',
  diamond: '钻'
}

export const categoryLabels: Record<string, string> = {
  streak: '连续打卡',
  training: '训练成就',
  diet: '饮食成就',
  goal: '目标成就',
  swim: '游泳成就'
}
