import { useState } from 'react'
import { Plus, X, Check, Trash2, Target, Trophy, Bell } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useGoalStore } from '@/stores/goalStore'
import { soundManager } from '@/utils/sound'
import { scheduleGoalReminders, checkNotificationPermission } from '@/utils/reminders'

export default function GoalsPage() {
  const { currentUser } = useAuthStore()
  const { goals, addGoal, completeGoal, deleteGoal } = useGoalStore()
  const [showModal, setShowModal] = useState(false)
  const [content, setContent] = useState('')
  const [deadline, setDeadline] = useState('')
  const [remindersEnabled, setRemindersEnabled] = useState(true)

  const pendingGoals = goals.filter((g) => g.status === 'pending')
  const completedGoals = goals.filter((g) => g.status === 'completed')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || !deadline || !currentUser) return

    await addGoal({
      userId: currentUser.id,
      content: content.trim(),
      deadline,
      status: 'pending',
      createdAt: new Date().toISOString(),
      remindersEnabled
    })

    if (remindersEnabled && checkNotificationPermission()) {
      const latestGoals = useGoalStore.getState().goals
      const newGoal = latestGoals[latestGoals.length - 1]
      if (newGoal) {
        scheduleGoalReminders(newGoal.id, content.trim(), deadline)
      }
    }

    soundManager.playSuccess()
    setContent('')
    setDeadline('')
    setShowModal(false)
  }

  const handleComplete = (id: number) => {
    soundManager.playSuccess()
    completeGoal(id)
  }

  const handleDelete = (id: number) => {
    soundManager.playDelete()
    deleteGoal(id)
  }

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">我的目标</h2>
          <p className="text-xs text-neutral-500 mt-0.5">设定目标，追踪进度</p>
        </div>
        <button
          onClick={() => {
            soundManager.playOpen()
            setShowModal(true)
          }}
          className="flex items-center gap-1.5 bg-neutral-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium active:scale-95 transition-all bounce-click"
        >
          <Plus size={16} />
          添加目标
        </button>
      </div>

      {pendingGoals.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-neutral-500 mb-3 uppercase tracking-wider flex items-center gap-1.5">
            <Target size={14} />
            进行中 ({pendingGoals.length})
          </h3>
          <div className="space-y-3">
            {pendingGoals.map((goal, index) => (
              <div
                key={goal.id}
                className="card p-4 card-bounce"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-neutral-900 font-medium">{goal.content}</p>
                    <p className="text-xs text-neutral-400 mt-1.5">截止: {goal.deadline}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    <button
                      onClick={() => handleComplete(goal.id)}
                      className="p-2.5 rounded-xl bg-neutral-900 text-white active:scale-90 transition-transform bounce-click"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="p-2.5 rounded-xl bg-neutral-100 text-neutral-500 active:scale-90 transition-transform bounce-click"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {completedGoals.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-neutral-500 mb-3 uppercase tracking-wider flex items-center gap-1.5">
            <Trophy size={14} />
            已完成 ({completedGoals.length})
          </h3>
          <div className="space-y-3">
            {completedGoals.map((goal) => (
              <div key={goal.id} className="card p-4 opacity-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Check size={16} className="text-green-500" />
                    <div>
                      <p className="text-neutral-700 line-through">{goal.content}</p>
                      <p className="text-xs text-neutral-400 mt-0.5">截止: {goal.deadline}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(goal.id)}
                    className="p-2 rounded-xl bg-neutral-100 text-neutral-400 active:scale-90 transition-transform bounce-click"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {goals.length === 0 && (
        <div className="text-center py-16">
          <Target size={56} className="mx-auto text-neutral-200 mb-4" />
          <p className="text-neutral-400 text-sm">还没有目标</p>
          <p className="text-neutral-300 text-xs mt-1">点击右上角添加你的第一个目标</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">添加目标</h3>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowModal(false)
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">目标内容</label>
                <input
                  type="text"
                  placeholder="如：减重5kg、练出腹肌"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">截止时间</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-50">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-neutral-500" />
                  <span className="text-sm text-neutral-700">到期提醒</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRemindersEnabled(!remindersEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors duration-300 ${
                    remindersEnabled ? 'bg-neutral-900' : 'bg-neutral-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${
                    remindersEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <button type="submit" className="w-full btn-primary py-3.5">
                保存目标
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
