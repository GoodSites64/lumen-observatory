import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import { AnimatedRoutes } from './components/layout/AnimatedRoutes'
import { Shell } from './components/layout/Shell'
import { audio } from './lib/audio'
import { formatDuration } from './lib/format'
import { finishSession, getState } from './lib/store'
import { ACCENT_MAP, hexToRgbTriplet } from './lib/theme'
import { pushToast } from './lib/toast'
import { useAppState } from './lib/useAppState'

/** Completes the active session when its timestamp horizon is reached. */
function useSessionEngine() {
  const { active } = useAppState()

  useEffect(() => {
    if (!active || active.runningSince === null) return
    const target = active.targetSeconds * 1000

    const check = () => {
      const current = getState()
      if (!current.active || current.active.id !== active.id) return
      const elapsed =
        active.accumulatedMs + Date.now() - (active.runningSince ?? Date.now())
      if (elapsed < target) return
      finishSession(true)
      audio.chime()
      pushToast('Session complete', `${formatDuration(active.targetSeconds)} recorded locally`)
    }

    check()
    const timer = window.setInterval(check, 1000)
    return () => window.clearInterval(timer)
  }, [active])
}

export default function App() {
  const { settings } = useAppState()
  const accent = ACCENT_MAP[settings.accent]

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', hexToRgbTriplet(accent.a))
    root.style.setProperty('--accent-2', hexToRgbTriplet(accent.b))
    root.dataset.motion = settings.motion ? 'on' : 'off'
    root.style.colorScheme = 'dark'
  }, [accent, settings.motion])

  useSessionEngine()

  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

  return (
    <MotionConfig reducedMotion={settings.motion ? 'user' : 'always'}>
      <BrowserRouter basename={basename}>
        <Shell>
          <AnimatedRoutes />
        </Shell>
      </BrowserRouter>
    </MotionConfig>
  )
}
