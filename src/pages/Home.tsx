import { Link } from 'react-router-dom'
import { LiquidOrb } from '../components/three/LiquidOrb'
import { Icon } from '../components/ui/Icon'
import { Reveal } from '../components/ui/Reveal'
import { Switch } from '../components/ui/Switch'
import { exportData } from '../lib/export'
import { formatClock, formatDuration, relativeDay } from '../lib/format'
import { getInsights } from '../lib/insights'
import { setLayerVolume } from '../lib/store'
import { ACCENT_MAP, LAYERS } from '../lib/theme'
import { pushToast } from '../lib/toast'
import { useAppState } from '../lib/useAppState'
import { useAtmosphere } from '../lib/useAtmosphere'
import { useLiveRemaining } from '../lib/useLiveRemaining'
import { useTitle } from '../lib/useTitle'
import type { LayerId, Session } from '../lib/types'

const STEPS = [
  {
    title: 'Name the hour',
    body: 'Write the single thing this hour is for. It becomes the line your session is filed under — and the first honest measure of your day.',
    meta: 'Intention · optional',
  },
  {
    title: 'Set the horizon',
    body: 'Twenty-five, fifty, ninety — or a custom span. The clock is anchored to a real timestamp, so pausing or refreshing never fools it.',
    meta: '05 — 120 minutes',
  },
  {
    title: 'Disappear into sound',
    body: 'Four layers, synthesised live in the browser: a sub drone, a harmonic pad, steady rainfall and a distant shimmer. Nothing streams.',
    meta: 'Web Audio · generative',
  },
]

function SoundHeroButton() {
  const { enabled, toggle } = useAtmosphere()
  return (
    <button type="button" className="btn" onClick={toggle} aria-pressed={enabled}>
      <Icon name={enabled ? 'pause' : 'headphones'} size={15} />
      {enabled ? 'Sound on · pause' : 'Hear an atmosphere'}
    </button>
  )
}

function NowCard() {
  const state = useAppState()
  const live = useLiveRemaining()
  const active = state.active
  const last = state.sessions[0]

  return (
    <div className="glass mx-auto mt-[-14px] w-[262px] rounded-[20px] px-4 py-3.5 sm:absolute sm:-bottom-3 sm:left-0 sm:mx-0 sm:mt-0">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Now</span>
        <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/30">
          {live ? (
            <>
              <span className="status-dot" />
              {live.running ? 'Live' : 'Paused'}
            </>
          ) : (
            'Ready'
          )}
        </span>
      </div>
      {active && live ? (
        <>
          <p className="mt-2.5 font-mono text-[29px] font-light leading-none tabular text-white">
            {formatClock(live.remainingMs / 1000)}
          </p>
          <p className="mt-2 truncate text-[11.5px] text-white/45">
            {active.intention || 'Unnamed session'}
          </p>
          <Link
            to="/studio"
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-accent hover:underline"
          >
            Return to session <Icon name="arrow-right" size={11} />
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2.5 font-mono text-[29px] font-light leading-none tabular text-white/85">
            {formatClock(state.settings.lastDuration * 60)}
          </p>
          <p className="mt-2 text-[11.5px] text-white/40">
            {last
              ? `${formatDuration(last.seconds)} · ${relativeDay(last.startedAt).toLowerCase()}`
              : 'No sessions recorded yet'}
          </p>
          <Link
            to="/studio"
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-accent hover:underline"
          >
            Begin the next hour <Icon name="arrow-right" size={11} />
          </Link>
        </>
      )}
    </div>
  )
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-2 font-mono text-[18px] font-light tabular text-white/85">{value}</dd>
    </div>
  )
}

