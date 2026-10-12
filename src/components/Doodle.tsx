type Kind = 'underline' | 'spark' | 'arc' | 'squiggle' | 'circle'
type Props = { kind: Kind; className?: string; stroke?: string }

export default function Doodle({ kind, className = '', stroke = 'currentColor' }: Props) {
  const common = { fill: 'none', stroke, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg className={className} aria-hidden="true" focusable="false" viewBox={kind === 'underline' || kind === 'squiggle' ? '0 0 200 20' : '0 0 60 60'} preserveAspectRatio="none">
      {kind === 'underline' && <path className="draw" {...common} d="M3 12 C40 4 80 16 120 9 S180 6 197 11" />}
      {kind === 'squiggle' && <path className="draw" {...common} d="M2 10 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t18 0" />}
      {kind === 'spark' && <path {...common} d="M30 4 L33 26 L56 30 L33 34 L30 56 L27 34 L4 30 L27 26 Z" />}
      {kind === 'arc' && <path className="draw" {...common} d="M6 50 C8 20 30 6 54 8" />}
      {kind === 'circle' && <path className="draw" {...common} d="M30 5 C48 4 57 18 55 32 C53 48 38 57 24 54 C9 51 3 36 6 22 C9 11 20 6 34 7" />}
    </svg>
  )
}
