import examData from '../data/exam.json'
import fsData from '../data/functional-strategy.json'
import type { QuizQuestion, QuizSession, SavedAnswer, TopicId } from '../types/quiz'

const banks: Record<TopicId, QuizQuestion[]> = {
  'functional-strategy': fsData as QuizQuestion[],
  exam: examData as QuizQuestion[],
}

export const questionsFor = (topicId: TopicId) => banks[topicId]
export const totalFor = (topicId: TopicId) => banks[topicId].length
const byId = new Map<string, QuizQuestion>()
for (const list of Object.values(banks)) for (const q of list) byId.set(q.id, q)
export const getQuestion = (id: string) => byId.get(id)

const storageKey = (topicId: TopicId) => `quizzy-spark:${topicId}:${topicId === 'exam' ? 'v2' : 'v1'}`

export function newSession(topicId: TopicId): QuizSession {
  const now = new Date().toISOString()
  return { version: 1, topicId, phase: 'assessment', currentIndex: 0, feedbackOpen: false, answers: {}, missedQuestionIds: [], reviewIndex: 0, reviewAnswers: {}, startedAt: now, updatedAt: now }
}

function cleanAnswers(raw: unknown, questions: QuizQuestion[]): Record<string, SavedAnswer> {
  const out: Record<string, SavedAnswer> = {}
  if (!raw || typeof raw !== 'object') return out
  const local = new Map(questions.map((q) => [q.id, q]))
  for (const [id, a] of Object.entries(raw as Record<string, SavedAnswer>)) {
    const q = local.get(id)
    if (!q || !a || typeof a.choiceId !== 'string' || !q.choices.some((c) => c.id === a.choiceId)) continue
    out[id] = { choiceId: a.choiceId, isCorrect: a.choiceId === q.correctChoiceId }
  }
  return out
}

export function loadSession(topicId: TopicId): QuizSession | null {
  const questions = banks[topicId]
  const total = questions.length
  try {
    const raw = localStorage.getItem(storageKey(topicId))
    if (!raw) return null
    const s = JSON.parse(raw) as Partial<QuizSession>
    if (s.version !== 1 || s.topicId !== topicId) return null
    if (!['assessment', 'review-intro', 'review', 'results'].includes(s.phase as string)) return null
    const answers = cleanAnswers(s.answers, questions)
    const missedQuestionIds = questions.filter((q) => answers[q.id] && !answers[q.id].isCorrect).map((q) => q.id)
    const reviewAnswers = cleanAnswers(s.reviewAnswers, questions)
    const currentIndex = Math.min(Math.max(Number(s.currentIndex) || 0, 0), total - 1)
    const reviewIndex = Math.min(Math.max(Number(s.reviewIndex) || 0, 0), Math.max(missedQuestionIds.length - 1, 0))
    let phase = s.phase!
    if (phase !== 'assessment' && Object.keys(answers).length < total) phase = 'assessment'
    const current = questions[currentIndex]
    const feedbackOpen = phase === 'assessment' ? !!answers[current.id] : phase === 'review' ? !!reviewAnswers[missedQuestionIds[reviewIndex]] : false
    return { ...newSession(topicId), ...s, phase, answers, missedQuestionIds, reviewAnswers, currentIndex, reviewIndex, feedbackOpen }
  } catch {
    return null
  }
}

export function saveSession(topicId: TopicId, s: QuizSession | null) {
  try {
    if (s) localStorage.setItem(storageKey(topicId), JSON.stringify(s))
    else localStorage.removeItem(storageKey(topicId))
  } catch {
    /* storage unavailable: progress stays in memory */
  }
}

export const scoreOf = (s: QuizSession) => Object.values(s.answers).filter((a) => a.isCorrect).length
export const answeredCount = (s: QuizSession) => Object.keys(s.answers).length
