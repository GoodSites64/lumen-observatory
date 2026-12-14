import type { ReactNode, SVGProps } from 'react'

export type IconName =
  | 'home'
  | 'studio'
  | 'insight'
  | 'settings'
  | 'play'
  | 'pause'
  | 'stop'
  | 'plus'
  | 'check'
  | 'x'
  | 'trash'
  | 'download'
  | 'sound'
  | 'mute'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'clock'
  | 'spark'
  | 'search'
  | 'chevron-right'
  | 'lock'
  | 'layers'
  | 'headphones'
  | 'refresh'
  | 'github'

const icons: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.8 12 3.5l9 7.3" />
      <path d="M5.5 9.6V19a1.5 1.5 0 0 0 1.5 1.5h3.2v-5.7h3.6v5.7H17a1.5 1.5 0 0 0 1.5-1.5V9.6" />
    </>
  ),
  studio: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17M3.9 8.5h16.2M3.9 15.5h16.2" />
    </>
  ),
  insight: (
    <>
      <path d="M4 20V11M10 20V4.5M16 20v-6M22 20H2" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  play: <path d="M8 5.5 18 12 8 18.5Z" />,
  pause: <path d="M9 5v14M15 5v14" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.4 4.4L19 6.8" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  trash: (
    <>
      <path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4l.9-12" />
      <path d="M10.5 11v5.5M13.5 11v5.5" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4Z" />
      <path d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.8a7.4 7.4 0 0 1 0 10.4" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4Z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </>
  ),
  'arrow-right': <path d="M4 12h15M13.5 6.5 20 12l-6.5 5.5" />,
  'arrow-up-right': <path d="M7 17 17 7M8.5 7H17v8.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3.5c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  'chevron-right': <path d="m9 5.5 6.5 6.5L9 18.5" />,
  lock: (
    <>
      <rect x="4.8" y="10" width="14.4" height="10.5" rx="2.4" />
      <path d="M8.4 10V7.6a3.6 3.6 0 0 1 7.2 0V10" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.5 8.5 4.5L12 12.5 3.5 8Z" />
      <path d="m4.5 12.5 7.5 4 7.5-4M4.5 16.5l7.5 4 7.5-4" />
    </>
  ),
  headphones: (
    <>
      <path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" />
      <rect x="3.5" y="13.5" width="4" height="6" rx="1.6" />
      <rect x="16.5" y="13.5" width="4" height="6" rx="1.6" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M20 4.5V9h-4.5" />
    </>
  ),
  github: (
    <path d="M9.3 20.4v-2.7c-3.4.7-4.1-1.6-4.1-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.6-1.3-5.6-6 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.7-2.9 5.7-5.6 6 .4.4.8 1.1.8 2.2v3.5" />
  ),
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  size?: number
}

export function Icon({ name, size = 18, strokeWidth = 1.5, ...rest }: IconProps) {
  const filled = name === 'play' || name === 'github'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {icons[name]}
    </svg>
  )
}
