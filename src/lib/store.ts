import { clamp, uid } from './format'
import { DEFAULT_SETTINGS, LAYER_IDS } from './theme'
import type { ActiveSession, AppState, Intention, LayerId, Session, Settings } from './types'

export const STORAGE_KEY = 'lumen.observatory.v1'
export const MIN_LOGGED_SECONDS = 10

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

function normalizeSettings(input: unknown): Settings {
  const raw = isRecord(input) ? input : {}
  const layersInput = isRecord(raw.layers) ? raw.layers : {}
  const layers = { ...DEFAULT_SETTINGS.layers }
  for (const id of LAYER_IDS) {
    const value = layersInput[id]
    if (typeof value === 'number' && Number.isFinite(value)) layers[id] = clamp(value, 0, 1)
  }
  const accent =
    raw.accent === 'champagne' || raw.accent === 'ion' || raw.accent === 'orchid' || raw.accent === 'verdant'
      ? raw.accent
      : DEFAULT_SETTINGS.accent
  return {
    accent,
    motion: typeof raw.motion === 'boolean' ? raw.motion : DEFAULT_SETTINGS.motion,
    master:
      typeof raw.master === 'number' && Number.isFinite(raw.master)
        ? clamp(raw.master, 0, 1)
        : DEFAULT_SETTINGS.master,
    layers,
    lastDuration:
      typeof raw.lastDuration === 'number' && Number.isFinite(raw.lastDuration)
        ? clamp(Math.round(raw.lastDuration), 5, 120)
        : DEFAULT_SETTINGS.lastDuration,
  }
}

function normalizeIntention(input: unknown): Intention | null {
  if (!isRecord(input)) return null
  if (typeof input.text !== 'string' || input.text.trim().length === 0) return null
  return {
    id: typeof input.id === 'string' ? input.id : uid(),
    text: input.text.slice(0, 140),
    done: input.done === true,
    createdAt: typeof input.createdAt === 'number' ? input.createdAt : Date.now(),
  }
}

function normalizeSession(input: unknown): Session | null {
  if (!isRecord(input)) return null
  if (typeof input.startedAt !== 'number' || typeof input.seconds !== 'number') return null
  if (input.seconds <= 0) return null
  return {
    id: typeof input.id === 'string' ? input.id : uid(),
    intention: typeof input.intention === 'string' ? input.intention.slice(0, 140) : '',
    targetSeconds: typeof input.targetSeconds === 'number' ? input.targetSeconds : input.seconds,
    seconds: Math.round(input.seconds),
    startedAt: input.startedAt,
    endedAt: typeof input.endedAt === 'number' ? input.endedAt : input.startedAt + input.seconds * 1000,
    completed: input.completed === true,
  }
}

function normalizeActive(input: unknown): ActiveSession | null {
  if (!isRecord(input)) return null
  if (typeof input.targetSeconds !== 'number' || typeof input.startedAt !== 'number') return null
  return {
    id: typeof input.id === 'string' ? input.id : uid(),
    intention: typeof input.intention === 'string' ? input.intention.slice(0, 140) : '',
    targetSeconds: Math.max(60, Math.round(input.targetSeconds)),
    accumulatedMs: typeof input.accumulatedMs === 'number' ? Math.max(0, input.accumulatedMs) : 0,
    runningSince: typeof input.runningSince === 'number' ? input.runningSince : null,
    startedAt: input.startedAt,
  }
}

function normalize(input: unknown): AppState {
  const raw = isRecord(input) ? input : {}
  const intentions = Array.isArray(raw.intentions)
    ? raw.intentions.map(normalizeIntention).filter((item): item is Intention => item !== null).slice(0, 200)
    : []
  const sessions = Array.isArray(raw.sessions)
    ? raw.sessions.map(normalizeSession).filter((item): item is Session => item !== null).slice(0, 500)
    : []
  return {
    version: 1,
    settings: normalizeSettings(raw.settings),
    intentions,
    sessions,
    active: normalizeActive(raw.active),
  }
}

function emptyState(): AppState {
  return { version: 1, settings: { ...DEFAULT_SETTINGS, layers: { ...DEFAULT_SETTINGS.layers } }, intentions: [], sessions: [], active: null }
}

