import { useState } from 'react'
import Navbar from './components/Navbar'
import ResumeDialog from './components/ResumeDialog'
import { topics } from './data/topics'
import useQuizSession from './hooks/useQuizSession'
import { answeredCount, getQuestion, questionsFor, scoreOf, totalFor } from './lib/quizSession'
import CatalogScreen, { type TopicActions } from './screens/CatalogScreen'
import QuizScreen from './screens/QuizScreen'
import ResultsScreen from './screens/ResultsScreen'
import ReviewIntroScreen from './screens/ReviewIntroScreen'
import type { TopicId } from './types/quiz'

type View = 'catalog' | 'quiz'
type Dialog = null | 'resume' | 'retake'

const playable = topics.filter((t) => t.playable)

export default function App() {
  const { byTopic, start, clear, answer, advance, beginReview } = useQuizSession()
  const [active, setActive] = useState<TopicId | null>(null)
  const [view, setView] = useState<View>('catalog')
  const [dialog, setDialog] = useState<Dialog>(null)

  const session = active ? byTopic[active] : null
  const topic = topics.find((t) => t.id === active)
  const total = active ? totalFor(active) : 0
  const completed = session?.phase === 'results'
  const inProgress = session && !completed
  const goHome = () => { setView('catalog'); window.scrollTo({ top: 0 }) }
  const open = (id: TopicId) => { setActive(id); setView('quiz'); window.scrollTo({ top: 0 }) }
  const freshStart = (id: TopicId) => { start(id); setDialog(null); open(id) }
  const retake = () => { if (!active) return; clear(active); freshStart(active) }

  const primary = (id: TopicId) => {
    const s = byTopic[id]
    if (!s) return freshStart(id)
    setActive(id)
    if (s.phase === 'results') return open(id)
    setDialog('resume')
  }

  const actions: Record<string, TopicActions> = {}
  for (const t of playable) {
    const id = t.id as TopicId
    const s = byTopic[id]
    const n = totalFor(id)
    const done = s?.phase === 'results'
    actions[id] = {
      cta: !s ? 'Start quiz' : done ? 'View results' : 'Continue quiz',
      secondary: done ? 'Retake' : undefined,
      progress: !s ? undefined : done ? `Completed: ${scoreOf(s)} / ${n} first pass` : s.phase === 'assessment' ? `In progress: question ${s.currentIndex + 1} of ${n}` : 'In progress: review round',
      details: id === 'functional-strategy' ? ['100 questions', 'Immediate feedback', 'Review round', '~45 min'] : [`${n} questions`, 'Immediate feedback', 'Review round'],
      onPrimary: () => primary(id),
      onSecondary: () => { setActive(id); setDialog('retake') },
    }
  }

  const navSession = playable.map((t) => byTopic[t.id as TopicId]).filter((s) => s).length === 1
    ? playable.map((t) => byTopic[t.id as TopicId]).find((s) => s) ?? null
    : view === 'quiz' ? session : null
  const navId = (navSession?.topicId ?? null) as TopicId | null
  const navTotal = navId ? totalFor(navId) : 0
  const status = !navSession ? undefined : navSession.phase === 'results' ? `Score ${scoreOf(navSession)}/${navTotal}` : navSession.phase === 'assessment' ? `${answeredCount(navSession)}/${navTotal} answered` : 'Review pending'

  let body
  if (view === 'catalog' || !session || !active || !topic) {
    body = <CatalogScreen actions={actions} />
  } else if (session.phase === 'assessment') {
    const questions = questionsFor(active)
    const q = questions[session.currentIndex]
    body = <QuizScreen question={q} topicLabel={topic.title} position={session.currentIndex + 1} total={total} review={false} saved={session.answers[q.id]} isLast={session.currentIndex === total - 1} onAnswer={(c) => answer(active, q.id, c)} onContinue={() => advance(active)} />
  } else if (session.phase === 'review-intro') {
    body = <ReviewIntroScreen score={scoreOf(session)} total={total} missed={session.missedQuestionIds.length} onBegin={() => beginReview(active)} onLater={goHome} />
  } else if (session.phase === 'review') {
    const id = session.missedQuestionIds[session.reviewIndex]
    const q = getQuestion(id)!
    const m = session.missedQuestionIds.length
    body = <QuizScreen question={q} topicLabel={topic.title} position={session.reviewIndex + 1} total={m} review saved={session.reviewAnswers[id]} isLast={session.reviewIndex === m - 1} onAnswer={(c) => answer(active, id, c)} onContinue={() => advance(active)} />
  } else {
    const ra = Object.values(session.reviewAnswers)
    body = <ResultsScreen topicTitle={topic.title} score={scoreOf(session)} total={total} reviewed={ra.length} reviewCorrect={ra.filter((a) => a.isCorrect).length} onHome={goHome} onRetake={() => setDialog('retake')} />
  }

  return (
    <div className="min-h-screen bg-orange p-2 sm:p-4">
      <div className="min-h-[calc(100vh-1rem)] overflow-hidden rounded-[1.75rem] border-[1.5px] border-ink bg-blush sm:min-h-[calc(100vh-2rem)] sm:rounded-[2.5rem]">
        <Navbar status={status} onHome={goHome} onStatus={view === 'catalog' && navId ? () => primary(navId) : undefined} />
        {body}
      </div>
      <ResumeDialog
        open={dialog === 'resume' && !!inProgress}
        title="Welcome back"
        body={session && session.phase === 'assessment' ? `You've answered ${answeredCount(session)} of ${total} questions. Pick up right where you left off?` : 'You finished the assessment and have a review round waiting.'}
        primaryLabel="Resume"
        onPrimary={() => { setDialog(null); if (active) open(active) }}
        destructiveLabel="Start over"
        confirmText={`Starting over erases your saved answers and score for ${topic?.title ?? 'this topic'}.`}
        onDestructive={retake}
        onClose={() => setDialog(null)}
      />
      <ResumeDialog
        open={dialog === 'retake'}
        title="Retake the quiz?"
        body={`You'll start a fresh run of all ${total || (active ? totalFor(active) : '')} questions.`}
        primaryLabel="Keep my results"
        onPrimary={() => setDialog(null)}
        destructiveLabel="Retake"
        confirmText={`Retaking clears your saved results for ${topic?.title ?? 'this topic'}.`}
        onDestructive={retake}
        onClose={() => setDialog(null)}
      />
    </div>
  )
}
