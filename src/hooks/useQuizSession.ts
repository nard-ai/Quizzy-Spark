import { useCallback, useEffect, useState } from 'react'
import type { QuizSession, TopicId } from '../types/quiz'
import { getQuestion, loadSession, newSession, questionsFor, saveSession, totalFor } from '../lib/quizSession'

const stamp = (s: QuizSession): QuizSession => ({ ...s, updatedAt: new Date().toISOString() })
const topics: TopicId[] = ['functional-strategy', 'exam']

export default function useQuizSession() {
  const [byTopic, setByTopic] = useState<Record<TopicId, QuizSession | null>>(() => ({
    'functional-strategy': loadSession('functional-strategy'),
    exam: loadSession('exam'),
  }))

  useEffect(() => {
    for (const id of topics) saveSession(id, byTopic[id])
  }, [byTopic])

  const update = useCallback((topicId: TopicId, fn: (s: QuizSession | null) => QuizSession | null) => {
    setByTopic((all) => ({ ...all, [topicId]: fn(all[topicId]) }))
  }, [])

  const start = useCallback((topicId: TopicId) => update(topicId, () => newSession(topicId)), [update])
  const clear = useCallback((topicId: TopicId) => update(topicId, () => null), [update])

  const answer = useCallback((topicId: TopicId, questionId: string, choiceId: string) => {
    const questions = questionsFor(topicId)
    update(topicId, (s) => {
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
  }, [update])

  const advance = useCallback((topicId: TopicId) => {
    const total = totalFor(topicId)
    update(topicId, (s) => {
      if (!s || !s.feedbackOpen) return s
      if (s.phase === 'assessment') {
        if (s.currentIndex < total - 1) return stamp({ ...s, currentIndex: s.currentIndex + 1, feedbackOpen: false })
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
  }, [update])

  const beginReview = useCallback((topicId: TopicId) => update(topicId, (s) => (s && s.phase === 'review-intro' ? stamp({ ...s, phase: 'review', reviewIndex: 0, feedbackOpen: false }) : s)), [update])

  return { byTopic, start, clear, answer, advance, beginReview }
}
