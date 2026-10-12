type Props = { isCorrect: boolean; correctText: string; excerpt: string; onContinue: () => void; continueLabel: string }

export default function FeedbackPanel({ isCorrect, correctText, excerpt, onContinue, continueLabel }: Props) {
  return (
    <div className={`fade-up mt-6 rounded-3xl border-[1.5px] border-ink p-5 sm:p-6 ${isCorrect ? 'bg-blush' : 'bg-orange'}`}>
      <p className="display text-3xl sm:text-4xl">{isCorrect ? 'Spot on.' : 'Not quite — keep going.'}</p>
      {!isCorrect && (
        <p className="mt-2 font-medium">
          The answer is <strong className="wrap-anywhere">{correctText}</strong>.
        </p>
      )}
      <figure className="mt-4 border-l-2 border-ink pl-4">
        <figcaption className="text-[11px] font-bold uppercase tracking-[0.2em]">From the lesson</figcaption>
        <blockquote className="wrap-anywhere mt-1 whitespace-pre-wrap text-lg italic leading-snug">{excerpt}</blockquote>
      </figure>
      <button onClick={onContinue} className="mt-5 flex min-h-12 items-center gap-3 rounded-full bg-ink px-6 font-semibold text-cream hover:bg-cream hover:text-ink hover:ring-[1.5px] hover:ring-ink">
        {continueLabel}
        <svg viewBox="0 0 24 12" className="h-3 w-6" aria-hidden="true"><path d="M1 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  )
}
