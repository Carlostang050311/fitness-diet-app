import { useState, useEffect } from 'react'
import { Plus, X, Trash2, Edit2, ExternalLink, ChevronDown, ChevronUp, Video, Dumbbell } from 'lucide-react'
import { Capacitor } from '@capacitor/core'
import { Browser } from '@capacitor/browser'
import { useAuthStore } from '@/stores/authStore'
import { useExerciseStore } from '@/stores/exerciseStore'
import { soundManager } from '@/utils/sound'
import type { ExerciseCategory, Exercise } from '@/types'

export default function ExercisesPage() {
  const { currentUser } = useAuthStore()
  const {
    categories,
    exercises,
    loadCategories,
    loadExercises,
    addCategory,
    updateCategory,
    deleteCategory,
    addExercise,
    updateExercise,
    deleteExercise
  } = useExerciseStore()

  const [expandedCategory, setExpandedCategory] = useState<number | null>(null)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [showExerciseModal, setShowExerciseModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<ExerciseCategory | null>(null)
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(0)

  const [categoryName, setCategoryName] = useState('')
  const [exerciseName, setExerciseName] = useState('')
  const [videoUrl, setVideoUrl] = useState('')

  useEffect(() => {
    if (currentUser) {
      loadCategories(currentUser.id)
      loadExercises(currentUser.id)
    }
  }, [currentUser, loadCategories, loadExercises])

  const handleSaveCategory = async () => {
    if (!categoryName.trim() || !currentUser) return

    if (editingCategory) {
      await updateCategory({ ...editingCategory, name: categoryName.trim() })
      soundManager.playSuccess()
    } else {
      await addCategory({
        userId: currentUser.id,
        name: categoryName.trim(),
        createdAt: new Date().toISOString()
      })
      soundManager.playSuccess()
    }

    setCategoryName('')
    setEditingCategory(null)
    setShowCategoryModal(false)
  }

  const handleSaveExercise = async () => {
    if (!exerciseName.trim() || !currentUser) return

    if (editingExercise) {
      await updateExercise({
        ...editingExercise,
        name: exerciseName.trim(),
        videoUrl: videoUrl.trim()
      })
      soundManager.playSuccess()
    } else {
      await addExercise({
        userId: currentUser.id,
        categoryId: selectedCategoryId,
        name: exerciseName.trim(),
        videoUrl: videoUrl.trim(),
        createdAt: new Date().toISOString()
      })
      soundManager.playSuccess()
    }

    setExerciseName('')
    setVideoUrl('')
    setEditingExercise(null)
    setShowExerciseModal(false)
  }

  const openAddExercise = (categoryId: number) => {
    setSelectedCategoryId(categoryId)
    setEditingExercise(null)
    setExerciseName('')
    setVideoUrl('')
    soundManager.playOpen()
    setShowExerciseModal(true)
  }

  const openEditExercise = (exercise: Exercise) => {
    setSelectedCategoryId(exercise.categoryId)
    setEditingExercise(exercise)
    setExerciseName(exercise.name)
    setVideoUrl(exercise.videoUrl)
    soundManager.playOpen()
    setShowExerciseModal(true)
  }

  const openEditCategory = (category: ExerciseCategory) => {
    setEditingCategory(category)
    setCategoryName(category.name)
    soundManager.playOpen()
    setShowCategoryModal(true)
  }

  const normalizeUrl = (url: string): string => {
    let normalized = url.trim()
    if (!normalized) return ''
    if (!/^https?:\/\//i.test(normalized)) {
      normalized = 'https://' + normalized
    }
    return normalized
  }

  const handleOpenVideo = async (url: string) => {
    const normalizedUrl = normalizeUrl(url)
    if (!normalizedUrl) return

    soundManager.playClick()

    if (Capacitor.isNativePlatform()) {
      try {
        await Browser.open({
          url: normalizedUrl,
          presentationStyle: 'fullscreen'
        })
      } catch {
        window.open(normalizedUrl, '_blank', 'noopener,noreferrer')
      }
    } else {
      window.open(normalizedUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const handleDeleteCategory = (id: number) => {
    soundManager.playDelete()
    if (confirm('确定删除此分类？分类下的所有动作也将被删除')) {
      deleteCategory(id)
    }
  }

  const handleDeleteExercise = (id: number) => {
    soundManager.playDelete()
    deleteExercise(id)
  }

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">动作归类</h2>
          <p className="text-xs text-neutral-500 mt-0.5">按部位分类管理训练动作</p>
        </div>
        <button
          onClick={() => {
            setEditingCategory(null)
            setCategoryName('')
            soundManager.playOpen()
            setShowCategoryModal(true)
          }}
          className="flex items-center gap-1.5 bg-neutral-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium active:scale-95 transition-all bounce-click"
        >
          <Plus size={16} />
          添加分类
        </button>
      </div>

      <div className="space-y-3">
        {categories.map((category, index) => {
          const categoryExercises = exercises.filter((e) => e.categoryId === category.id)
          const isExpanded = expandedCategory === category.id

          return (
            <div
              key={category.id}
              className="card overflow-hidden card-bounce"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div
                className="flex items-center justify-between p-4 cursor-pointer"
                onClick={() => {
                  soundManager.playToggle()
                  setExpandedCategory(isExpanded ? null : category.id)
                }}
              >
                <div className="flex items-center gap-2">
                  {isExpanded ? (
                    <ChevronUp size={18} className="text-neutral-400" />
                  ) : (
                    <ChevronDown size={18} className="text-neutral-400" />
                  )}
                  <h3 className="font-semibold text-neutral-900">{category.name}</h3>
                  <span className="text-xs text-neutral-400">({categoryExercises.length})</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      openAddExercise(category.id)
                    }}
                    className="p-2 rounded-xl bg-neutral-900 text-white bounce-click"
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      openEditCategory(category)
                    }}
                    className="p-2 rounded-xl bg-neutral-100 text-neutral-500 bounce-click"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteCategory(category.id)
                    }}
                    className="p-2 rounded-xl bg-neutral-100 text-neutral-500 bounce-click"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4">
                  {categoryExercises.length > 0 ? (
                    <div className="space-y-2">
                      {categoryExercises.map((exercise) => (
                        <div
                          key={exercise.id}
                          className="flex items-center justify-between bg-neutral-50 px-3 py-2.5 rounded-xl"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-neutral-700 truncate">{exercise.name}</p>
                            {exercise.videoUrl && (
                              <button
                                onClick={() => handleOpenVideo(exercise.videoUrl)}
                                className="flex items-center gap-1 text-xs text-neutral-500 mt-0.5 hover:text-neutral-900 transition-colors"
                              >
                                <Video size={12} />
                                查看教程
                                <ExternalLink size={10} />
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1 ml-2">
                            <button
                              onClick={() => openEditExercise(exercise)}
                              className="p-2 rounded-lg bg-white text-neutral-400 hover:text-neutral-700 bounce-click"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteExercise(exercise.id)}
                              className="p-2 rounded-lg bg-white text-neutral-400 hover:text-red-500 bounce-click"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-neutral-400 text-center py-4">暂无动作，点击 + 添加</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-16">
          <Dumbbell size={56} className="mx-auto text-neutral-200 mb-4" />
          <p className="text-neutral-400 text-sm">还没有分类</p>
          <p className="text-neutral-300 text-xs mt-1">点击右上角添加你的第一个分类</p>
        </div>
      )}

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">
                {editingCategory ? '编辑分类' : '添加分类'}
              </h3>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowCategoryModal(false)
                  setEditingCategory(null)
                  setCategoryName('')
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">分类名称</label>
                <input
                  type="text"
                  placeholder="如：练胸、练背、练腿"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="input-field"
                />
              </div>

              <button onClick={handleSaveCategory} className="w-full btn-primary py-3.5">
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {showExerciseModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center fade-enter">
          <div className="bg-white w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 modal-center-enter shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">
                {editingExercise ? '编辑动作' : '添加动作'}
              </h3>
              <button
                onClick={() => {
                  soundManager.playClose()
                  setShowExerciseModal(false)
                  setEditingExercise(null)
                  setExerciseName('')
                  setVideoUrl('')
                }}
                className="p-2 rounded-xl hover:bg-neutral-100 bounce-click"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">动作名称</label>
                <input
                  type="text"
                  placeholder="如：龙门架、哑铃推举"
                  value={exerciseName}
                  onChange={(e) => setExerciseName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">视频链接</label>
                <input
                  type="url"
                  placeholder="粘贴视频教程链接"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="input-field"
                />
              </div>

              <button onClick={handleSaveExercise} className="w-full btn-primary py-3.5">
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
