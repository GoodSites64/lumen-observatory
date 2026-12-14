import { useSyncExternalStore } from 'react'

export interface ToastItem {
  id: string
  message: string
  detail?: string
}

let items: ToastItem[] = []
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): ToastItem[] {
  return items
}

export function dismissToast(id: string): void {
  items = items.filter((item) => item.id !== id)
  emit()
}

export function pushToast(message: string, detail?: string): void {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  items = [...items.slice(-2), { id, message, detail }]
  emit()
  window.setTimeout(() => dismissToast(id), 3600)
}

export function useToasts(): ToastItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
