export type Topic = { id: string; title: string; blurb: string; playable: boolean; tag: string }

export const topics: Topic[] = [
  { id: 'functional-strategy', title: 'Functional Strategy', blurb: 'Fit, integration, marketing, finance, operations, HRM and policy, straight from the lesson.', playable: true, tag: 'Strategic Management' },
  { id: 'exam', title: 'EXAM', blurb: 'Word for word from the exam file.', playable: true, tag: 'Exam' },
  { id: 'marketing', title: 'Marketing Fundamentals', blurb: 'Segments, positioning and the mix.', playable: false, tag: 'Marketing' },
  { id: 'finance', title: 'Financial Planning', blurb: 'Budgets, capital and cash flow.', playable: false, tag: 'Finance' },
  { id: 'operations', title: 'Operations Management', blurb: 'Process, capacity and quality.', playable: false, tag: 'Operations' },
  { id: 'hr', title: 'Human Resource Strategy', blurb: 'People, culture and systems.', playable: false, tag: 'People' },
  { id: 'policy', title: 'Business Policy', blurb: 'Guidelines that make strategy work.', playable: false, tag: 'Policy' },
]
