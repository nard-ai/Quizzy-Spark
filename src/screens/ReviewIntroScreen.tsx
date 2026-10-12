import JenMascot from '../components/JenMascot'

type Props = { score: number; total: number; missed: number; onBegin: () => void; onLater: () => void }

export default function ReviewIntroScreen({ score, total, missed, onBegin, onLater }: Props) {
  return (
    <main className="grid place-items-center px-5 py-14 sm:px-8">
      <section className="fade-up w-full max-w-3xl rounded-[2rem] border-[1.5px] border-ink bg-orange p-7 sm:p-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em]">Assessment complete</p>
            <h1 className="display mt-4 text-[clamp(3.5rem,10vw,7rem)]">{score} / {total}</h1>
          </div>
          <JenMascot mood="supportive" size="lg" className="w-28 sm:w-36" />
        </div>
        <p className="mt-6 max-w-xl text-lg">
          You missed <strong>{missed}</strong> {missed === 1 ? 'question' : 'questions'}. Each one comes back once in a review round so you can lock in the idea. Review answers are practice only and will not change your score.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={onBegin} className="min-h-12 rounded-full bg-ink px-7 font-semibold text-cream hover:bg-cream hover:text-ink">Start review ({missed})</button>
          <button onClick={onLater} className="min-h-12 rounded-full px-6 font-semibold ring-[1.5px] ring-ink hover:bg-ink hover:text-cream">Back to topics</button>
        </div>
      </section>
    </main>
  )
}
