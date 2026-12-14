import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CommandPalette } from './CommandPalette'
import { FloatingNav, LogoMark } from './FloatingNav'
import { Toasts } from '../ui/Toasts'
import { Icon } from '../ui/Icon'

function Footer() {
  return (
    <footer className="relative mt-10 border-t border-white/[0.06] px-6 pb-10 pt-12">
      <div className="mx-auto max-w-shell">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-[280px]">
            <Link to="/" className="flex items-center gap-2.5" aria-label="LUMEN — overview">
              <LogoMark />
              <span className="text-[11.5px] font-medium tracking-[0.3em] text-white/90">LUMEN</span>
            </Link>
            <p className="mt-4 text-[12.5px] leading-relaxed text-white/35">
              A quiet instrument for deep work. Built for the browser, stored on your device.
            </p>
          </div>

          <div className="flex gap-16">
            <div>
              <p className="eyebrow">Instrument</p>
              <ul className="mt-4 space-y-2.5 text-[12.5px]">
                <li><Link className="link-underline" to="/studio">Studio</Link></li>
                <li><Link className="link-underline" to="/insights">Insight</Link></li>
                <li><Link className="link-underline" to="/system">System</Link></li>
              </ul>
            </div>
            <div>
              <p className="eyebrow">Principles</p>
              <ul className="mt-4 space-y-2.5 text-[12.5px] text-white/40">
                <li className="flex items-center gap-2"><Icon name="lock" size={12} /> No account</li>
                <li className="flex items-center gap-2"><Icon name="layers" size={12} /> No backend</li>
                <li className="flex items-center gap-2"><Icon name="sound" size={12} /> No streams</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-[11px] text-white/25 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono tracking-[0.08em]">© {new Date().getFullYear()} LUMEN · V1.0.0</p>
          <p className="font-mono tracking-[0.08em]">
            LOCAL-FIRST <span className="mx-1.5 text-white/15">/</span> SET IN GEIST &amp; INSTRUMENT SERIF
          </p>
        </div>
      </div>
    </footer>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((current) => !current)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <div className="aurora" aria-hidden="true">
        <div className="aurora__beam" />
      </div>
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <FloatingNav onOpenPalette={() => setPaletteOpen(true)} />
      <div className="relative z-10 flex min-h-svh flex-col">
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <Toasts />
    </>
  )
}
