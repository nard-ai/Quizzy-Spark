import type { QuizChoice } from '../types/quiz'

type Props = {
  choice: QuizChoice
  letter: string
  locked: boolean
  selected: boolean
  correct: boolean
  onSelect: () => void
  onHover: (on: boolean) => void
}

export default function AnswerOption({ choice, letter, locked, selected, correct, onSelect, onHover }: Props) {
  const state = !locked ? 'idle' : correct ? 'correct' : selected ? 'wrong' : 'muted'
  const styles = {
    idle: 'bg-cream hover:border-orange hover:shadow-[4px_4px_0_#FF5400] focus-visible:shadow-[4px_4px_0_#FF5400]',
    correct: 'bg-leaf text-white border-leaf',
    wrong: 'bg-ink text-cream',
    muted: 'bg-cream/60 text-ink/50',
  }[state]
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        disabled={locked}
        aria-pressed={selected}
        className={`flex min-h-14 w-full items-center gap-4 rounded-2xl border-[1.5px] border-ink px-4 py-3 text-left transition-all disabled:cursor-default ${styles}`}
      >
        <span className={`display grid h-9 w-9 shrink-0 place-items-center rounded-full border-[1.5px] text-lg ${state === 'idle' || state === 'muted' ? 'border-ink' : 'border-current'}`}>{letter}</span>
        <span className="wrap-anywhere flex-1 whitespace-pre-wrap text-base font-medium leading-snug">{choice.text}</span>
        {state === 'correct' && (
          <span className="flex shrink-0 items-center gap-1 text-xs font-bold uppercase tracking-wider">
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path d="M3 11 l5 5 L17 4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Correct
          </span>
        )}
        {state === 'wrong' && (
          <span className="flex shrink-0 items-center gap-1 text-xs font-bold uppercase tracking-wider text-orange">
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path d="M4 4 L16 16 M16 4 L4 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
            Not quite
          </span>
        )}
      </button>
    </li>
  )
}
