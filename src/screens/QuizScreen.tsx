import { useEffect, useRef, useState } from 'react'
import AnswerOption from '../components/AnswerOption'
import FeedbackPanel from '../components/FeedbackPanel'
import JenMascot from '../components/JenMascot'
import ProgressBar from '../components/ProgressBar'
import type { JenMood, QuizQuestion, SavedAnswer } from '../types/quiz'

type Props = {
  question: QuizQuestion
  topicLabel: string
  position: number
  total: number
  review: boolean
  saved?: SavedAnswer
  isLast: boolean
  onAnswer: (choiceId: string) => void
  onContinue: () => void
}

const LETTERS = 'ABCD'

export default function QuizScreen({ question, topicLabel, position, total, review, saved, isLast, onAnswer, onContinue }: Props) {
  const [hovering, setHovering] = useState(false)
  const [poked, setPoked] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)

  useEffect(() => {
    setHovering(false)
    if (first.current) { first.current = false; return }
    headingRef.current?.focus()
  }, [question.id])

  const locked = !!saved
  const mood: JenMood = poked ? 'wave' : saved ? (saved.isCorrect ? 'celebrate' : 'supportive') : hovering ? 'curious' : 'idle'
  const correct = question.choices.find((c) => c.id === question.correctChoiceId)!
  const label = review ? `Review ${position} of ${total}` : `Question ${position} of ${total}`
  const poke = () => { setPoked(true); setTimeout(() => setPoked(false), 1400) }
  const jenLine = saved ? (saved.isCorrect ? 'Yes! That one is locked in.' : 'Close one. Read the passage and keep going.') : hovering ? 'Hmm, that one?' : 'Take your time.'

  return (
    <main className="px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_260px]">
        <section aria-labelledby="q-heading" className="min-w-0 rounded-[2rem] border-[1.5px] border-ink bg-cream p-5 sm:p-9">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]">
            <span className="rounded-full bg-ink px-3 py-1 text-cream">{topicLabel}</span>
            <span className="rounded-full border border-ink px-3 py-1">{question.section}</span>
            {review && <span className="rounded-full bg-orange px-3 py-1">Review round</span>}
          </div>
          <ProgressBar value={position} max={total} label={label} review={review} />
          <h1 id="q-heading" ref={headingRef} tabIndex={-1} className="wrap-anywhere mt-8 whitespace-pre-wrap text-[clamp(1.5rem,3.2vw,2.4rem)] font-semibold leading-tight tracking-tight outline-none">
            <span className="sr-only">{label}. </span>{question.prompt}
          </h1>
          <ol className="mt-7 grid gap-3" aria-label="Answer choices">
            {question.choices.map((c, i) => (
              <AnswerOption
                key={c.id}
                choice={c}
                letter={LETTERS[i]}
                locked={locked}
                selected={saved?.choiceId === c.id}
                correct={c.id === question.correctChoiceId}
                onSelect={() => !locked && onAnswer(c.id)}
                onHover={(on) => !locked && setHovering(on)}
              />
            ))}
          </ol>
          <div aria-live="polite">
            {saved && (
              <FeedbackPanel
                isCorrect={saved.isCorrect}
                correctText={correct.text}
                excerpt={question.excerpt}
                onContinue={onContinue}
                continueLabel={isLast ? (review ? 'See results' : 'Finish assessment') : 'Continue'}
              />
            )}
          </div>
        </section>
        <aside className="order-first flex items-center gap-4 lg:order-none lg:flex-col lg:items-start lg:gap-6 lg:pt-6">
          <button onClick={poke} className="shrink-0 rounded-full" aria-label="Poke Jen, your quiz buddy" aria-describedby="jen-line">
            <JenMascot key={`${question.id}-${mood}`} mood={mood} size="md" className="w-20 lg:w-40" />
          </button>
          <div className="relative rounded-2xl border-[1.5px] border-ink bg-blush px-4 py-3 text-sm font-medium">
            <p id="jen-line">{poked ? 'Hey! Eyes on the question.' : jenLine}</p>
          </div>
          <p className="hidden text-xs leading-relaxed text-ink/70 lg:block">
            {review ? 'Review answers are for practice only. Your assessment score will not change.' : 'Your first answer is final and counts toward your score.'}
          </p>
        </aside>
      </div>
    </main>
  )
}
