export type QuizChoice = { id: string; text: string }
export type QuizQuestion = {
  id: string
  section: string
  prompt: string
  choices: QuizChoice[]
  correctChoiceId: string
  excerpt: string
}
export type SavedAnswer = { choiceId: string; isCorrect: boolean }
export type Phase = 'assessment' | 'review-intro' | 'review' | 'results'
export type TopicId = 'functional-strategy' | 'exam'
export type QuizSession = {
  version: 1
  topicId: TopicId
  phase: Phase
  currentIndex: number
  feedbackOpen: boolean
  answers: Record<string, SavedAnswer>
  missedQuestionIds: string[]
  reviewIndex: number
  reviewAnswers: Record<string, SavedAnswer>
  startedAt: string
  updatedAt: string
  completedAt?: string
}
export type JenMood = 'walking' | 'idle' | 'curious' | 'celebrate' | 'supportive' | 'wave'
export type JenSize = 'sm' | 'md' | 'lg'