function AtmosphereCard() {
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
    <div className="glass spotlight glass-hover relative overflow-hidden rounded-[26px] p-6 sm:p-7">
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">02 · Atmospheres</p>
          <h3 className="mt-5 text-[23px] font-light tracking-[-0.02em]">Sound with no source.</h3>
        </div>
        <button
          type="button"
          onClick={() => void setEnabled(!enabled)}
          aria-pressed={enabled}
          className="flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/40 transition-colors hover:text-white/75"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${enabled ? 'bg-accent' : 'bg-white/20'}`} />
          {enabled ? 'Live' : 'Muted'}
        </button>
      </div>
      <p className="mt-3 max-w-[310px] text-[13px] leading-relaxed text-white/40">
        Four generative layers. Toggle one to start the engine — it runs entirely on your machine.
      </p>
      <ul className="mt-5 divide-y divide-white/[0.06]">
        {LAYERS.map((layer) => (
          <li key={layer.id} className="flex items-center justify-between gap-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] text-white/80">{layer.name}</p>
              <p className="truncate font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
                {layer.kind}
              </p>
            </div>
            <Switch
              checked={settings.layers[layer.id] > 0.001}
              onChange={(next) => toggleLayer(layer.id, next)}
              label={`${layer.name} layer`}
            />
          </li>
        ))}
      </ul>
      <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/20">
        Headphones recommended
      </p>
    </div>
  )
}

function HorizonDial({ progress, label }: { progress: number; label: string }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative h-[94px] w-[94px] shrink-0">
      <svg viewBox="0 0 92 92" className="h-full w-full" aria-hidden="true">
        <circle cx="46" cy="46" r="43.5" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.8" />
        {Array.from({ length: 48 }).map((_, index) => {
          const angle = (index / 48) * Math.PI * 2
          const outer = 43.5
          const inner = index % 4 === 0 ? 38.5 : 40.5
          return (
            <line
              key={index}
              x1={46 + Math.cos(angle) * inner}
              y1={46 + Math.sin(angle) * inner}
              x2={46 + Math.cos(angle) * outer}
              y2={46 + Math.sin(angle) * outer}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth={index % 4 === 0 ? 0.9 : 0.5}
              strokeLinecap="round"
            />
          )
        })}
        <circle cx="46" cy="46" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.4" />
        <circle
          cx="46"
          cy="46"
          r={radius}
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          transform="rotate(-90 46 46)"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-mono text-[12px] font-light tabular text-white/85">{label}</span>
      </div>
    </div>
  )
}

function MemoryCard({ sessions }: { sessions: Session[] }) {
  const insights = getInsights(sessions)
  const week = insights.daily.slice(-7)
  const peak = Math.max(...week.map((point) => point.seconds), 1)

  return (
    <div className="glass spotlight glass-hover relative overflow-hidden rounded-[26px] p-6 sm:p-7">
      <div className="flex items-start justify-between">
        <p className="eyebrow">03 · Memory</p>
        <Icon name="insight" size={15} className="text-white/25" />
      </div>
      <div className="mt-7 flex items-end gap-3">
        <span className="font-mono text-[52px] font-light leading-none tabular text-white">
          {insights.streak}
        </span>
        <span className="pb-1.5 text-[11.5px] leading-tight text-white/40">
          day
          <br />
          streak
        </span>
      </div>
      <div className="mt-6 flex h-[44px] items-end gap-1.5" aria-hidden="true">
        {week.map((point) => {
          const height = point.seconds > 0 ? Math.max(12, (point.seconds / peak) * 100) : 5
          return (
            <span
              key={point.key}
              className={`flex-1 rounded-[3px] ${
                point.isToday
                  ? 'bg-[linear-gradient(180deg,#fff4e2,rgb(var(--accent)))]'
                  : point.seconds > 0
                    ? 'bg-white/25'
                    : 'bg-white/[0.07]'
              }`}
              style={{ height: `${height}%` }}
            />
          )
        })}
      </div>
      <p className="mt-4 text-[11.5px] text-white/35">
        {insights.totalSessions} {insights.totalSessions === 1 ? 'session' : 'sessions'} ·{' '}
        {formatDuration(insights.totalSeconds)} observed
      </p>
      <Link
        to="/insights"
        className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] text-white/55 transition-colors hover:text-white"
      >
        Open insight <Icon name="arrow-right" size={11} />
      </Link>
    </div>
  )
}

function PrivacyCard() {
  const { sessions, intentions } = useAppState()

  const onExport = () => {
    exportData()
    pushToast('Data exported', 'A local JSON copy is in your downloads')
  }

  return (
    <div className="glass spotlight glass-hover relative flex flex-col overflow-hidden rounded-[26px] p-6 sm:p-7">
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">04 · Local memory</p>
          <h3 className="mt-5 text-[23px] font-light tracking-[-0.02em]">Nothing leaves this tab.</h3>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/50">
          <Icon name="lock" size={15} />
        </span>
      </div>
      <p className="mt-3 max-w-[380px] text-[13px] leading-relaxed text-white/40">
        No accounts, no analytics, no server to sync to. Intentions and sessions live in your browser&apos;s
        LocalStorage — and export to a file only when you ask.
      </p>
      <div className="mt-6 grid grid-cols-3 gap-2">
        {[
          { label: 'Intentions', value: intentions.length },
          { label: 'Sessions', value: sessions.length },
          { label: 'Cloud sync', value: 'None' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">{item.label}</p>
            <p className="mt-1.5 font-mono text-[15px] text-white/75">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3">
        <button type="button" className="btn btn-sm" onClick={onExport}>
          <Icon name="download" size={13} /> Export a copy
        </button>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/20">JSON</span>
      </div>
    </div>
  )
}

export function Home() {
  useTitle('Attention, rendered')
  const state = useAppState()
  const accent = ACCENT_MAP[state.settings.accent]
  const insights = getInsights(state.sessions)
  const last = state.sessions[0]
  const horizonMinutes = last ? Math.round(last.targetSeconds / 60) : state.settings.lastDuration
  const horizonProgress = last
    ? last.completed
      ? 1
      : Math.min(1, last.seconds / Math.max(1, last.targetSeconds))
    : 0

  return (
    <>
      <section className="relative px-6 pb-16 pt-28 sm:pt-36 lg:pb-24">
        <div className="mx-auto grid max-w-shell items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-6">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.03] py-1.5 pl-2.5 pr-3.5 backdrop-blur">
              <span className="status-dot" />
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                Local-first · no account · v1
              </span>
            </span>

            <h1 className="display mt-7 text-[clamp(3.3rem,7.2vw,6.6rem)]">
              Attention,
              <br />
              <span className="serif italic text-gradient pr-3">rendered.</span>
            </h1>

            <p className="lede mt-7 max-w-[430px] text-[15.5px]">
              LUMEN is a private observatory for deep work — a timer, a mixer and a quiet record,
              shaped in glass and light. Nothing leaves this device.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/studio" className="btn btn-primary">
                Enter the studio <Icon name="arrow-right" size={15} />
              </Link>
              <SoundHeroButton />
            </div>

            <dl className="mt-11 grid max-w-[430px] grid-cols-3 gap-6 border-t border-white/[0.07] pt-6">
              <HeroStat label="Today" value={formatDuration(insights.todaySeconds)} />
              <HeroStat label="This week" value={formatDuration(insights.weekSeconds)} />
              <HeroStat
                label="Streak"
                value={insights.streak > 0 ? `${insights.streak}d` : '—'}
              />
            </dl>
          </div>

          <div className="relative">
            <div className="relative mx-auto w-full max-w-[520px]">
              <LiquidOrb accent={accent} motion={state.settings.motion} className="aspect-square w-full" />
              <NowCard />
              <div className="glass absolute right-0 top-4 hidden items-center gap-2 rounded-full py-2 pl-3 pr-4 sm:flex">
                <Icon name="layers" size={12} className="text-accent" />
                <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/35">
                  WebGL · realtime
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y border-white/[0.06] bg-white/[0.012]">
        <div className="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4 font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/25">
          <span>Generative audio</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" />
          <span>Three.js optics</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" />
          <span>No telemetry</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" />
          <span>Keyboard native</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" />
          <span>LocalStorage only</span>
        </div>
      </div>

      <section className="mx-auto max-w-shell px-6 pb-6 pt-24 sm:pt-32">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">01 / The instrument</p>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.4rem)]">
                Three systems.
                <br />
                <span className="serif italic text-white/55">One quiet loop.</span>
              </h2>
            </div>
            <p className="lede max-w-[320px] pb-1 text-[13.5px]">
              Time, sound and memory, held in one place. Every control is live — nothing here is a
              mockup.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-6">
          <Reveal className="h-full md:col-span-3">
            <div className="glass spotlight glass-hover relative flex h-full flex-col overflow-hidden rounded-[26px] p-6 sm:p-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="eyebrow">01 · Sessions</p>
                  <h3 className="mt-5 text-[23px] font-light tracking-[-0.02em]">A horizon you can see.</h3>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/60">
                  <Icon name="clock" size={17} />
                </span>
              </div>
              <p className="mt-3 max-w-[330px] text-[13px] leading-relaxed text-white/40">
                A monospace countdown in glass. Pause, resume, close early — or let the bell find you.
              </p>
              <div className="mt-7 flex flex-1 flex-wrap items-center gap-5">
                <HorizonDial progress={horizonProgress} label={`${horizonMinutes}m`} />
                <div className="min-w-0 flex-1 basis-[130px]">
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/25">
                    Current horizon
                  </span>
                  <p className="mt-1.5 font-mono text-[23px] font-light leading-none tabular text-white/90">
                    {horizonMinutes} min
                  </p>
                  <p className="mt-2 truncate text-[11px] text-white/35">
                    {last
                      ? `${last.intention || 'Unnamed session'} · ${relativeDay(last.startedAt).toLowerCase()}`
                      : 'Your first horizon is waiting'}
                  </p>
                </div>
                <Link to="/studio" className="btn btn-sm self-end sm:self-center">
                  Open studio <Icon name="arrow-right" size={13} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal className="h-full md:col-span-3" delay={0.06}>
            <AtmosphereCard />
          </Reveal>

          <Reveal className="h-full md:col-span-2" delay={0.1}>
            <MemoryCard sessions={state.sessions} />
          </Reveal>

          <Reveal className="h-full md:col-span-4" delay={0.14}>
            <PrivacyCard />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-shell px-6 py-24 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow">02 / Protocol</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.4rem)]">
              Three moves,
              <br />
              <span className="serif italic text-white/55">then quiet.</span>
            </h2>
            <p className="lede mt-6 max-w-[300px] text-[13.5px]">
              No onboarding funnel. No streak guilt. A short ritual you can finish before the coffee
              cools.
            </p>
            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/[0.08] px-3 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/30">
              <Icon name="lock" size={11} /> Runs in this tab
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <ol className="border-t border-white/[0.07]">
              {STEPS.map((step, index) => (
                <li key={step.title} className="group border-b border-white/[0.07] py-8">
                  <div className="flex gap-5 sm:gap-8">
                    <span className="pt-1 font-mono text-[10.5px] tracking-[0.1em] text-accent/70">
                      0{index + 1}
                    </span>
                    <div className="flex-1">
                      <h3 className="text-[18.5px] font-normal tracking-[-0.01em] text-white/90">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-[440px] text-[13.5px] leading-relaxed text-white/40">
                        {step.body}
                      </p>
                      <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/20">
                        {step.meta}
                      </p>
                    </div>
                    <Icon
                      name="arrow-up-right"
                      size={16}
                      className="shrink-0 text-white/12 transition-colors duration-300 group-hover:text-white/50"
                    />
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="px-6 pb-24 sm:pb-28">
        <Reveal className="mx-auto max-w-shell">
          <div className="glass edge-light relative overflow-hidden rounded-[32px] px-6 py-16 text-center sm:rounded-[38px] sm:px-10 sm:py-20">
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[680px] max-w-[130vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-[70px]"
              style={{
                background: `radial-gradient(circle, ${accent.a}22 0%, ${accent.b}12 42%, transparent 70%)`,
              }}
            />
            <p className="eyebrow relative">Open the instrument</p>
            <h2 className="display relative mx-auto mt-5 max-w-[780px] text-[clamp(2.4rem,5.4vw,4.6rem)]">
              The next hour is <span className="serif italic text-gradient">yours.</span>
            </h2>
            <p className="lede relative mx-auto mt-5 max-w-[420px] text-[14px]">
              No sign-up, no download, no cloud. Open the studio and start the clock.
            </p>
            <div className="relative mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link to="/studio" className="btn btn-primary">
                Begin a session <Icon name="arrow-right" size={15} />
              </Link>
              <Link to="/insights" className="btn">
                See the record
              </Link>
            </div>
            <p className="relative mt-9 font-mono text-[8.5px] uppercase tracking-[0.22em] text-white/20">
              Local-first <span className="mx-1.5 text-white/10">·</span> No account
              <span className="mx-1.5 text-white/10">·</span> v1.0.0
            </p>
          </div>
        </Reveal>
      </section>
    </>
  )
}
