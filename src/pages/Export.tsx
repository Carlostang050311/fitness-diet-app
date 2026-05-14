import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, FileSpreadsheet, FileDown, Check } from 'lucide-react'
import { useCalendarStore } from '@/stores/calendarStore'
import { useGoalStore } from '@/stores/goalStore'
import { useExerciseStore } from '@/stores/exerciseStore'
import { useThemeStore } from '@/stores/themeStore'
import { soundManager } from '@/utils/sound'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function ExportPage() {
  const navigate = useNavigate()
  const { calendarData } = useCalendarStore()
  const { goals } = useGoalStore()
  const { exercises, categories } = useExerciseStore()
  const [exported, setExported] = useState<string | null>(null)
  const { getThemeConfig } = useThemeStore()
  const themeConfig = getThemeConfig()
  const primaryColor = themeConfig.colors.primary

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob(['\uFEFF' + content], { type: `${mimeType};charset=utf-8` })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    soundManager.playSuccess()
    setExported(filename)
    setTimeout(() => setExported(null), 3000)
  }

  const exportCSV = () => {
    const rows: string[][] = []
    rows.push(['日期', '训练部位', '训练动作', '早餐', '午餐', '晚餐'])

    Object.entries(calendarData)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([date, d]) => {
        rows.push([
          date,
          d.bodyPart || '',
          d.trainingExercises?.join('、') || '',
          d.breakfast?.join('、') || '',
          d.lunch?.join('、') || '',
          d.dinner?.join('、') || ''
        ])
      })

    const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')
    downloadFile(csv, `健身饮食数据_${new Date().toLocaleDateString()}.csv`, 'text/csv')
  }

  const exportGoalsCSV = () => {
    const rows: string[][] = []
    rows.push(['目标内容', '截止日期', '状态', '创建时间'])

    goals.forEach((g) => {
      rows.push([
        g.content,
        g.deadline,
        g.status === 'completed' ? '已完成' : '进行中',
        g.createdAt
      ])
    })

    const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')
    downloadFile(csv, `目标数据_${new Date().toLocaleDateString()}.csv`, 'text/csv')
  }

  const exportPDF = () => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text('Fitness & Diet Report', 14, 22)
    doc.setFontSize(10)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30)

    const trainingRows = Object.entries(calendarData)
      .filter(([, d]) => d.bodyPart)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => [date, d.bodyPart, d.trainingExercises?.join(', ') || ''])

    if (trainingRows.length > 0) {
      doc.setFontSize(14)
      doc.text('Training Records', 14, 42)
      autoTable(doc, {
        head: [['Date', 'Body Part', 'Exercises']],
        body: trainingRows,
        startY: 46,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [23, 23, 23] }
      })
    }

    const dietRows = Object.entries(calendarData)
      .filter(([, d]) => d.breakfast?.length > 0 || d.lunch?.length > 0 || d.dinner?.length > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => [date, d.breakfast?.join(', ') || '-', d.lunch?.join(', ') || '-', d.dinner?.join(', ') || '-'])

    if (dietRows.length > 0) {
      const startY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 14 : 50
      doc.setFontSize(14)
      doc.text('Diet Records', 14, startY)
      autoTable(doc, {
        head: [['Date', 'Breakfast', 'Lunch', 'Dinner']],
        body: dietRows,
        startY: startY + 4,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [16, 185, 129] }
      })
    }

    const goalRows = goals.map((g) => [
      g.content,
      g.deadline,
      g.status === 'completed' ? 'Done' : 'Pending'
    ])

    if (goalRows.length > 0) {
      const startY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 14 : 50
      doc.setFontSize(14)
      doc.text('Goals', 14, startY)
      autoTable(doc, {
        head: [['Goal', 'Deadline', 'Status']],
        body: goalRows,
        startY: startY + 4,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [245, 158, 11] }
      })
    }

    doc.save(`fitness-report_${new Date().toISOString().split('T')[0]}.pdf`)
    soundManager.playSuccess()
    setExported('PDF')
    setTimeout(() => setExported(null), 3000)
  }

  const exportAllJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      calendarData,
      goals,
      exercises,
      categories
    }
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fitness-backup_${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    soundManager.playSuccess()
    setExported('JSON')
    setTimeout(() => setExported(null), 3000)
  }

  const totalTraining = Object.values(calendarData).filter((d) => d.bodyPart).length
  const totalDiet = Object.values(calendarData).filter((d) => d.breakfast.length > 0 || d.lunch.length > 0 || d.dinner.length > 0).length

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
          <h2 className="text-xl font-bold text-neutral-900">数据导出</h2>
          <p className="text-xs text-neutral-500 mt-0.5">备份和分享你的健身饮食数据</p>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <p className="text-sm text-neutral-600 mb-3">当前数据概览</p>
        <div className="grid grid-cols-4 gap-2">
          <div className="text-center">
            <p className="text-lg font-bold text-neutral-900">{totalTraining}</p>
            <p className="text-[10px] text-neutral-500">训练记录</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-neutral-900">{totalDiet}</p>
            <p className="text-[10px] text-neutral-500">饮食记录</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-neutral-900">{goals.length}</p>
            <p className="text-[10px] text-neutral-500">目标数</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-neutral-900">{exercises.length}</p>
            <p className="text-[10px] text-neutral-500">动作数</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">选择导出格式</h3>

        <button
          onClick={exportCSV}
          className="card w-full p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <FileSpreadsheet size={24} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-neutral-900">训练饮食数据 (CSV)</p>
            <p className="text-xs text-neutral-500 mt-0.5">导出日历训练和饮食记录为CSV表格</p>
          </div>
          {exported?.includes('.csv') && <Check size={20} className="text-green-500" />}
        </button>

        <button
          onClick={exportGoalsCSV}
          className="card w-full p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <FileSpreadsheet size={24} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-neutral-900">目标数据 (CSV)</p>
            <p className="text-xs text-neutral-500 mt-0.5">导出目标列表为CSV表格</p>
          </div>
        </button>

        <button
          onClick={exportPDF}
          className="card w-full p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <FileDown size={24} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-neutral-900">完整报告 (PDF)</p>
            <p className="text-xs text-neutral-500 mt-0.5">生成包含训练、饮食、目标的PDF报告</p>
          </div>
          {exported === 'PDF' && <Check size={20} className="text-green-500" />}
        </button>

        <button
          onClick={exportAllJSON}
          className="card w-full p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: primaryColor + '15', color: primaryColor }}>
            <FileText size={24} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-neutral-900">完整备份 (JSON)</p>
            <p className="text-xs text-neutral-500 mt-0.5">导出所有数据为JSON格式，可用于数据恢复</p>
          </div>
          {exported === 'JSON' && <Check size={20} className="text-green-500" />}
        </button>
      </div>

      <div className="card p-4 mt-4">
        <p className="text-xs text-neutral-400 leading-relaxed">
          提示：CSV文件可用Excel或WPS打开编辑；PDF报告适合打印和分享；JSON备份包含所有数据，可用于数据迁移和恢复。
        </p>
      </div>
    </div>
  )
}
