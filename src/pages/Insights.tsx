import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import { Reveal } from '../components/ui/Reveal'
import { formatDuration, formatTime, hourLabel, relativeDay } from '../lib/format'
import { getInsights } from '../lib/insights'
import { clearSessions, removeSession } from '../lib/store'
import { pushToast } from '../lib/toast'
import { useAppState } from '../lib/useAppState'
import { useTitle } from '../lib/useTitle'

function Metric({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note: string
}) {
  return (
    <div className="p-5 sm:p-6">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-mono text-[26px] font-light leading-none tracking-[-0.03em] tabular text-white sm:text-[30px]">
        {value}
      </p>
      <p className="mt-2.5 text-[10.5px] leading-snug text-white/30">{note}</p>
    </div>
  )
}

function Rhythm({ insights }: { insights: ReturnType<typeof getInsights> }) {
  const rows = [
    { label: 'Average session', value: insights.averageSeconds > 0 ? formatDuration(insights.averageSeconds) : '—' },
    {
      label: 'Best day',
      value: insights.bestDay ? `${insights.bestDay.label} · ${formatDuration(insights.bestDay.seconds)}` : '—',
    },
    { label: 'Today', value: formatDuration(insights.todaySeconds) },
    { label: 'Last seven days', value: formatDuration(insights.weekSeconds) },
  ]

  return (
    <div className="glass flex h-full flex-col rounded-[28px] p-6 sm:p-7">
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">Rhythm</p>
          <h2 className="mt-2.5 text-[18px] font-light tracking-[-0.015em]">How you work.</h2>
        </div>
        <Icon name="spark" size={15} className="text-white/25" />
      </div>
      <dl className="mt-6 space-y-3.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 border-b border-white/[0.05] pb-3 last:border-0">
            <dt className="text-[11.5px] text-white/35">{row.label}</dt>
            <dd className="text-right font-mono text-[11px] tabular text-white/70">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between text-[10.5px]">
          <span className="text-white/35">Completed horizons</span>
          <span className="font-mono tabular text-white/55">
            {insights.completedSessions} / {insights.totalSessions}
          </span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,rgb(var(--accent)/0.5),rgb(var(--accent)))]"
            style={{ width: `${insights.completionRate}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export function Insights() {
  useTitle('Insight')
  const { sessions } = useAppState()
  const insights = getInsights(sessions)
  const [confirmClear, setConfirmClear] = useState(false)
  const peak = Math.max(...insights.daily.map((point) => point.seconds), 1)

  const handleClear = () => {
    clearSessions()
    pushToast('Record cleared', 'All sessions were removed from this device')
    setConfirmClear(false)
  }

  return (
    <div className="mx-auto max-w-shell px-6 pb-10 pt-28 sm:pt-36">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Insight</p>
          <h1 className="display mt-4 text-[clamp(2.3rem,5vw,3.8rem)]">
            A record of <span className="serif italic text-gradient pr-1">attention.</span>
          </h1>
        </div>
        <p className="lede max-w-[300px] pb-1 text-[13px] sm:text-right">
          No graphs for their own sake. Only what your own timestamps can prove.
        </p>
      </div>

      <Reveal className="mt-10">
        <div className="glass grid grid-cols-2 overflow-hidden rounded-[28px] md:grid-cols-4">
          <div className="border-b border-white/[0.06] md:border-b-0">
            <Metric
              label="Total focus"
              value={formatDuration(insights.totalSeconds)}
              note={`${insights.totalSessions} ${insights.totalSessions === 1 ? 'session' : 'sessions'} on record`}
            />
          </div>
          <div className="border-b border-l border-white/[0.06] md:border-b-0">
            <Metric
              label="Current streak"
              value={insights.streak > 0 ? `${insights.streak}d` : '—'}
              note={insights.streak > 0 ? 'Consecutive days of focus' : 'One session starts the streak'}
            />
          </div>
          <div className="md:border-l md:border-white/[0.06]">
            <Metric
              label="Completion"
              value={`${insights.completionRate}%`}
              note={`${insights.completedSessions} ${insights.completedSessions === 1 ? 'session' : 'sessions'} reached the horizon`}
            />
          </div>
          <div className="border-l border-white/[0.06]">
            <Metric
              label="Peak hour"
              value={insights.topHour === null ? '—' : hourLabel(insights.topHour)}
              note="When your focus lands most often"
            />
          </div>
        </div>
      </Reveal>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          <div className="glass h-full rounded-[28px] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Last fourteen days</p>
                <h2 className="mt-2.5 text-[19px] font-light tracking-[-0.015em]">Focus, by day</h2>
              </div>
              <p className="text-right font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-white/25">
                {formatDuration(insights.weekSeconds)}
                <br />
                last 7 days
              </p>
            </div>

            <div className="mt-8">
              <div className="flex h-[176px] items-end gap-1.5 sm:gap-2.5">
                {insights.daily.map((point) => {
                  const height = point.seconds > 0 ? Math.max(6, (point.seconds / peak) * 100) : 2
                  return (
                    <div key={point.key} className="group relative flex h-full flex-1 items-end">
                      <div
                        role="img"
                        aria-label={`${point.label}: ${point.seconds > 0 ? formatDuration(point.seconds) : 'no focus'}`}
                        className={`w-full rounded-t-[3px] transition-all duration-300 group-hover:brightness-125 ${
                          point.seconds === 0
                            ? 'bg-white/[0.07]'
                            : point.isToday
                              ? 'bg-[linear-gradient(180deg,#fff7ea,rgb(var(--accent)))]'
                              : 'bg-[linear-gradient(180deg,rgba(255,255,255,0.42),rgba(255,255,255,0.09))]'
                        }`}
                        style={{ height: `${height}%` }}
                      />
                      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#0b0d14]/95 px-2 py-1 font-mono text-[9px] text-white/70 opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100">
                        {point.label} · {point.seconds > 0 ? formatDuration(point.seconds) : 'rest'}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-3 flex gap-1.5 sm:gap-2.5">
                {insights.daily.map((point) => (
                  <span
                    key={point.key}
                    className={`flex-1 text-center font-mono text-[8.5px] uppercase tracking-[0.06em] ${
                      point.isToday ? 'text-accent' : 'text-white/25'
                    }`}
                  >
                    {point.weekday}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <span className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/25">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Today
                </span>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/20">
                  {sessions.length === 0 ? 'Awaiting first session' : `${formatDuration(insights.todaySeconds)} today`}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal className="h-full lg:col-span-4" delay={0.06}>
          <Rhythm insights={insights} />
        </Reveal>
      </div>

      <Reveal className="mt-4">
        <div className="glass rounded-[28px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Ledger</p>
              <h2 className="mt-2.5 text-[19px] font-light tracking-[-0.015em]">Every horizon you kept.</h2>
            </div>
            {sessions.length > 0 ? (
              confirmClear ? (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-white/40">Erase the ledger?</span>
                  <button type="button" className="btn btn-sm" onClick={handleClear}>
                    Erase
                  </button>
                  <button type="button" className="btn btn-sm btn-quiet" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" className="btn btn-sm btn-quiet" onClick={() => setConfirmClear(true)}>
                  <Icon name="trash" size={12} /> Clear record
                </button>
              )
            ) : null}
          </div>

          {sessions.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] px-6 py-14 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/40">
                <Icon name="insight" size={18} />
              </span>
              <p className="mt-4 text-[13px] text-white/50">The record starts with one session.</p>
              <p className="mt-1 max-w-[280px] text-[11.5px] leading-relaxed text-white/25">
                Every horizon you finish will appear here — with its intention, length and time.
              </p>
              <Link to="/studio" className="btn btn-sm btn-primary mt-6">
                Enter the studio <Icon name="arrow-right" size={12} />
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-white/[0.055]">
              {sessions.slice(0, 40).map((session) => (
                <li key={session.id} className="group flex items-center gap-3 py-4 sm:gap-4">
                  <div className="hidden w-[92px] shrink-0 sm:block">
                    <p className="text-[11.5px] text-white/55">{relativeDay(session.startedAt)}</p>
                    <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/22">
                      {formatTime(session.startedAt)}
                    </p>
                  </div>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      session.completed ? 'bg-accent' : 'bg-white/25'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-white/80">
                      {session.intention || 'Unnamed session'}
                    </p>
                    <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.13em] text-white/25">
                      {session.completed ? 'Reached horizon' : 'Closed early'} ·{' '}
                      {Math.round(session.targetSeconds / 60)} min target
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular text-white/60">
                    {formatDuration(session.seconds)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete session ${session.intention || 'unnamed'}`}
                    onClick={() => {
                      removeSession(session.id)
                      pushToast('Session removed')
                    }}
                    className="icon-btn !h-7 !w-7 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                  >
                    <Icon name="trash" size={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </div>
  )
}
