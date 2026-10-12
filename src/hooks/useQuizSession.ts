import { useCallback, useEffect, useState } from 'react'
import type { QuizSession } from '../types/quiz'
import { TOTAL, getQuestion, loadSession, newSession, questions, saveSession } from '../lib/quizSession'

const stamp = (s: QuizSession): QuizSession => ({ ...s, updatedAt: new Date().toISOString() })

export default function useQuizSession() {
  const [session, setSession] = useState<QuizSession | null>(() => loadSession())

  // Persist as a side effect of state, so Strict Mode double-invoked updaters never double-write.
  useEffect(() => saveSession(session), [session])

  const start = useCallback(() => setSession(newSession()), [])
  const clear = useCallback(() => setSession(null), [])

  const answer = useCallback((questionId: string, choiceId: string) => {
    setSession((s) => {
      if (!s) return s
      const q = getQuestion(questionId)
      if (!q) return s
      const isCorrect = q.correctChoiceId === choiceId
      if (s.phase === 'assessment') {
        if (s.answers[questionId] || questions[s.currentIndex].id !== questionId) return s
        const missed = !isCorrect && !s.missedQuestionIds.includes(questionId) ? [...s.missedQuestionIds, questionId] : s.missedQuestionIds
        return stamp({ ...s, answers: { ...s.answers, [questionId]: { choiceId, isCorrect } }, missedQuestionIds: missed, feedbackOpen: true })
      }
      if (s.phase === 'review') {
        if (s.reviewAnswers[questionId] || s.missedQuestionIds[s.reviewIndex] !== questionId) return s
        return stamp({ ...s, reviewAnswers: { ...s.reviewAnswers, [questionId]: { choiceId, isCorrect } }, feedbackOpen: true })
      }
      return s
    })
  }, [])

  const advance = useCallback(() => {
    setSession((s) => {
      if (!s || !s.feedbackOpen) return s
      if (s.phase === 'assessment') {
        if (s.currentIndex < TOTAL - 1) return stamp({ ...s, currentIndex: s.currentIndex + 1, feedbackOpen: false })
        return s.missedQuestionIds.length
          ? stamp({ ...s, phase: 'review-intro', feedbackOpen: false })
          : stamp({ ...s, phase: 'results', feedbackOpen: false, completedAt: new Date().toISOString() })
      }
      if (s.phase === 'review') {
        if (s.reviewIndex < s.missedQuestionIds.length - 1) return stamp({ ...s, reviewIndex: s.reviewIndex + 1, feedbackOpen: false })
        return stamp({ ...s, phase: 'results', feedbackOpen: false, completedAt: new Date().toISOString() })
      }
      return s
    })
  }, [])

  const beginReview = useCallback(() => setSession((s) => (s && s.phase === 'review-intro' ? stamp({ ...s, phase: 'review', reviewIndex: 0, feedbackOpen: false }) : s)), [])

  return { session, start, clear, answer, advance, beginReview }
}
