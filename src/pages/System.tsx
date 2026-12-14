import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import { Reveal } from '../components/ui/Reveal'
import { Slider } from '../components/ui/Slider'
import { Switch } from '../components/ui/Switch'
import { audio } from '../lib/audio'
import { exportData } from '../lib/export'
import { eraseEverything, patchSettings, STORAGE_KEY } from '../lib/store'
import { ACCENTS } from '../lib/theme'
import { pushToast } from '../lib/toast'
import { useAppState } from '../lib/useAppState'
import { useAtmosphere } from '../lib/useAtmosphere'
import { useTitle } from '../lib/useTitle'

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2.5 text-[20px] font-light tracking-[-0.02em]">{title}</h2>
      </div>
      <p className="max-w-[300px] text-[11.5px] leading-relaxed text-white/32 sm:text-right">{description}</p>
    </div>
  )
}

export function System() {
  useTitle('System')
  const state = useAppState()
  const atmosphere = useAtmosphere()
  const [confirmErase, setConfirmErase] = useState(false)

  const handleErase = () => {
    eraseEverything()
    audio.disable()
    setConfirmErase(false)
    pushToast('Everything erased', 'This browser holds a clean instrument again')
  }

  const handleExport = () => {
    exportData()
    pushToast('Data exported', 'A local JSON copy is in your downloads')
  }

  return (
    <div className="mx-auto max-w-[900px] px-6 pb-10 pt-28 sm:pt-36">
      <div>
        <p className="eyebrow">System</p>
        <h1 className="display mt-4 text-[clamp(2.3rem,5vw,3.8rem)]">
          Tune the <span className="serif italic text-gradient pr-1">instrument.</span>
        </h1>
        <p className="lede mt-5 max-w-[440px] text-[14px]">
          Light, sound and memory. Every setting is stored with the same care as your sessions — on
          this device only.
        </p>
      </div>

      <Reveal className="mt-10">
        <section className="glass rounded-[28px] p-6 sm:p-8">
          <SectionHeading
            eyebrow="Appearance"
            title="Light, tuned."
            description="Accent lighting moves through the glass, the dial and the WebGL core."
          />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ACCENTS.map((accent) => {
              const selected = state.settings.accent === accent.id
              return (
                <button
                  key={accent.id}
                  type="button"
                  onClick={() => patchSettings({ accent: accent.id })}
                  aria-pressed={selected}
                  className={`relative rounded-2xl border p-4 text-left transition-all duration-300 ${
                    selected
                      ? 'border-accent/45 bg-white/[0.06]'
                      : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <span
                    className="block h-9 w-9 rounded-full border border-white/20"
                    style={{
                      background: `radial-gradient(circle at 34% 28%, ${accent.a}, ${accent.b})`,
                      boxShadow: `0 0 24px ${accent.a}55`,
                    }}
                  />
                  <span className="mt-3 block text-[12.5px] text-white/85">{accent.name}</span>
                  <span className="mt-1 block text-[10px] leading-snug text-white/28">{accent.note}</span>
                  {selected ? (
                    <span className="absolute right-3 top-3 text-accent">
                      <Icon name="check" size={13} strokeWidth={2} />
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex items-center justify-between gap-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5">
            <div>
              <p className="text-[12.5px] text-white/80">Motion</p>
              <p className="mt-0.5 max-w-[460px] text-[10.5px] leading-relaxed text-white/30">
                Ambient gradients, orb rotation and page transitions. Turn it off for stillness.
              </p>
            </div>
            <Switch
              checked={state.settings.motion}
              onChange={(next) => patchSettings({ motion: next })}
              label="Interface motion"
            />
          </div>
        </section>
      </Reveal>

      <Reveal className="mt-4" delay={0.05}>
        <section className="glass rounded-[28px] p-6 sm:p-8">
          <SectionHeading
            eyebrow="Sound"
            title="Four layers, one engine."
            description="Synthesised in the browser with Web Audio. No samples, no streams, no downloads."
          />

          <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5 text-[12px] text-white/70">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${atmosphere.enabled ? 'bg-accent' : 'bg-white/20'}`} />
              <span className="truncate">{atmosphere.enabled ? 'Engine running' : 'Engine idle'}</span>
              <span className="ml-2 hidden font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/22 sm:inline">
                Web Audio · live
              </span>
            </div>
            <Switch
              checked={atmosphere.enabled}
              onChange={(next) => void atmosphere.setEnabled(next)}
              label="Atmosphere sound"
            />
          </div>

          <div className="mt-4 flex items-center gap-4">
            <Slider
              value={state.settings.master}
              onValueChange={(value) => patchSettings({ master: value })}
              label="Master volume"
            />
            <span className="w-[44px] shrink-0 text-right font-mono text-[10.5px] tabular text-white/45">
              {Math.round(state.settings.master * 100)}%
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <p className="max-w-[420px] text-[10.5px] leading-relaxed text-white/28">
              Browsers block audio until you interact with the page. If the switch does nothing, click
              it again — the engine resumes on your gesture.
            </p>
            <Link to="/studio" className="text-[11.5px] text-accent transition-opacity hover:opacity-80">
              Mix the layers in the studio →
            </Link>
          </div>
        </section>
      </Reveal>

      <Reveal className="mt-4" delay={0.1}>
        <section className="glass rounded-[28px] p-6 sm:p-8">
          <SectionHeading
            eyebrow="Local memory"
            title="The ledger, in your hands."
            description="Export a readable copy, or erase the instrument. There is no remote copy to delete."
          />

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Intentions', value: state.intentions.length },
              { label: 'Sessions', value: state.sessions.length },
              { label: 'Active session', value: state.active ? '1' : '0' },
              { label: 'Cloud copies', value: '0' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">{item.label}</p>
                <p className="mt-1.5 font-mono text-[16px] text-white/75">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/40">
                <Icon name="download" size={14} />
              </span>
              <div>
                <p className="text-[12px] text-white/75">Export a JSON copy</p>
                <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/22">
                  {STORAGE_KEY}
                </p>
              </div>
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={handleExport}>
              Download data
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-[#ff8a8a]/15 bg-[#ff8a8a]/[0.03] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#ff8a8a]/15 text-[#ffb1b1]/60">
                <Icon name="trash" size={14} />
              </span>
              <div>
                <p className="text-[12px] text-white/75">Erase the instrument</p>
                <p className="mt-0.5 text-[10.5px] text-white/28">
                  Intentions, sessions, settings and the active clock.
                </p>
              </div>
            </div>
            {confirmErase ? (
              <div className="flex items-center gap-2">
                <button type="button" className="btn btn-sm !border-[#ff8a8a]/30 !text-[#ffc4c4]" onClick={handleErase}>
                  Yes, erase
                </button>
                <button type="button" className="btn btn-sm btn-quiet" onClick={() => setConfirmErase(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-sm" onClick={() => setConfirmErase(true)}>
                Erase everything
              </button>
            )}
          </div>
        </section>
      </Reveal>

      <Reveal className="mt-4" delay={0.15}>
        <section className="glass rounded-[28px] p-6 sm:p-8">
          <SectionHeading
            eyebrow="Environment"
            title="Plain facts."
            description="What runs, where it runs, and what it asks for. Nothing hidden."
          />
          <dl className="mt-6 divide-y divide-white/[0.055]">
            {[
              { label: 'Version', value: '1.0.0' },
              { label: 'Interface', value: 'React · TypeScript · Tailwind · Motion · Three.js' },
              { label: 'Storage', value: 'LocalStorage · this browser only' },
              { label: 'Backend', value: 'None' },
              { label: 'Accounts', value: 'None' },
              { label: 'Keyboard', value: '⌘K / Ctrl K — command palette' },
            ].map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-6 py-3.5">
                <dt className="text-[11.5px] text-white/35">{row.label}</dt>
                <dd className="max-w-[62%] text-right text-[11px] leading-relaxed text-white/65">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <a
              href="https://github.com/GoodSites64/lumen-observatory"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[11.5px] text-white/45 transition-colors hover:text-white"
            >
              <Icon name="github" size={14} /> View the source
            </a>
            <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/20">
              Deployed on GitHub Pages
            </span>
          </div>
        </section>
      </Reveal>
    </div>
  )
}
