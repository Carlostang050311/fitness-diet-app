const sarcasticReminders = [
  "哟，你的目标快到期了，不会又要放自己鸽子吧？🤨",
  "提醒一下，你的deadline在逼近，别装看不见！😤",
  "说好的目标呢？不会又是三分钟热度吧？😏",
  "时间不多了哦，难道你想在'未完成'列表里养老？🧐",
  "喂！你的目标还在等你呢，比你的前任还执着！🙄",
  "截止日期就在眼前，你不会打算用'下次一定'糊弄自己吧？😒",
  "目标快到期了，你该不会在等奇迹发生吧？🙃",
  "你的目标正在角落里哭泣，因为它觉得你忘了它！😢",
  "别刷手机了！你的目标还没完成呢！📱❌",
  "你设目标的时候那么认真，现在人呢？🫠",
  "距离目标截止没多少时间了，不会又要'从明天开始'吧？😬",
  "你的目标正在倒计时，而你正在...发呆？🫣"
]

const hourReminders = [
  "最后1小时！你确定要让自己失望吗？🔥",
  "1小时倒计时开始，是时候证明你不是嘴强王者了！💪",
  "最后一小时，完成它，或者承认自己是个逃兵？⚔️",
  "目标只剩1小时了，你选完成还是选后悔？⏰",
  "1小时！这是你最后的尊严保卫战！🛡️",
  "倒计时1小时，你不会想让目标变成笑话吧？🎭",
  "最后冲刺！1小时后你就没借口了！🏃",
  "1小时倒计时，是英雄还是狗熊，就在此一举！🏆"
]

export const getDayReminder = (): string => {
  return sarcasticReminders[Math.floor(Math.random() * sarcasticReminders.length)]
}

export const getHourReminder = (): string => {
  return hourReminders[Math.floor(Math.random() * hourReminders.length)]
}

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    return false
  }
  const permission = await Notification.requestPermission()
  return permission === 'granted'
}

export const checkNotificationPermission = (): boolean => {
  if (!('Notification' in window)) return false
  return Notification.permission === 'granted'
}

export const scheduleGoalReminders = (goalId: number, content: string, deadline: string) => {
  const deadlineDate = new Date(deadline + 'T23:59:59')
  const now = new Date()

  const oneDayBefore = new Date(deadlineDate.getTime() - 24 * 60 * 60 * 1000)
  const oneHourBefore = new Date(deadlineDate.getTime() - 60 * 60 * 1000)

  if (oneDayBefore > now) {
    const delay = oneDayBefore.getTime() - now.getTime()
    setTimeout(() => {
      if (checkNotificationPermission()) {
        new Notification('目标提醒 ⏰', {
          body: getDayReminder() + '\n目标：' + content,
          tag: `goal-${goalId}-day`
        })
      }
    }, Math.min(delay, 2147483647))
  }

  if (oneHourBefore > now) {
    const delay = oneHourBefore.getTime() - now.getTime()
    setTimeout(() => {
      if (checkNotificationPermission()) {
        new Notification('紧急提醒 🔥', {
          body: getHourReminder() + '\n目标：' + content,
          tag: `goal-${goalId}-hour`
        })
      }
    }, Math.min(delay, 2147483647))
  }
}
