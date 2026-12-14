import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { exportData } from '../../lib/export'
import { patchSettings, startSession } from '../../lib/store'
import { pushToast } from '../../lib/toast'
import { useAppState } from '../../lib/useAppState'
import { useAtmosphere } from '../../lib/useAtmosphere'
import { Icon, type IconName } from '../ui/Icon'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

interface PaletteAction {
  id: string
  label: string
  hint: string
  icon: IconName
  group: string
  keywords: string
  run: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate()
  const state = useAppState()
  const atmosphere = useAtmosphere()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const openIntention = state.intentions.find((item) => !item.done)

  const actions = useMemo<PaletteAction[]>(() => {
    const begin = (minutes: number) => {
      startSession({ targetMinutes: minutes, intention: openIntention?.text ?? '' })
      navigate('/studio')
      pushToast('Session underway', `${minutes} minutes on the clock`)
    }
    return [
      {
        id: 'begin-25',
        label: 'Begin a 25-minute session',
        hint: openIntention ? openIntention.text : 'Quick start · studio',
        icon: 'play',
        group: 'Quick start',
        keywords: 'start focus timer quick',
        run: () => begin(25),
      },
      {
        id: 'begin-50',
        label: 'Begin a 50-minute session',
        hint: 'A longer horizon',
        icon: 'clock',
        group: 'Quick start',
        keywords: 'start focus timer deep long',
        run: () => begin(50),
      },
      {
        id: 'go-studio',
        label: 'Open the studio',
        hint: 'Timer · atmosphere · intentions',
        icon: 'studio',
        group: 'Navigate',
        keywords: 'studio timer home instrument',
        run: () => navigate('/studio'),
      },
      {
        id: 'go-insights',
        label: 'Open insight',
        hint: 'Your local record of attention',
        icon: 'insight',
        group: 'Navigate',
        keywords: 'insights stats history chart memory',
        run: () => navigate('/insights'),
      },
      {
        id: 'go-system',
        label: 'Open system',
        hint: 'Appearance · sound · data',
        icon: 'settings',
        group: 'Navigate',
        keywords: 'settings system preferences data theme',
        run: () => navigate('/system'),
      },
      {
        id: 'go-home',
        label: 'Return to overview',
        hint: 'The observatory',
        icon: 'home',
        group: 'Navigate',
        keywords: 'home landing overview',
        run: () => navigate('/'),
      },
      {
        id: 'sound',
        label: atmosphere.enabled ? 'Mute the atmosphere' : 'Enable the atmosphere',
        hint: atmosphere.enabled ? 'Sound is on' : 'Synthesised in your browser',
        icon: atmosphere.enabled ? 'mute' : 'sound',
        group: 'System',
        keywords: 'sound audio mute atmosphere ambience',
        run: () => {
          void atmosphere.setEnabled(!atmosphere.enabled)
          pushToast(atmosphere.enabled ? 'Atmosphere muted' : 'Atmosphere enabled')
        },
      },
      {
        id: 'motion',
        label: state.settings.motion ? 'Reduce motion' : 'Enable motion',
        hint: state.settings.motion ? 'Calmer transitions' : 'Liquid glass in motion',
        icon: state.settings.motion ? 'mute' : 'spark',
        group: 'System',
        keywords: 'motion animation reduce accessibility',
        run: () => {
          patchSettings({ motion: !state.settings.motion })
          pushToast(state.settings.motion ? 'Motion reduced' : 'Motion enabled')
        },
      },
      {
        id: 'export',
        label: 'Export local data',
        hint: 'Download intentions and sessions as JSON',
        icon: 'download',
        group: 'Data',
        keywords: 'export download backup json data',
        run: () => {
          exportData()
          pushToast('Data exported', 'A JSON copy is in your downloads')
        },
      },
    ]
  }, [atmosphere, navigate, openIntention, state.intentions, state.settings.motion])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return actions
    return actions.filter((action) =>
      `${action.label} ${action.hint} ${action.group} ${action.keywords}`.toLowerCase().includes(term),
    )
  }, [actions, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setIndex(0)
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40)
    return () => {
      document.body.style.overflow = original
      window.clearTimeout(focusTimer)
    }
  }, [open])

  useEffect(() => {
    setIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setIndex((current) => Math.min(filtered.length - 1, current + 1))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setIndex((current) => Math.max(0, current - 1))
      }
      if (event.key === 'Enter') {
        const action = filtered[index]
        if (!action) return
        event.preventDefault()
        action.run()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filtered, index, onClose, open])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex justify-center px-4 pt-[12vh] pb-8 sm:pt-[16vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <button
            type="button"
            aria-label="Close command palette"
            className="absolute inset-0 bg-[#04050a]/60 backdrop-blur-[10px]"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: 14, scale: 0.985, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 8, scale: 0.99, filter: 'blur(6px)' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="glass relative z-10 h-fit w-full max-w-[540px] overflow-hidden rounded-[24px] p-2"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-3 pb-3 pt-2">
              <Icon name="search" size={17} className="text-white/35" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type a command or page…"
                className="h-9 w-full bg-transparent text-[14px] text-white outline-none placeholder:text-white/30 focus-visible:outline-none"
                aria-label="Search commands"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-white/35">
                ESC
              </kbd>
            </div>

            <div className="palette-scroll max-h-[46vh] overflow-y-auto py-1.5">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-[13px] text-white/35">
                  No command matches “{query}”.
                </p>
              ) : (
                filtered.map((action, position) => (
                  <button
                    key={action.id}
                    type="button"
                    onMouseEnter={() => setIndex(position)}
                    onClick={() => {
                      action.run()
                      onClose()
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors ${
                      position === index ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/60">
                      <Icon name={action.icon} size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] text-white/90">{action.label}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-white/35">{action.hint}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/25">
                      {action.group}
                    </span>
                    <Icon
                      name="arrow-right"
                      size={14}
                      className={`shrink-0 text-white/40 transition-opacity ${
                        position === index ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] px-3 py-2.5 text-[10.5px] text-white/25">
              <span className="flex items-center gap-3 font-mono">
                <span>↑↓ move</span>
                <span>↵ run</span>
              </span>
              <span className="font-mono tracking-[0.14em]">LUMEN</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
