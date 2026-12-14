import type { CSSProperties } from 'react'

interface SliderProps {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label: string
  disabled?: boolean
  className?: string
}

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 1,
  step = 0.01,
  label,
  disabled = false,
  className = '',
}: SliderProps) {
  const ratio = max === min ? 0 : (value - min) / (max - min)
  const fill = Math.min(100, Math.max(0, ratio * 100))
  return (
    <input
      type="range"
      className={`slider ${className}`}
      style={{ '--fill': `${fill}%` } as CSSProperties}
      value={value}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => onValueChange(Number(event.target.value))}
    />
  )
}
