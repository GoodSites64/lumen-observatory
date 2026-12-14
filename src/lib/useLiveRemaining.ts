import { useEffect, useReducer } from 'react'
import { useAppState } from './useAppState'

export interface LiveSession {
  remainingMs: number
  progress: number
  running: boolean
}

/** Re-computes the active session clock from timestamps every half second. */
export function useLiveRemaining(): LiveSession | null {
  const { active } = useAppState()
  const [, force] = useReducer((value: number) => value + 1, 0)
  const runningSince = active?.runningSince ?? null

  useEffect(() => {
    if (runningSince === null) return
    const timer = window.setInterval(force, 500)
    return () => window.clearInterval(timer)
  }, [runningSince])

  if (!active) return null
  const elapsed =
    active.accumulatedMs + (active.runningSince === null ? 0 : Date.now() - active.runningSince)
  const total = active.targetSeconds * 1000
  return {
    remainingMs: Math.max(0, total - elapsed),
    progress: Math.min(1, total === 0 ? 0 : elapsed / total),
    running: active.runningSince !== null,
  }
}
