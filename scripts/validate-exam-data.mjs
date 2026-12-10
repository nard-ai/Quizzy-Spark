import fs from 'node:fs'

const source = JSON.parse(fs.readFileSync(new URL('../content/exam-source.json', import.meta.url), 'utf8'))
const qs = JSON.parse(fs.readFileSync(new URL('../src/data/exam.json', import.meta.url), 'utf8'))
const errors = []
const fromSource = (para) => source.includes(para)

function choiceLineOk(line) {
  if (fromSource(line)) return true
  return source.some((s) => s.replace(/^[A-Da-d]\.\s*/, '') === line)
}

const ids = new Set()
for (const q of qs) {
  if (!q.id || ids.has(q.id)) errors.push(`bad id ${q.id}`)
  ids.add(q.id)
  if (!q.prompt?.trim() || !q.section?.trim() || !q.excerpt?.trim()) errors.push(`${q.id} empty field`)
  for (const para of q.prompt.split('\n')) {
    if (!fromSource(para)) errors.push(`${q.id} prompt not in source: ${para.slice(0, 90)}`)
  }
  if (![2, 4].includes(q.choices?.length)) errors.push(`${q.id} choice count ${q.choices?.length}`)
  if (q.choices.filter((c) => c.id === q.correctChoiceId).length !== 1) errors.push(`${q.id} correct id`)
  for (const c of q.choices) {
    if (!c.text?.trim()) errors.push(`${q.id} empty choice`)
    for (const line of c.text.split('\n')) {
      if (!choiceLineOk(line)) errors.push(`${q.id} choice not in source: ${line.slice(0, 90)}`)
    }
  }
  for (const para of q.excerpt.split('\n')) {
    if (!choiceLineOk(para) && !fromSource(para)) errors.push(`${q.id} excerpt not in source`)
  }
}

const starts = source.filter((t) => /^(?:_{2,}\s*)?\d+\.\s+\S/.test(t)).length
if (qs.some((q) => q.choices.length === 2 && q.choices[0].text === 'True' && q.choices[1].text === 'False')) errors.push('true/false question remains')
if (qs.some((q) => q.choices.length !== 4)) errors.push('a question is not four-choice')
if (qs.length !== starts) errors.push(`MC ${qs.length} != question starts ${starts}`)

if (errors.length) {
  console.error(errors.slice(0, 40).join('\n'))
  console.error(`FAILED ${errors.length}`)
  process.exit(1)
}
console.log(`OK: ${qs.length} exam questions match the source wording.`)
