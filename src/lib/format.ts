const pad = (value: number): string => value.toString().padStart(2, '0')

/** 1545 -> "25:45" */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`
}

/** 9195 -> "2h 33m" */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds))
  if (safe === 0) return '0m'
  if (safe < 60) return `${safe}s`
  const hours = Math.floor(safe / 3600)
  const minutes = Math.round((safe % 3600) / 60)
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  return `${minutes}m`
}

/** 25 -> "25 min" */
export function formatMinutes(minutes: number): string {
  return `${Math.round(minutes)} min`
}

export function dayKey(timestamp: number): string {
  const d = new Date(timestamp)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatDay(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function relativeDay(timestamp: number): string {
  const today = dayKey(Date.now())
  const target = dayKey(timestamp)
  const yesterday = dayKey(Date.now() - 86_400_000)
  if (target === today) return 'Today'
  if (target === yesterday) return 'Yesterday'
  return formatDay(timestamp)
}

export function hourLabel(hour: number): string {
  const suffix = hour < 12 ? 'am' : 'pm'
  const twelve = hour % 12 === 0 ? 12 : hour % 12
  return `${twelve}${suffix}`
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `lumen-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
