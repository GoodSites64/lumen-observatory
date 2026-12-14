import type { Accent, AccentId, LayerId, Settings } from './types'

export const ACCENTS: Accent[] = [
  {
    id: 'champagne',
    name: 'Champagne',
    note: 'Warm light against cold glass.',
    a: '#f0d5ab',
    b: '#93b9ff',
  },
  {
    id: 'ion',
    name: 'Ion',
    note: 'Glacier blue, electrically still.',
    a: '#a9dcff',
    b: '#c3b0ff',
  },
  {
    id: 'orchid',
    name: 'Orchid',
    note: 'Violet dusk with a mineral edge.',
    a: '#e0b9ff',
    b: '#8fe7d8',
  },
  {
    id: 'verdant',
    name: 'Verdant',
    note: 'Pale green, like light through water.',
    a: '#bfe9cf',
    b: '#f4d7a4',
  },
]

export const ACCENT_MAP: Record<AccentId, Accent> = ACCENTS.reduce(
  (map, accent) => ({ ...map, [accent.id]: accent }),
  {} as Record<AccentId, Accent>,
)

export interface Layer {
  id: LayerId
  name: string
  kind: string
  description: string
}

export const LAYERS: Layer[] = [
  {
    id: 'abyss',
    name: 'Abyss',
    kind: 'Sub drone',
    description: 'A slow 55 Hz current, felt more than heard.',
  },
  {
    id: 'nocturne',
    name: 'Nocturne',
    kind: 'Harmonic pad',
    description: 'Detuned triangles drifting through a low filter.',
  },
  {
    id: 'rain',
    name: 'Rainfall',
    kind: 'Filtered noise',
    description: 'Soft high-band noise, steady as weather.',
  },
  {
    id: 'shimmer',
    name: 'Shimmer',
    kind: 'Distant bells',
    description: 'A pair of pure tones inside a long delay.',
  },
]

export const LAYER_IDS: LayerId[] = LAYERS.map((layer) => layer.id)

export const DEFAULT_SETTINGS: Settings = {
  accent: 'champagne',
  motion: true,
  master: 0.68,
  layers: { abyss: 0.6, nocturne: 0.42, rain: 0.34, shimmer: 0.18 },
  lastDuration: 25,
}

export const hexToRgbTriplet = (hex: string): string => {
  const value = hex.replace('#', '')
  const int = Number.parseInt(value, 16)
  return `${(int >> 16) & 255} ${(int >> 8) & 255} ${int & 255}`
}
