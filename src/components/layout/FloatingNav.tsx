import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import { useAtmosphere } from '../../lib/useAtmosphere'
import { Icon, type IconName } from '../ui/Icon'

const LINKS: Array<{ to: string; label: string; icon: IconName }> = [
  { to: '/', label: 'Overview', icon: 'home' },
  { to: '/studio', label: 'Studio', icon: 'studio' },
  { to: '/insights', label: 'Insight', icon: 'insight' },
  { to: '/system', label: 'System', icon: 'settings' },
]

export function LogoMark() {
  return (
    <span className="relative grid h-[24px] w-[24px] place-items-center">
      <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_34%_28%,#fff8ec,#efd6ae_44%,#6f5a3c_100%)] shadow-[0_0_16px_rgba(240,213,171,0.4)]" />
      <span className="absolute inset-0 rounded-full border border-white/20" />
      <span className="absolute h-[66%] w-[112%] rounded-[999px] border border-white/25 [transform:rotate(-28deg)]" />
    </span>
  )
}

export function FloatingNav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { enabled, toggle } = useAtmosphere()

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-6">
      <nav
        aria-label="Primary"
        className="nav-blur mx-auto flex h-[58px] w-full max-w-[1020px] items-center justify-between rounded-full px-3 sm:px-3.5 sm:pl-5"
      >
        <NavLink to="/" className="group flex items-center gap-2.5" aria-label="LUMEN — overview">
          <LogoMark />
          <span className="text-[11.5px] font-medium tracking-[0.3em] text-white/90">LUMEN</span>
        </NavLink>

        <div className="hidden items-center gap-0.5 rounded-full border border-white/[0.06] bg-black/25 p-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative flex h-9 items-center gap-2 rounded-full px-4 text-[12.5px] transition-colors duration-300 ${
                  isActive ? 'text-white' : 'text-white/50 hover:text-white/85'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.07]"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative z-10">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              aria-label={link.label}
              className={({ isActive }) =>
                `relative grid h-9 w-9 place-items-center rounded-full transition-colors ${
                  isActive ? 'text-white' : 'text-white/40'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-mobile"
                      className="absolute inset-0 rounded-full bg-white/[0.08]"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  ) : null}
                  <Icon name={link.icon} size={16} className="relative z-10" />
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="icon-btn hidden sm:inline-flex"
            aria-label={enabled ? 'Mute atmosphere' : 'Enable atmosphere'}
            title={enabled ? 'Mute atmosphere' : 'Enable atmosphere'}
            onClick={toggle}
          >
            <Icon name={enabled ? 'sound' : 'mute'} size={16} />
          </button>
          <button
            type="button"
            onClick={onOpenPalette}
            className="group flex h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11.5px] text-white/45 transition-colors hover:border-white/15 hover:text-white/80"
            aria-label="Open command palette"
          >
            <Icon name="search" size={14} />
            <span className="hidden sm:inline">Command</span>
            <kbd className="hidden rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-white/45 sm:block">
              ⌘K
            </kbd>
          </button>
        </div>
      </nav>
    </header>
  )
}
