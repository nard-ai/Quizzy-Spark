import type { JenMood, JenSize } from '../types/quiz'

const sizes: Record<JenSize, string> = { sm: 'w-16', md: 'w-28', lg: 'w-40' }

type Props = { mood: JenMood; size?: JenSize; className?: string }

/** Jen: an original chibi mascot. One anatomy; moods swap arms, brows, mouth and motion marks. */
export default function JenMascot({ mood, size = 'md', className = '' }: Props) {
  const walking = mood === 'walking'
  const bodyAnim = walking ? 'jen-bob' : mood === 'celebrate' ? 'jen-jump' : 'jen-idle'
  const look = mood === 'curious' ? 4 : 0
  return (
    <svg viewBox="0 0 120 160" className={`${sizes[size]} h-auto overflow-visible ${className}`} aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="154" rx="30" ry="4" fill="#000" opacity="0.12" />
      <g className={bodyAnim}>
        {/* legs */}
        <g className={walking ? 'jen-leg-a' : ''}><path d="M50 122 L48 146" stroke="#000" strokeWidth="5" strokeLinecap="round" /><path d="M42 148 h10" stroke="#000" strokeWidth="5" strokeLinecap="round" /></g>
        <g className={walking ? 'jen-leg-b' : ''}><path d="M70 122 L72 146" stroke="#000" strokeWidth="5" strokeLinecap="round" /><path d="M68 148 h10" stroke="#000" strokeWidth="5" strokeLinecap="round" /></g>
        {/* dress */}
        <path d="M42 92 Q60 86 78 92 L86 126 Q60 132 34 126 Z" fill="#FF5400" stroke="#000" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M52 100 q8 5 16 0" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" />
        {/* arms */}
        {mood === 'celebrate' ? (
          <>
            <path d="M42 98 Q30 84 26 70" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M78 98 Q90 84 94 70" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : mood === 'wave' ? (
          <>
            <path d="M42 98 Q34 108 32 116" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <path className="jen-wave-arm" d="M78 98 Q92 88 96 74" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : mood === 'supportive' ? (
          <>
            <path d="M42 98 Q48 110 58 108" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M78 98 Q90 92 92 82" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M88 76 l4 -6 l4 6 z" fill="#FF5400" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
          </>
        ) : mood === 'curious' ? (
          <>
            <path d="M42 98 Q34 108 34 118" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M78 98 Q86 92 76 82" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M42 98 Q34 108 32 118" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M78 98 Q86 108 88 118" fill="none" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
          </>
        )}
        {/* head */}
        <g transform={mood === 'curious' ? 'rotate(-6 60 54)' : undefined}>
          <path d="M18 56 Q16 14 60 12 Q104 14 102 56 L104 82 Q94 70 92 60 Z" fill="#000" />
          <path d="M18 56 L16 82 Q26 70 28 60 Z" fill="#000" />
          <circle cx="60" cy="56" r="36" fill="#F8EEE8" stroke="#000" strokeWidth="2.5" />
          <path d="M24 46 Q40 18 64 22 Q88 24 96 46 Q78 34 62 40 Q44 30 24 46 Z" fill="#000" />
          <circle cx="92" cy="22" r="7" fill="#FF5400" stroke="#000" strokeWidth="2" />
          {/* brows */}
          {mood === 'supportive' ? (
            <><path d="M38 47 q6 -4 12 -1" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M70 46 q6 -3 12 1" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" /></>
          ) : mood === 'curious' ? (
            <><path d="M38 45 q6 -5 12 -2" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M70 47 h12" stroke="#000" strokeWidth="2" strokeLinecap="round" /></>
          ) : null}
          {/* eyes */}
          {mood === 'celebrate' ? (
            <><path d="M38 58 q6 -8 12 0" stroke="#000" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M70 58 q6 -8 12 0" stroke="#000" strokeWidth="3" fill="none" strokeLinecap="round" /></>
          ) : (
            <>
              <ellipse cx={44 + look} cy="57" rx="5" ry="6.5" fill="#000" /><circle cx={46 + look} cy="54.5" r="1.8" fill="#fff" />
              <ellipse cx={76 + look} cy="57" rx="5" ry="6.5" fill="#000" /><circle cx={78 + look} cy="54.5" r="1.8" fill="#fff" />
            </>
          )}
          <ellipse cx="36" cy="69" rx="6" ry="3.5" fill="#F4B6B2" />
          <ellipse cx="84" cy="69" rx="6" ry="3.5" fill="#F4B6B2" />
          {/* mouth */}
          {mood === 'celebrate' || mood === 'wave' ? (
            <path d="M52 70 q8 10 16 0 z" fill="#000" stroke="#000" strokeWidth="2" strokeLinejoin="round" />
          ) : mood === 'curious' ? (
            <circle cx="62" cy="73" r="2.6" fill="none" stroke="#000" strokeWidth="2" />
          ) : (
            <path d="M54 71 q6 5 12 0" stroke="#000" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          )}
        </g>
        {/* motion marks */}
        {mood === 'celebrate' && (
          <g stroke="#FF5400" strokeWidth="2.5" strokeLinecap="round">
            <path d="M10 30 l-6 -4" /><path d="M12 18 l-3 -7" /><path d="M110 30 l6 -4" /><path d="M108 18 l3 -7" />
          </g>
        )}
        {mood === 'curious' && <path d="M104 30 q6 -10 0 -16 q-6 -4 -9 2 M100 40 v1" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />}
      </g>
    </svg>
  )
}
