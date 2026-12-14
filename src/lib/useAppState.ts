import { useSyncExternalStore } from 'react'
import { getState, subscribe } from './store'
import type { AppState } from './types'

/** Subscribes a component to the whole local store. */
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState)
}
