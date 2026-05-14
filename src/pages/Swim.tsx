import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, X, Waves, Clock, Ruler, Flame, Trash2 } from 'lucide-react'
import { useSwimStore, calculateSwimCalories, formatDuration, formatDistance, strokeTypeLabels } from '@/stores/swimStore'
import { useAuthStore } from '@/stores/authStore'
import { useBadgeStore } from '@/stores/badgeStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useGoalStore } from '@/stores/goalStore'
import { soundManager } from '@/utils/sound'
import type { SwimRecord } from '@/types'

export default function SwimPage() {
  const navigate = useNavigate()
  const { currentUser } = useAuthStore()
  const { records, loadRecords, addRecord, deleteRecord } = useSwimStore()
  const { checkAndUnlock } = useBadgeStore()
  const { calendarData } = useCalendarStore()
  const { goals } = useGoalStore()
  const [showForm, setShowForm] = useState(false)
  const [distance, setDistance] = useState('')
  const [duration, setDuration] = useState('')
  const [strokeType, setStrokeType] = useState<SwimRecord['strokeType']>('freestyle')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (currentUser) loadRecords(currentUser.id)
  }, [currentUser, loadRecords])

  const handleSubmit = async () => {
    if (!currentUser || !distance || !duration) return
    const dist = parseInt(distance)
    const dur = parseInt(duration)
    if (isNaN(dist) || isNaN(dur) || dist <= 0 || dur <= 0) return

    const calories = calculateSwimCalories(dist, dur)
    const today = new Date()
    const y = today.getFullYear()
    const m = String(today.getMonth() + 1).padStart(2, '0')
    const d = String(today.getDate()).padStart(2, '0')
    const dateStr = `${y}-${m}-${d}`

    await addRecord({
      userId: currentUser.id,
      date: dateStr,
      distance: dist,
      duration: dur,
      strokeType,
      calories,
      notes: notes.trim(),
      createdAt: new Date().toISOString()
    })

    await checkAndUnlock(currentUser.id, calendarData, goals, useSwimStore.getState().records)

    soundManager.playSuccess()
    setDistance('')
    setDuration('')
    setStrokeType('freestyle')
    setNotes('')
    setShowForm(false)
  }

  const handleDelete = async (id: number) => {
    await deleteRecord(id)
    soundManager.playClick()
  }

  const stats = useMemo(() => {
    const totalDist = records.reduce((acc, r) => acc + r.distance, 0)
    const totalDur = records.reduce((acc, r) => acc + r.duration, 0)
    const totalCal = records.reduce((acc, r) => acc + r.calories, 0)
    const avgPace = records.length > 0 ? records.reduce((acc, r) => acc + r.duration / (r.distance / 1000), 0) / records.length : 0
    return { totalDist, totalDur, totalCal, avgPace, count: records.length }
  }, [records])

  const sortedRecords = useMemo(() =>
    [...records].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    [records]
  )

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => { soundManager.playClick(); navigate(-1) }} className="p-2 rounded-xl bg-white border border-neutral-100 bounce-click">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-neutral-900">游泳记录</h2>
          <p className="text-xs text-neutral-500 mt-0.5">记录每次游泳的数据</p>
        </div>
        <button
          onClick={() => { setShowForm(true); soundManager.playOpen() }}
          className="p-2.5 rounded-xl bounce-click"
          style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-text)' }}
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div className="card p-3">
          <div className="flex items-center gap-2 mb-1">
            <Ruler size={14} className="text-blue-500" />
            <span className="text-xs text-neutral-500">总距离</span>
          </div>
          <p className="text-lg font-bold text-neutral-900">{formatDistance(stats.totalDist)}</p>
        </div>
        <div className="card p-3">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={14} className="text-green-500" />
            <span className="text-xs text-neutral-500">总时长</span>
          </div>
          <p className="text-lg font-bold text-neutral-900">{formatDuration(stats.totalDur)}</p>
        </div>
        <div className="card p-3">
          <div className="flex items-center gap-2 mb-1">
            <Flame size={14} className="text-red-500" />
            <span className="text-xs text-neutral-500">总消耗</span>
          </div>
          <p className="text-lg font-bold text-neutral-900">{stats.totalCal}kcal</p>
        </div>
        <div className="card p-3">
          <div className="flex items-center gap-2 mb-1">
            <Waves size={14} className="text-cyan-500" />
            <span className="text-xs text-neutral-500">平均配速</span>
          </div>
          <p className="text-lg font-bold text-neutral-900">
            {stats.avgPace > 0 ? `${Math.floor(stats.avgPace)}'${Math.round((stats.avgPace % 1) * 60)}"/km` : '-'}
          </p>
        </div>
      </div>

      <div className="card p-3 mb-4 flex items-center justify-between">
        <span className="text-sm text-neutral-600">累计游泳次数</span>
        <span className="text-lg font-bold text-blue-600">{stats.count}次</span>
      </div>

      <h3 className="text-sm font-semibold text-neutral-900 mb-3">历史记录</h3>
      <div className="space-y-2.5">
        {sortedRecords.map((record) => (
          <div key={record.id} className="card p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-sm font-medium text-neutral-900">{record.date}</p>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                  {strokeTypeLabels[record.strokeType]}
                </span>
              </div>
              <button onClick={() => handleDelete(record.id)} className="p-1.5 rounded-lg hover:bg-neutral-100">
                <Trash2 size={14} className="text-neutral-400" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div className="text-center p-2 rounded-lg bg-neutral-50">
                <p className="text-sm font-bold text-neutral-900">{formatDistance(record.distance)}</p>
                <p className="text-[10px] text-neutral-500">距离</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-neutral-50">
                <p className="text-sm font-bold text-neutral-900">{formatDuration(record.duration)}</p>
                <p className="text-[10px] text-neutral-500">时长</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-neutral-50">
                <p className="text-sm font-bold text-neutral-900">{record.calories}kcal</p>
                <p className="text-[10px] text-neutral-500">消耗</p>
              </div>
            </div>
            {record.notes && (
              <p className="text-xs text-neutral-500 mt-2 pt-2 border-t border-neutral-100">{record.notes}</p>
            )}
          </div>
        ))}
        {sortedRecords.length === 0 && (
          <div className="text-center py-12">
            <Waves size={48} className="mx-auto text-neutral-200 mb-3" />
            <p className="text-neutral-400 text-sm">还没有游泳记录</p>
            <p className="text-neutral-300 text-xs mt-1">点击右上角 + 开始记录</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold">记录游泳</h3>
              <button onClick={() => { setShowForm(false); soundManager.playClose() }} className="p-2 rounded-xl hover:bg-neutral-100">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">游泳距离（米）</label>
                <input
                  type="number"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  placeholder="例如：1500"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">游泳时长（分钟）</label>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="例如：45"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">泳姿类型</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.entries(strokeTypeLabels) as [string, string][]).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setStrokeType(key as SwimRecord['strokeType'])}
                      className="py-2 rounded-xl text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: strokeType === key ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: strokeType === key ? 'var(--color-primary-text)' : 'var(--color-nav-inactive)'
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">备注（选填）</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="记录感受..."
                  className="input-field"
                />
              </div>

              {distance && duration && (
                <div className="p-3 rounded-xl bg-blue-50 text-center">
                  <p className="text-xs text-blue-600 mb-1">预估消耗</p>
                  <p className="text-xl font-bold text-blue-700">
                    {calculateSwimCalories(parseInt(distance) || 0, parseInt(duration) || 0)} kcal
                  </p>
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={!distance || !duration}
                className="w-full btn-primary py-3.5 text-base disabled:opacity-50"
              >
                保存记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
