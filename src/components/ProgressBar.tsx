type Props = { value: number; max: number; label: string; review?: boolean }

export default function ProgressBar({ value, max, label, review }: Props) {
  const pct = Math.round((value / max) * 100)
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-[0.18em]" aria-live="polite">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label} className="h-3 overflow-hidden rounded-full border border-ink bg-cream">
        <div className={`h-full transition-[width] duration-500 ${review ? 'bg-[repeating-linear-gradient(45deg,#000_0_6px,#FF5400_6px_12px)]' : 'bg-orange'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
