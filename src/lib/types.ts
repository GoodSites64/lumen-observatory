export type AccentId = 'champagne' | 'ion' | 'orchid' | 'verdant'

export type LayerId = 'abyss' | 'nocturne' | 'rain' | 'shimmer'

export interface Accent {
  id: AccentId
  name: string
  note: string
  a: string
  b: string
}

export interface Settings {
  accent: AccentId
  motion: boolean
  master: number
  layers: Record<LayerId, number>
  lastDuration: number
}

export interface Intention {
  id: string
  text: string
  done: boolean
  createdAt: number
}

export interface Session {
  id: string
  intention: string
  targetSeconds: number
  seconds: number
  startedAt: number
  endedAt: number
  completed: boolean
}

export interface ActiveSession {
  id: string
  intention: string
  targetSeconds: number
  accumulatedMs: number
  runningSince: number | null
  startedAt: number
}

export interface AppState {
  version: 1
  settings: Settings
  intentions: Intention[]
  sessions: Session[]
  active: ActiveSession | null
}

export interface DailyPoint {
  key: string
  label: string
  weekday: string
  seconds: number
  isToday: boolean
}

export interface Insights {
  totalSeconds: number
  totalSessions: number
  completedSessions: number
  completionRate: number
  todaySeconds: number
  weekSeconds: number
  streak: number
  bestDay: DailyPoint | null
  averageSeconds: number
  topHour: number | null
  daily: DailyPoint[]
}
