import Doodle from './Doodle'

type Props = { status?: string; onHome: () => void; onStatus?: () => void }

export default function Navbar({ status, onHome, onStatus }: Props) {
  return (
    <nav aria-label="Main" className="flex items-center justify-between gap-4 border-b border-ink px-5 py-4 sm:px-8">
      <button onClick={onHome} className="group flex min-h-11 items-center gap-2 rounded-full" aria-label="Quizzy Spark home">
        <span className="display text-2xl sm:text-3xl">Quizzy<span className="text-orange">Spark</span></span>
        <Doodle kind="spark" className="h-5 w-5 text-orange transition-transform group-hover:rotate-45" />
      </button>
      <div className="flex items-center gap-2 text-sm font-medium">
        <a href="#topics" onClick={onHome} className="hidden min-h-11 items-center rounded-full px-4 hover:underline sm:flex">Topics</a>
        <a href="#how" onClick={onHome} className="hidden min-h-11 items-center rounded-full px-4 hover:underline md:flex">How it works</a>
        {status && (
          <button onClick={onStatus} className="flex min-h-11 items-center gap-2 rounded-full border border-ink bg-blush px-4 text-xs font-semibold uppercase tracking-wider hover:bg-ink hover:text-cream">
            <span className="h-2 w-2 rounded-full bg-orange" aria-hidden="true" />
            {status}
          </button>
        )}
      </div>
    </nav>
  )
}
