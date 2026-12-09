import { useId } from 'react'

interface SliderNumberInputProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  hint?: string
  onChange: (nextValue: number) => void
}

export function SliderNumberInput({
  label,
  value,
  min,
  max,
  step,
  unit,
  hint,
  onChange,
}: SliderNumberInputProps) {
  const inputId = useId()
  const sliderId = useId()

  const handleNumberChange = (raw: string) => {
    const parsed = Number(raw)
    if (!Number.isFinite(parsed)) {
      onChange(min)
      return
    }
    const clamped = Math.min(max, Math.max(min, parsed))
    onChange(clamped)
  }

  return (
    <div className="space-y-2 rounded-xl border border-[#203D46] bg-[#101E2D]/60 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#F5F8F7]"
        >
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={inputId}
            type="number"
            min={min}
            max={max}
            step={step}
            value={Number.isFinite(value) ? value : min}
            onChange={(e) => handleNumberChange(e.target.value)}
            className="w-28 rounded-lg border border-[#203D46] bg-[#17303B] px-2.5 py-1 text-right text-sm font-semibold text-[#F5F8F7] focus:border-[#67BDE5] focus:outline-none"
          />
          <span className="min-w-[2.5rem] text-xs font-medium text-[#A2B5B6]">
            {unit}
          </span>
        </div>
      </div>

      <input
        id={sliderId}
        aria-label={`${label} slider`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))}
        onChange={(e) => handleNumberChange(e.target.value)}
        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#203D46]"
      />

      {hint && <p className="text-xs text-[#A2B5B6]">{hint}</p>}
    </div>
  )
}
