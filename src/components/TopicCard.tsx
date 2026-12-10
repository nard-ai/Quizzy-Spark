import type { Topic } from '../data/topics'
import Doodle from './Doodle'

type Props = {
  topic: Topic
  index: number
  feature?: boolean
  cta?: string
  secondary?: string
  progress?: string
  details?: string[]
  onPrimary?: () => void
  onSecondary?: () => void
}

export default function TopicCard({ topic, index, feature, cta, secondary, progress, details, onPrimary, onSecondary }: Props) {
  const num = String(index + 1).padStart(2, '0')
  const [first, ...restTitle] = topic.title.split(' ')
  if (feature) {
    return (
      <article className="relative overflow-hidden rounded-[2rem] border-[1.5px] border-ink bg-orange p-6 sm:p-9 md:col-span-2 md:row-span-2">
        <Doodle kind="circle" className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 text-ink/80" />
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em]">
          <span>{num} / {topic.tag}</span>
          <span className="rounded-full bg-ink px-3 py-1 text-cream">Playable now</span>
        </div>
        <h3 className="display mt-10 text-[clamp(3.5rem,9vw,7.5rem)]">{first}{restTitle.length > 0 && <><br />{restTitle.join(' ')}</>}</h3>
        <p className="mt-4 max-w-md text-lg">{topic.blurb}</p>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm font-semibold" aria-label="Quiz details">
          {(details ?? ['100 questions', 'Immediate feedback', 'Review round', '~45 min']).map((t) => (
            <li key={t} className="rounded-full border-[1.5px] border-ink px-3 py-1">{t}</li>
          ))}
        </ul>
        {progress && <p className="mt-5 text-sm font-semibold uppercase tracking-wider">{progress}</p>}
        <div className="mt-7 flex flex-wrap gap-3">
          <button onClick={onPrimary} className="flex min-h-12 items-center gap-3 rounded-full bg-ink px-7 text-base font-semibold text-cream hover:bg-cream hover:text-ink">
            {cta}
            <svg viewBox="0 0 24 12" className="h-3 w-6" aria-hidden="true"><path d="M1 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {secondary && (
            <button onClick={onSecondary} className="min-h-12 rounded-full px-6 font-semibold ring-[1.5px] ring-ink hover:bg-ink hover:text-cream">{secondary}</button>
          )}
        </div>
      </article>
    )
  }
  if (topic.playable) {
    return (
      <article className={`flex flex-col justify-between rounded-[2rem] border-[1.5px] border-ink p-6 ${index % 2 ? 'bg-cream' : 'bg-blush'}`}>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em]">
          <span>{num} / {topic.tag}</span>
          <span className="rounded-full bg-ink px-3 py-1 text-cream">Playable now</span>
        </div>
        <div className="mt-10">
          <h3 className="display text-4xl">{topic.title}</h3>
          <p className="mt-2 text-sm">{topic.blurb}</p>
          {details && (
            <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold" aria-label="Quiz details">
              {details.map((t) => <li key={t} className="rounded-full border-[1.5px] border-ink px-3 py-1">{t}</li>)}
            </ul>
          )}
          {progress && <p className="mt-4 text-sm font-semibold uppercase tracking-wider">{progress}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={onPrimary} className="flex min-h-12 items-center gap-3 rounded-full bg-ink px-6 font-semibold text-cream hover:bg-cream hover:text-ink">{cta}</button>
            {secondary && <button onClick={onSecondary} className="min-h-12 rounded-full px-5 font-semibold ring-[1.5px] ring-ink hover:bg-ink hover:text-cream">{secondary}</button>}
          </div>
        </div>
      </article>
    )
  }
  return (
    <article aria-disabled="true" className={`flex flex-col justify-between rounded-[2rem] border-[1.5px] border-ink p-6 ${index % 2 ? 'bg-cream' : 'bg-blush'}`}>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em]">
        <span>{num} / {topic.tag}</span>
        <span className="rounded-full border border-ink px-3 py-1">Coming soon</span>
      </div>
      <div className="mt-10">
        <h3 className="display text-4xl text-ink/80">{topic.title}<span className="sr-only"> (coming soon, not yet available)</span></h3>
        <p className="mt-2 text-sm text-ink/70">{topic.blurb}</p>
      </div>
    </article>
  )
}
