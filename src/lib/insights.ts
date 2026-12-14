import { dayKey } from './format'
import type { DailyPoint, Insights, Session } from './types'

const sumSeconds = (sessions: Session[]): number =>
  sessions.reduce((total, session) => total + session.seconds, 0)

function buildDaily(sessions: Session[], days: number): DailyPoint[] {
  const buckets = new Map<string, number>()
  for (const session of sessions) {
    const key = dayKey(session.startedAt)
    buckets.set(key, (buckets.get(key) ?? 0) + session.seconds)
  }

  const points: DailyPoint[] = []
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getTime() - offset * 86_400_000)
    const key = dayKey(date.getTime())
    points.push({
      key,
      label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      weekday: date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2),
      seconds: buckets.get(key) ?? 0,
      isToday: offset === 0,
    })
  }
  return points
}

function computeStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0
  const days = new Set(sessions.map((session) => dayKey(session.startedAt)))
  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)

  if (!days.has(dayKey(cursor.getTime()))) {
    cursor.setTime(cursor.getTime() - 86_400_000)
    if (!days.has(dayKey(cursor.getTime()))) return 0
  }

  let streak = 0
  while (days.has(dayKey(cursor.getTime()))) {
    streak += 1
    cursor.setTime(cursor.getTime() - 86_400_000)
  }
  return streak
}

function computeTopHour(sessions: Session[]): number | null {
  if (sessions.length === 0) return null
  const buckets = new Map<number, number>()
  for (const session of sessions) {
    const hour = new Date(session.startedAt).getHours()
    buckets.set(hour, (buckets.get(hour) ?? 0) + session.seconds)
  }
  let best: number | null = null
  let bestValue = -1
  for (const [hour, value] of buckets) {
    if (value > bestValue) {
      best = hour
      bestValue = value
    }
  }
  return best
}

export function getInsights(sessions: Session[]): Insights {
  const daily = buildDaily(sessions, 14)
  const today = daily[daily.length - 1]
  const bestDay = daily.reduce<DailyPoint | null>(
    (best, point) => (best === null || point.seconds > best.seconds ? point : best),
    null,
  )
  const completed = sessions.filter((session) => session.completed).length

  return {
    totalSeconds: sumSeconds(sessions),
    totalSessions: sessions.length,
    completedSessions: completed,
    completionRate: sessions.length === 0 ? 0 : Math.round((completed / sessions.length) * 100),
    todaySeconds: today?.seconds ?? 0,
    weekSeconds: sumSeconds(
      sessions.filter((session) => Date.now() - session.startedAt < 7 * 86_400_000),
    ),
    streak: computeStreak(sessions),
    bestDay: bestDay && bestDay.seconds > 0 ? bestDay : null,
    averageSeconds: sessions.length === 0 ? 0 : Math.round(sumSeconds(sessions) / sessions.length),
    topHour: computeTopHour(sessions),
    daily,
  }
}

/** Deep work day is any day with at least this much focus. */
export const DEEP_DAY_SECONDS = 25 * 60
