import data from '../data/functional-strategy.json'
import type { QuizQuestion, QuizSession, SavedAnswer } from '../types/quiz'

export const questions = data as QuizQuestion[]
export const TOTAL = questions.length
export const STORAGE_KEY = 'quizzy-spark:functional-strategy:v1'
const byId = new Map(questions.map((q) => [q.id, q]))
export const getQuestion = (id: string) => byId.get(id)

export function newSession(): QuizSession {
  const now = new Date().toISOString()
  return { version: 1, topicId: 'functional-strategy', phase: 'assessment', currentIndex: 0, feedbackOpen: false, answers: {}, missedQuestionIds: [], reviewIndex: 0, reviewAnswers: {}, startedAt: now, updatedAt: now }
}

function cleanAnswers(raw: unknown): Record<string, SavedAnswer> {
  const out: Record<string, SavedAnswer> = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [id, a] of Object.entries(raw as Record<string, SavedAnswer>)) {
    const q = byId.get(id)
    if (!q || !a || typeof a.choiceId !== 'string' || !q.choices.some((c) => c.id === a.choiceId)) continue
    out[id] = { choiceId: a.choiceId, isCorrect: a.choiceId === q.correctChoiceId }
  }
  return out
}

export function loadSession(): QuizSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Partial<QuizSession>
    if (s.version !== 1 || s.topicId !== 'functional-strategy') return null
    if (!['assessment', 'review-intro', 'review', 'results'].includes(s.phase as string)) return null
    const answers = cleanAnswers(s.answers)
    // Rebuild missed queue in dataset order from validated answers to guard against drift.
    const missedQuestionIds = questions.filter((q) => answers[q.id] && !answers[q.id].isCorrect).map((q) => q.id)
    const reviewAnswers = cleanAnswers(s.reviewAnswers)
    const currentIndex = Math.min(Math.max(Number(s.currentIndex) || 0, 0), TOTAL - 1)
    const reviewIndex = Math.min(Math.max(Number(s.reviewIndex) || 0, 0), Math.max(missedQuestionIds.length - 1, 0))
    let phase = s.phase!
    if (phase !== 'assessment' && Object.keys(answers).length < TOTAL) phase = 'assessment'
    const current = questions[currentIndex]
    const feedbackOpen = phase === 'assessment' ? !!answers[current.id] : phase === 'review' ? !!reviewAnswers[missedQuestionIds[reviewIndex]] : false
    return { ...newSession(), ...s, phase, answers, missedQuestionIds, reviewAnswers, currentIndex, reviewIndex, feedbackOpen } as QuizSession
  } catch {
    return null
  }
}

export function saveSession(s: QuizSession | null) {
  try {
    if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* storage unavailable: progress stays in memory */
  }
}

export const scoreOf = (s: QuizSession) => Object.values(s.answers).filter((a) => a.isCorrect).length
export const answeredCount = (s: QuizSession) => Object.keys(s.answers).length
