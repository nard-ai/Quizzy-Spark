import JenMascot from '../components/JenMascot'
import Doodle from '../components/Doodle'

type Props = { topicTitle: string; score: number; total: number; reviewed: number; reviewCorrect: number; onHome: () => void; onRetake: () => void }

function message(pct: number) {
  if (pct === 100) return 'A perfect run. Every single spark landed.'
  if (pct >= 85) return 'Excellent work. You clearly know this lesson.'
  if (pct >= 65) return 'Solid grasp. A quick reread of the tricky sections will seal it.'
  if (pct >= 40) return 'Good foundation. The review passages are your best friend here.'
  return 'Every expert started somewhere. Retake it when you are ready.'
}

export default function ResultsScreen({ topicTitle, score, total, reviewed, reviewCorrect, onHome, onRetake }: Props) {
  const pct = Math.round((score / total) * 100)
  const r = 70, c = 2 * Math.PI * r
  return (
    <main className="px-5 py-12 sm:px-8">
      <section aria-labelledby="res-title" className="fade-up mx-auto grid max-w-5xl gap-8 rounded-[2rem] border-[1.5px] border-ink bg-cream p-7 sm:p-12 md:grid-cols-[auto_1fr] md:items-center">
        <div className="relative mx-auto h-56 w-56">
          <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" role="img" aria-label={`Score ${score} out of ${total}, ${pct} percent`}>
            <circle cx="90" cy="90" r={r} fill="none" stroke="#F9E2E1" strokeWidth="16" />
            <circle cx="90" cy="90" r={r} fill="none" stroke="#FF5400" strokeWidth="16" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
            <circle cx="90" cy="90" r={r + 12} fill="none" stroke="#000" strokeWidth="1" />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="display text-6xl">{pct}%</p>
              <p className="text-xs font-bold uppercase tracking-[0.2em]">First pass</p>
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em]">{topicTitle} / results</p>
          <h1 id="res-title" className="display relative mt-3 inline-block text-[clamp(3.5rem,9vw,6.5rem)]">
            {score} / {total}
            <Doodle kind="squiggle" className="absolute -bottom-2 left-0 h-4 w-full text-orange" />
          </h1>
          <p className="mt-5 text-lg">{message(pct)}</p>
          <dl className="mt-6 grid max-w-sm grid-cols-2 gap-3">
            <div className="rounded-2xl border-[1.5px] border-ink bg-blush p-4"><dt className="text-xs font-bold uppercase tracking-wider">Reviewed</dt><dd className="display text-4xl">{reviewed}</dd></div>
            <div className="rounded-2xl border-[1.5px] border-ink bg-blush p-4"><dt className="text-xs font-bold uppercase tracking-wider">Right in review</dt><dd className="display text-4xl">{reviewCorrect}</dd></div>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={onHome} className="min-h-12 rounded-full bg-ink px-7 font-semibold text-cream hover:bg-orange hover:text-ink">Back to topics</button>
            <button onClick={onRetake} className="min-h-12 rounded-full px-6 font-semibold ring-[1.5px] ring-ink hover:bg-ink hover:text-cream">Retake quiz</button>
            <JenMascot mood={pct >= 65 ? 'celebrate' : 'supportive'} size="sm" className="ml-auto" />
          </div>
        </div>
      </section>
    </main>
  )
}
