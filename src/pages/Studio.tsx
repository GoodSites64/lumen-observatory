import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import { Slider } from '../components/ui/Slider'
import { Switch } from '../components/ui/Switch'
import { formatClock, formatDuration, formatTime, relativeDay } from '../lib/format'
import {
  addIntention,
  finishSession,
  patchSettings,
  pauseSession,
  removeIntention,
  resumeSession,
  setLayerVolume,
  startSession,
  toggleIntention,
} from '../lib/store'
import { ACCENT_MAP, LAYERS } from '../lib/theme'
import { pushToast } from '../lib/toast'
import { useAppState } from '../lib/useAppState'
import { useAtmosphere } from '../lib/useAtmosphere'
import { useLiveRemaining } from '../lib/useLiveRemaining'
import { useTitle } from '../lib/useTitle'
import type { LayerId } from '../lib/types'

const HORIZONS = [25, 50, 90]
const MAX_TICKS = 60

interface DialProps {
  progress: number
  seconds: number
  running: boolean
  active: boolean
  intention: string
  idleMinutes: number
  totalMinutes: number
  accentA: string
  accentB: string
}

function SessionDial({
  progress,
  seconds,
  running,
  active,
  intention,
  idleMinutes,
  totalMinutes,
  accentA,
  accentB,
}: DialProps) {
  const gradientId = useId().replace(/:/g, '')
  const radius = 132
  const circumference = 2 * Math.PI * radius

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[380px]">
      <svg viewBox="0 0 320 320" className="h-full w-full" role="img" aria-label="Session timer">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accentA} />
            <stop offset="100%" stopColor={accentB} />
          </linearGradient>
          <radialGradient id={`${gradientId}-core`} cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#10131d" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#05060a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="160" r="118" fill={`url(#${gradientId}-core)`} />
        <circle cx="160" cy="160" r={radius} fill="none" stroke="rgba(255,255,255,0.055)" strokeWidth="1" />

        {Array.from({ length: MAX_TICKS }).map((_, index) => {
          const angle = (index / MAX_TICKS) * Math.PI * 2 - Math.PI / 2
          const outer = 148
          const inner = index % 5 === 0 ? 140 : 144
          const lit = index / MAX_TICKS <= progress - 0.0001
          return (
            <line
              key={index}
              x1={160 + Math.cos(angle) * inner}
              y1={160 + Math.sin(angle) * inner}
              x2={160 + Math.cos(angle) * outer}
              y2={160 + Math.sin(angle) * outer}
              stroke={lit ? accentA : 'rgba(255,255,255,0.13)'}
              strokeWidth={index % 5 === 0 ? 1.2 : 0.7}
              strokeLinecap="round"
              opacity={lit ? 0.9 : 0.6}
            />
          )
        })}

        <circle
          cx="160"
          cy="160"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          transform="rotate(-90 160 160)"
          className="transition-[stroke-dashoffset] duration-500 ease-linear"
          style={{ filter: `drop-shadow(0 0 6px ${accentA}66)` }}
        />
        <circle cx="160" cy="160" r={radius - 8} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.8" />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
        <span className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.24em] text-white/35">
          {running ? (
            <>
              <span className="status-dot" /> Recording
            </>
          ) : active ? (
            'Paused'
          ) : (
            'Ready'
          )}
        </span>
        <span className="mt-4 font-mono text-[clamp(2.6rem,7vw,3.9rem)] font-light leading-none tracking-[-0.035em] tabular text-white">
          {formatClock(seconds)}
        </span>
        <span className="mt-4 max-w-[200px] truncate text-[11.5px] text-white/40">
          {intention || (active ? 'Unnamed session' : `${idleMinutes} minutes, held open`)}
        </span>
        {active ? (
          <span className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/20">
            of {totalMinutes} min
          </span>
        ) : null}
      </div>
    </div>
  )
}

