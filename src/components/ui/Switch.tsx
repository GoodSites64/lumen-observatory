interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}

export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-[26px] w-[44px] shrink-0 rounded-full border transition-colors duration-300 ${
        checked
          ? 'border-white/40 bg-[linear-gradient(180deg,#fdf6ea,#e9d1aa)]'
          : 'border-white/12 bg-white/[0.06]'
      } ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
    >
      <span
        className={`absolute top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full transition-all duration-300 ease-silk ${
          checked
            ? 'left-[22px] bg-[#151318] shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
            : 'left-[4px] bg-white/55 shadow-[0_1px_3px_rgba(0,0,0,0.4)]'
        }`}
      />
    </button>
  )
}
