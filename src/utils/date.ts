export const formatDate = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const getWeekDays = (baseDate: Date = new Date()): Date[] => {
  const date = new Date(baseDate)
  const day = date.getDay()
  const diff = date.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(date)
  monday.setDate(diff)

  const days: Date[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    days.push(d)
  }
  return days
}

export const getMonthDays = (year: number, month: number): Date[] => {
  const days: Date[] = []
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const startDayOfWeek = firstDay.getDay()
  const prevMonthDays = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1

  for (let i = prevMonthDays - 1; i >= 0; i--) {
    const d = new Date(year, month, -i)
    days.push(d)
  }

  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(year, month, i))
  }

  const remainingDays = 42 - days.length
  for (let i = 1; i <= remainingDays; i++) {
    days.push(new Date(year, month + 1, i))
  }

  return days
}

export const getWeekRange = (baseDate: Date = new Date()): { start: string; end: string } => {
  const days = getWeekDays(baseDate)
  return {
    start: formatDate(days[0]),
    end: formatDate(days[6])
  }
}

export const getDayName = (date: Date): string => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return days[date.getDay()]
}

export const getShortDayName = (date: Date): string => {
  const days = ['日', '一', '二', '三', '四', '五', '六']
  return days[date.getDay()]
}

export const getMonthDay = (date: Date): string => {
  return `${date.getMonth() + 1}/${date.getDate()}`
}

export const getMonthYear = (date: Date): string => {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`
}

export const isToday = (dateStr: string): boolean => {
  return dateStr === formatDate(new Date())
}

export const isSameMonth = (date: Date, year: number, month: number): boolean => {
  return date.getFullYear() === year && date.getMonth() === month
}

export const addDays = (dateStr: string, days: number): string => {
  const date = new Date(dateStr)
  date.setDate(date.getDate() + days)
  return formatDate(date)
}

export const addMonths = (date: Date, months: number): Date => {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

export const getCycleDay = (dateStr: string): number => {
  const date = new Date(dateStr)
  const startOfYear = new Date(date.getFullYear(), 0, 1)
  const diffTime = date.getTime() - startOfYear.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return (diffDays % 3) + 1
}

export const getCycleLabel = (cycleDay: number): string => {
  const labels: Record<number, string> = {
    1: '推日 (胸+肩+三头)',
    2: '拉日 (背+二头+腹)',
    3: '腿日 (腿+臀+核心)'
  }
  return labels[cycleDay] || '休息日'
}

export const getThreeWeekDays = (baseDate: Date = new Date()): Date[] => {
  const today = new Date(baseDate)
  const dayOfWeek = today.getDay()
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const thisMonday = new Date(today)
  thisMonday.setDate(today.getDate() + mondayOffset)

  const prevMonday = new Date(thisMonday)
  prevMonday.setDate(thisMonday.getDate() - 7)

  const nextMonday = new Date(thisMonday)
  nextMonday.setDate(thisMonday.getDate() + 7)

  const days: Date[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(prevMonday)
    d.setDate(prevMonday.getDate() + i)
    days.push(d)
  }
  for (let i = 0; i < 7; i++) {
    const d = new Date(thisMonday)
    d.setDate(thisMonday.getDate() + i)
    days.push(d)
  }
  for (let i = 0; i < 7; i++) {
    const d = new Date(nextMonday)
    d.setDate(nextMonday.getDate() + i)
    days.push(d)
  }

  return days
}