function AtmospherePanel() {
  const { settings } = useAppState()
  const { enabled, setEnabled } = useAtmosphere()

  const toggleLayer = (id: LayerId, next: boolean) => {
    if (!next) {
      setLayerVolume(id, 0)
      return
    }
    if (!enabled) void setEnabled(true)
    setLayerVolume(id, Math.max(0.45, settings.layers[id]))
  }

  return (
    <aside className="glass flex flex-col rounded-[30px] p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Atmosphere</p>
          <h2 className="mt-2.5 text-[19px] font-light tracking-[-0.015em]">
            Synthesised, not streamed.
          </h2>
        </div>
        <Switch
          checked={enabled}
          onChange={(next) => void setEnabled(next)}
          label="Enable atmosphere sound"
        />
      </div>

      <div className="mt-6 flex items-center justify-between text-[11.5px]">
        <span className="text-white/55">Master level</span>
        <span className="font-mono text-[10.5px] tabular text-white/30">
          {Math.round(settings.master * 100)}%
        </span>
      </div>
      <div className="mt-2.5">
        <Slider
          value={settings.master}
          onValueChange={(value) => patchSettings({ master: value })}
          label="Master level"
        />
      </div>

      <div className="mt-6 space-y-4">
        {LAYERS.map((layer) => {
          const level = settings.layers[layer.id]
          const on = level > 0.001
          return (
            <div key={layer.id}>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className={`truncate text-[12.5px] transition-colors ${on ? 'text-white/85' : 'text-white/45'}`}>
                    {layer.name}
                  </p>
                  <p className="truncate font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/22">
                    {layer.kind}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[9.5px] tabular text-white/25">
                    {Math.round(level * 100)}
                  </span>
                  <Switch checked={on} onChange={(next) => toggleLayer(layer.id, next)} label={layer.name} />
                </div>
              </div>
              <div className={`mt-2.5 transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-40'}`}>
                <Slider
                  value={level}
                  onValueChange={(value) => setLayerVolume(layer.id, value)}
                  label={`${layer.name} volume`}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex items-start gap-2.5 border-t border-white/[0.06] pt-5">
        <Icon name="headphones" size={14} className="mt-0.5 shrink-0 text-white/30" />
        <p className="text-[11px] leading-relaxed text-white/30">
          {enabled
            ? 'Live. Four layers of Web Audio, generated in this tab. No files load, nothing streams.'
            : 'Sound is off. Your mix is saved; switch on when you are ready to listen.'}
        </p>
      </div>
    </aside>
  )
}

export function Studio() {
  useTitle('Studio')
  const state = useAppState()
  const live = useLiveRemaining()
  const accent = ACCENT_MAP[state.settings.accent]
  const active = state.active
  const [duration, setDuration] = useState(state.settings.lastDuration)
  const [intention, setIntention] = useState(() => state.active?.intention ?? '')
  const [draft, setDraft] = useState('')

  const openIntentions = state.intentions.filter((item) => !item.done)
  const totalMinutes = active ? Math.round(active.targetSeconds / 60) : duration
  const remainingSeconds = active && live ? live.remainingMs / 1000 : duration * 60
  const progress = active && live ? live.progress : 0
  const running = active ? active.runningSince !== null : false

  const handleStart = () => {
    startSession({ targetMinutes: duration, intention })
    pushToast('Session underway', `${duration} minutes on the clock`)
  }

  const handleEnd = () => {
    const elapsed = active && live ? Math.round(active.targetSeconds * live.progress) : 0
    finishSession()
    if (elapsed < 10) {
      pushToast('Session discarded', 'Under ten seconds — nothing was recorded')
    } else {
      pushToast('Session closed', `${formatDuration(Math.min(elapsed, active?.targetSeconds ?? elapsed))} recorded`)
    }
  }

  const handleAddIntention = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.trim()) return
    addIntention(draft)
    pushToast('Intention added', draft.trim())
    setDraft('')
  }

  return (
    <div className="mx-auto max-w-shell px-6 pb-10 pt-28 sm:pt-36">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="display mt-4 text-[clamp(2.3rem,5vw,3.8rem)]">
            Enter the <span className="serif italic text-gradient pr-1">atmosphere.</span>
          </h1>
        </div>
        <p className="lede max-w-[300px] pb-1 text-[13px] sm:text-right">
          One intention, one horizon, four layers of sound. Your session survives a refresh.
        </p>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-12">
        <section className="glass rounded-[30px] p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/30">
              <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-accent' : 'bg-white/20'}`} />
              {active ? 'Session in progress' : 'Instrument idle'}
            </div>
            <span className="rounded-full border border-white/[0.07] px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/25">
              {String(state.sessions.length).padStart(2, '0')} logged
            </span>
          </div>

          <div className="mt-2">
            <SessionDial
              progress={progress}
              seconds={remainingSeconds}
              running={running}
              active={Boolean(active)}
              intention={active?.intention || intention}
              idleMinutes={duration}
              totalMinutes={totalMinutes}
              accentA={accent.a}
              accentB={accent.b}
            />
          </div>

          {!active ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="eyebrow">Horizon</span>
                <div className="flex items-center gap-1.5">
                  {HORIZONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="chip"
                      data-active={duration === option}
                      onClick={() => setDuration(option)}
                    >
                      {option} min
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <Slider
                  value={duration}
                  min={5}
                  max={120}
                  step={5}
                  onValueChange={setDuration}
                  label="Custom session length"
                />
                <span className="w-[58px] shrink-0 text-right font-mono text-[11px] tabular text-white/50">
                  {duration} min
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
              <Icon name="clock" size={14} className="text-white/35" />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/35">
                Anchored {formatTime(active.startedAt)} · {totalMinutes} minute horizon
              </span>
            </div>
          )}

          <div className="mt-6">
            <label htmlFor="intention" className="eyebrow">
              Intention
            </label>
            <input
              id="intention"
              className="field mt-2.5"
              placeholder="What deserves this hour?"
              maxLength={140}
              value={intention}
              disabled={Boolean(active)}
              onChange={(event) => setIntention(event.target.value)}
            />
            {!active && openIntentions.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="py-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/20">
                  From your list
                </span>
                {openIntentions.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="chip !h-6 !px-2.5 !text-[10.5px]"
                    onClick={() => setIntention(item.text)}
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            {!active ? (
              <button type="button" onClick={handleStart} className="btn btn-primary h-12 flex-1">
                <Icon name="play" size={14} /> Begin session
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={running ? pauseSession : resumeSession}
                  className="btn btn-primary h-12 flex-1"
                >
                  <Icon name={running ? 'pause' : 'play'} size={15} />
                  {running ? 'Pause' : 'Resume'}
                </button>
                <button type="button" onClick={handleEnd} className="btn h-12 sm:w-[132px]">
                  <Icon name="stop" size={13} /> End early
                </button>
              </>
            )}
          </div>

          <p className="mt-4 text-center font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/18">
            Timestamped · survives refresh · stored locally
          </p>
        </section>

        <div className="lg:col-span-5">
          <AtmospherePanel />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <section className="glass rounded-[26px] p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Intentions</p>
              <h2 className="mt-2.5 text-[18px] font-light tracking-[-0.015em]">What deserves the hour?</h2>
            </div>
            <span className="font-mono text-[10px] tabular text-white/30">
              {openIntentions.length} open
            </span>
          </div>

          <form onSubmit={handleAddIntention} className="mt-5 flex gap-2">
            <input
              className="field field-sm"
              placeholder="Name an intention…"
              maxLength={140}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="New intention"
            />
            <button
              type="submit"
              className="btn btn-sm btn-primary !h-10 !w-10 !px-0"
              aria-label="Add intention"
              disabled={!draft.trim()}
            >
              <Icon name="plus" size={15} />
            </button>
          </form>

          {state.intentions.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-white/[0.08] px-4 py-6 text-center text-[12px] leading-relaxed text-white/30">
              Nothing named yet. Add the first thing — it will wait here, on this device.
            </p>
          ) : (
            <ul className="mt-4 space-y-0.5">
              {state.intentions.map((item) => (
                <li
                  key={item.id}
                  className="group flex items-center gap-3 rounded-xl px-1.5 py-2.5 transition-colors hover:bg-white/[0.025]"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.done}
                    aria-label={item.done ? `Reopen ${item.text}` : `Complete ${item.text}`}
                    onClick={() => toggleIntention(item.id)}
                    className={`grid h-[17px] w-[17px] shrink-0 place-items-center rounded-[5px] border transition-all ${
                      item.done
                        ? 'border-transparent bg-accent text-[#0b0c10]'
                        : 'border-white/20 text-transparent hover:border-white/45'
                    }`}
                  >
                    <Icon name="check" size={10} strokeWidth={2.6} />
                  </button>
                  <span
                    className={`min-w-0 flex-1 truncate text-[12.5px] transition-colors ${
                      item.done ? 'text-white/25 line-through' : 'text-white/75'
                    }`}
                  >
                    {item.text}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete ${item.text}`}
                    onClick={() => removeIntention(item.id)}
                    className="icon-btn !h-7 !w-7 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass rounded-[26px] p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Recent sessions</p>
              <h2 className="mt-2.5 text-[18px] font-light tracking-[-0.015em]">The last few hours.</h2>
            </div>
            <Link to="/insights" className="text-[11.5px] text-white/40 transition-colors hover:text-white">
              Full record
            </Link>
          </div>

          {state.sessions.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] px-6 py-10 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/40">
                <Icon name="clock" size={16} />
              </span>
              <p className="mt-3 text-[12.5px] text-white/45">No sessions yet.</p>
              <p className="mt-1 text-[11.5px] text-white/25">The first one is the only hard one.</p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.055]">
              {state.sessions.slice(0, 4).map((session) => (
                <li key={session.id} className="flex items-center gap-4 py-3.5">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      session.completed ? 'bg-accent' : 'bg-white/25'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-white/75">
                      {session.intention || 'Unnamed session'}
                    </p>
                    <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">
                      {relativeDay(session.startedAt)} · {formatTime(session.startedAt)} ·{' '}
                      {session.completed ? 'completed' : 'closed early'}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular text-white/55">
                    {formatDuration(session.seconds)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
