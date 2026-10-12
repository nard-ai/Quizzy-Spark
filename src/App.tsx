import { useState } from 'react'
import Navbar from './components/Navbar'
import ResumeDialog from './components/ResumeDialog'
import useQuizSession from './hooks/useQuizSession'
import { TOTAL, answeredCount, getQuestion, questions, scoreOf } from './lib/quizSession'
import CatalogScreen from './screens/CatalogScreen'
import QuizScreen from './screens/QuizScreen'
import ResultsScreen from './screens/ResultsScreen'
import ReviewIntroScreen from './screens/ReviewIntroScreen'

type View = 'catalog' | 'quiz'
type Dialog = null | 'resume' | 'retake'

export default function App() {
  const { session, start, clear, answer, advance, beginReview } = useQuizSession()
  const [view, setView] = useState<View>('catalog')
  const [dialog, setDialog] = useState<Dialog>(null)

  const completed = session?.phase === 'results'
  const inProgress = session && !completed
  const goHome = () => { setView('catalog'); window.scrollTo({ top: 0 }) }
  const open = () => { setView('quiz'); window.scrollTo({ top: 0 }) }
  const freshStart = () => { start(); setDialog(null); open() }
  const retake = () => { clear(); freshStart() }

  const primary = () => {
    if (!session) return freshStart()
    if (completed) return open()
    setDialog('resume')
  }

  const status = !session ? undefined : completed ? `Score ${scoreOf(session)}/${TOTAL}` : session.phase === 'assessment' ? `${answeredCount(session)}/${TOTAL} answered` : 'Review pending'
  const progress = !session ? undefined : completed ? `Completed: ${scoreOf(session)} / ${TOTAL} first pass` : session.phase === 'assessment' ? `In progress: question ${session.currentIndex + 1} of ${TOTAL}` : 'In progress: review round'

  let body
  if (view === 'catalog' || !session) {
    body = (
      <CatalogScreen
        cta={!session ? 'Start quiz' : completed ? 'View results' : 'Continue quiz'}
        secondary={completed ? 'Retake' : undefined}
        progress={progress}
        onPrimary={primary}
        onSecondary={() => setDialog('retake')}
      />
    )
  } else if (session.phase === 'assessment') {
    const q = questions[session.currentIndex]
    body = <QuizScreen question={q} position={session.currentIndex + 1} total={TOTAL} review={false} saved={session.answers[q.id]} isLast={session.currentIndex === TOTAL - 1} onAnswer={(c) => answer(q.id, c)} onContinue={advance} />
  } else if (session.phase === 'review-intro') {
    body = <ReviewIntroScreen score={scoreOf(session)} total={TOTAL} missed={session.missedQuestionIds.length} onBegin={beginReview} onLater={goHome} />
  } else if (session.phase === 'review') {
    const id = session.missedQuestionIds[session.reviewIndex]
    const q = getQuestion(id)!
    const m = session.missedQuestionIds.length
    body = <QuizScreen question={q} position={session.reviewIndex + 1} total={m} review saved={session.reviewAnswers[id]} isLast={session.reviewIndex === m - 1} onAnswer={(c) => answer(id, c)} onContinue={advance} />
  } else {
    const ra = Object.values(session.reviewAnswers)
    body = <ResultsScreen score={scoreOf(session)} total={TOTAL} reviewed={ra.length} reviewCorrect={ra.filter((a) => a.isCorrect).length} onHome={goHome} onRetake={() => setDialog('retake')} />
  }

  return (
    <div className="min-h-screen bg-orange p-2 sm:p-4">
      <div className="min-h-[calc(100vh-1rem)] overflow-hidden rounded-[1.75rem] border-[1.5px] border-ink bg-blush sm:min-h-[calc(100vh-2rem)] sm:rounded-[2.5rem]">
        <Navbar status={status} onHome={goHome} onStatus={view === 'catalog' ? primary : undefined} />
        {body}
      </div>
      <ResumeDialog
        open={dialog === 'resume' && !!inProgress}
        title="Welcome back"
        body={session && session.phase === 'assessment' ? `You've answered ${answeredCount(session)} of ${TOTAL} questions. Pick up right where you left off?` : 'You finished the assessment and have a review round waiting.'}
        primaryLabel="Resume"
        onPrimary={() => { setDialog(null); open() }}
        destructiveLabel="Start over"
        confirmText="Starting over erases your saved answers and score for this topic."
        onDestructive={retake}
        onClose={() => setDialog(null)}
      />
      <ResumeDialog
        open={dialog === 'retake'}
        title="Retake the quiz?"
        body="You'll start a fresh run of all 100 questions."
        primaryLabel="Keep my results"
        onPrimary={() => setDialog(null)}
        destructiveLabel="Retake"
        confirmText="Retaking clears your saved results for Functional Strategy."
        onDestructive={retake}
        onClose={() => setDialog(null)}
      />
    </div>
  )
}
