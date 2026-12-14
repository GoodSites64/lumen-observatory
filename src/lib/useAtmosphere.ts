import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { audio } from './audio'
import { getState } from './store'
import { useAppState } from './useAppState'

/**
 * Connects the UI mixer to the audio engine. Enabled state lives in the engine
 * itself, so every page and the command palette stay in sync.
 */
export function useAtmosphere() {
  const { settings } = useAppState()
  const enabled = useSyncExternalStore(audio.subscribeEnabled, audio.getEnabled, audio.getEnabled)

  useEffect(() => {
    if (enabled) audio.applySettings(settings)
  }, [enabled, settings])

  const setEnabled = useCallback(async (next: boolean) => {
    if (next) {
      await audio.enable()
      audio.applySettings(getState().settings)
    } else {
      audio.disable()
    }
  }, [])

  const toggle = useCallback(() => {
    void setEnabled(!audio.running)
  }, [setEnabled])

  return { enabled, setEnabled, toggle }
}
