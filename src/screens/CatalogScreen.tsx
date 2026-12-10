import { useState } from 'react'
import Doodle from '../components/Doodle'
import JenMascot from '../components/JenMascot'
import TopicCard from '../components/TopicCard'
import { topics } from '../data/topics'

export type TopicActions = { cta: string; secondary?: string; progress?: string; details: string[]; onPrimary: () => void; onSecondary?: () => void }
type Props = { actions: Record<string, TopicActions> }

export default function CatalogScreen({ actions }: Props) {
  const [waving, setWaving] = useState(false)
  const [feature, ...rest] = topics
  const wave = () => { setWaving(true); setTimeout(() => setWaving(false), 1600) }
  return (
    <main>
      <section className="relative overflow-hidden border-b border-ink px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <p className="text-xs font-bold uppercase tracking-[0.25em]">Quick quizzes / big ideas / issue 01</p>
        <h1 className="display mt-6 text-[clamp(4rem,15vw,13rem)]">
          Big ideas.<br />
          <span className="relative inline-block text-orange">
            Quick sparks.
            <Doodle kind="underline" className="absolute -bottom-3 left-0 h-5 w-full text-ink" />
          </span>
        </h1>
        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-lg text-lg leading-relaxed">
            Bite-sized multiple-choice quizzes with instant feedback, pulled word-for-word from your lessons. Miss one? It comes back once in a review round.
          </p>
          <a href="#topics" className="flex min-h-12 w-fit items-center rounded-full border-[1.5px] border-ink px-6 font-semibold hover:bg-ink hover:text-cream">Browse topics</a>
        </div>
        <Doodle kind="spark" className="absolute right-8 top-10 hidden h-14 w-14 text-orange sm:block" />
        <Doodle kind="arc" className="absolute right-28 top-28 hidden h-20 w-20 text-ink md:block" />
        {/* Jen's walking path along the bottom of the hero */}
        <div className="pointer-events-none absolute inset-x-5 bottom-0 h-24 sm:inset-x-8" style={{ ['--walk' as string]: 'calc(100% - 5rem)' }}>
          <div className={`absolute bottom-1 left-0 ${waving ? '' : 'jen-walker'}`} style={{ ['--walk' as string]: 'min(70vw, 900px)' }}>
            <button onClick={wave} className="pointer-events-auto rounded-full" aria-label="Say hi to Jen, the Quizzy Spark mascot">
              <JenMascot mood={waving ? 'wave' : 'walking'} size="sm" />
            </button>
          </div>
        </div>
      </section>

      <section id="how" className="grid border-b border-ink sm:grid-cols-3">
        {[
          ['01', 'Answer once', 'Your first pick is locked and scored. No take-backs.'],
          ['02', 'Learn instantly', 'Every answer shows the exact passage from the lesson.'],
          ['03', 'Review the misses', 'Missed questions return once after the last question. The score stays put.'],
        ].map(([n, t, d], i) => (
          <div key={n} className={`p-6 sm:p-8 ${i < 2 ? 'border-b border-ink sm:border-b-0 sm:border-r' : ''}`}>
            <span className="display text-5xl text-orange">{n}</span>
            <h2 className="display mt-3 text-3xl">{t}</h2>
            <p className="mt-2 text-sm">{d}</p>
          </div>
        ))}
      </section>

      <section id="topics" aria-labelledby="topics-title" className="px-5 py-14 sm:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="topics-title" className="display text-[clamp(3rem,8vw,6rem)]">The catalog</h2>
          <p className="hidden max-w-xs text-right text-sm sm:block">Two topics are live. More are on the drawing board.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <TopicCard topic={feature} index={0} feature {...actions[feature.id]} />
          {rest.map((t, i) => <TopicCard key={t.id} topic={t} index={i + 1} {...(t.playable ? actions[t.id] : {})} />)}
        </div>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-ink px-5 py-6 text-xs font-semibold uppercase tracking-[0.2em] sm:px-8">
        <span>Quizzy Spark</span>
        <span>Learn it. Spark it.</span>
      </footer>
    </main>
  )
}
