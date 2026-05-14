import { AlertCircle, Check } from 'lucide-react'
import type { Goal } from '@/types'
import { useGoalStore } from '@/stores/goalStore'
import { soundManager } from '@/utils/sound'

interface GoalBannerProps {
  goals: Goal[]
}

export default function GoalBanner({ goals }: GoalBannerProps) {
  const { completeGoal } = useGoalStore()

  if (goals.length === 0) return null

  const handleComplete = (id: number) => {
    soundManager.playSuccess()
    completeGoal(id)
  }

  return (
    <div className="bg-neutral-900 text-white">
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle size={14} className="text-neutral-400" />
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">待完成目标</span>
        </div>
        <div className="space-y-2">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className="flex items-center justify-between bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 card-bounce"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{goal.content}</p>
                <p className="text-xs text-neutral-400 mt-0.5">截止: {goal.deadline}</p>
              </div>
              <button
                onClick={() => handleComplete(goal.id)}
                className="ml-2 p-2 rounded-xl bg-white/10 text-white active:bg-white/20 transition-colors bounce-click"
              >
                <Check size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