function read(): AppState {
  if (typeof window === 'undefined') return emptyState()
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return emptyState()
    return normalize(JSON.parse(stored))
  } catch {
    return emptyState()
  }
}

let state: AppState = read()
const listeners = new Set<() => void>()

function persist(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Private mode or quota exceeded — the session still works in memory.
  }
}

function emit(): void {
  for (const listener of listeners) listener()
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getState(): AppState {
  return state
}

export function setState(updater: AppState | ((current: AppState) => AppState)): void {
  const next = typeof updater === 'function' ? (updater as (current: AppState) => AppState)(state) : updater
  if (next === state) return
  state = next
  persist()
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return
    try {
      state = normalize(JSON.parse(event.newValue))
      emit()
    } catch {
      // Ignore malformed writes from other tabs.
    }
  })
}

/* ---------------------------------- actions --------------------------------- */

export function patchSettings(patch: Partial<Settings>): void {
  setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }))
}

export function setLayerVolume(id: LayerId, value: number): void {
  setState((current) => ({
    ...current,
    settings: {
      ...current.settings,
      layers: { ...current.settings.layers, [id]: clamp(value, 0, 1) },
    },
  }))
}

export function addIntention(text: string): void {
  const clean = text.trim().slice(0, 140)
  if (!clean) return
  setState((current) => ({
    ...current,
    intentions: [{ id: uid(), text: clean, done: false, createdAt: Date.now() }, ...current.intentions],
  }))
}

export function toggleIntention(id: string): void {
  setState((current) => ({
    ...current,
    intentions: current.intentions.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
  }))
}

export function removeIntention(id: string): void {
  setState((current) => ({ ...current, intentions: current.intentions.filter((item) => item.id !== id) }))
}

export function startSession(input: { targetMinutes: number; intention: string }): void {
  const targetSeconds = Math.max(60, Math.round(input.targetMinutes * 60))
  const now = Date.now()
  patchSettings({ lastDuration: Math.round(targetSeconds / 60) })
  setState((current) => ({
    ...current,
    active: {
      id: uid(),
      intention: input.intention.trim().slice(0, 140),
      targetSeconds,
      accumulatedMs: 0,
      runningSince: now,
      startedAt: now,
    },
  }))
}

export function pauseSession(): void {
  setState((current) => {
    if (!current.active || current.active.runningSince === null) return current
    const elapsed = current.active.accumulatedMs + (Date.now() - current.active.runningSince)
    return { ...current, active: { ...current.active, accumulatedMs: elapsed, runningSince: null } }
  })
}

export function resumeSession(): void {
  setState((current) => {
    if (!current.active || current.active.runningSince !== null) return current
    return { ...current, active: { ...current.active, runningSince: Date.now() } }
  })
}

/** Closes the active session and stores it when it is worth keeping. */
export function finishSession(forceComplete = false): void {
  setState((current) => {
    const active = current.active
    if (!active) return current
    const elapsedMs =
      active.accumulatedMs + (active.runningSince === null ? 0 : Date.now() - active.runningSince)
    const elapsedSeconds = Math.min(active.targetSeconds, Math.round(elapsedMs / 1000))
    const completed = forceComplete || elapsedMs >= active.targetSeconds * 1000
    const seconds = completed ? active.targetSeconds : elapsedSeconds
    const keep = completed || seconds >= MIN_LOGGED_SECONDS
    if (!keep) return { ...current, active: null }

    const session: Session = {
      id: active.id,
      intention: active.intention,
      targetSeconds: active.targetSeconds,
      seconds,
      startedAt: active.startedAt,
      endedAt: Date.now(),
      completed,
    }
    return { ...current, active: null, sessions: [session, ...current.sessions].slice(0, 500) }
  })
}

export function removeSession(id: string): void {
  setState((current) => ({ ...current, sessions: current.sessions.filter((item) => item.id !== id) }))
}

export function clearSessions(): void {
  setState((current) => ({ ...current, sessions: [] }))
}

export function eraseEverything(): void {
  const fresh = emptyState()
  setState(fresh)
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
