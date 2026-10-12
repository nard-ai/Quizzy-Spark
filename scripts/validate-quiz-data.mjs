import fs from 'node:fs'
const lesson = fs.readFileSync(new URL('../content/functional-strategy-lesson.txt', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const qs = JSON.parse(fs.readFileSync(new URL('../src/data/functional-strategy.json', import.meta.url), 'utf8'))
const errors = []
if (qs.length !== 100) errors.push(`Expected 100 questions, found ${qs.length}`)
const ids = new Set(), cids = new Set(), prompts = new Set()
for (const q of qs) {
  if (!q.id || ids.has(q.id)) errors.push(`Missing/duplicate id: ${q.id}`)
  ids.add(q.id)
  if (!q.prompt?.trim() || !q.excerpt?.trim() || !q.section?.trim()) errors.push(`${q.id}: empty prompt/excerpt/section`)
  if (prompts.has(q.prompt)) errors.push(`${q.id}: duplicate prompt`)
  prompts.add(q.prompt)
  if (!Array.isArray(q.choices) || q.choices.length !== 4) errors.push(`${q.id}: needs exactly 4 choices`)
  for (const c of q.choices ?? []) {
    if (!c.id || cids.has(c.id)) errors.push(`${q.id}: missing/duplicate choice id ${c.id}`)
    cids.add(c.id)
    if (!c.text?.trim()) errors.push(`${q.id}: empty choice ${c.id}`)
  }
  if ((q.choices ?? []).filter((c) => c.id === q.correctChoiceId).length !== 1) errors.push(`${q.id}: correctChoiceId does not match exactly one choice`)
  if (!lesson.includes(q.excerpt)) errors.push(`${q.id}: excerpt not found verbatim: "${q.excerpt.slice(0, 80)}"`)
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`OK: ${qs.length} questions validated against lesson source.`)
