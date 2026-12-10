import fs from 'node:fs'

const xmlPath = process.argv[2]
if (!xmlPath) {
  console.error('Usage: node scripts/build-exam-quiz.mjs <document.xml>')
  process.exit(1)
}

const xml = fs.readFileSync(xmlPath, 'utf8')
const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)))

const rows = []
for (const m of xml.matchAll(/<w:p[\s>][\s\S]*?<\/w:p>/g)) {
  const p = m[0]
  const texts = [...p.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((t) => decode(t[1]))
  if (!texts.length) continue
  rows.push({ bold: /<w:b\/>|<w:b[\s/>]/.test(p), text: texts.join('').trim() })
}

const isChoice = (t) => /^[A-Da-d]\.(?:\s|$)/.test(t)
const choiceOf = (t) => {
  const m = t.match(/^([A-Da-d])\.\s*(.*)$/)
  return m ? { letter: m[1].toUpperCase(), body: m[2].trim() } : null
}
const isQuestionStart = (t) => /^(?:_{2,}\s*)?\d+\.\s+\S/.test(t)
const isAllKey = (t, bold) => bold && /^(all true|all false)$/i.test(t)
const isSection = (t, bold) => bold && (/^Quizzer\b/i.test(t) || t === 'Responsibility Accounting' || t === 'Standard Costing')
const isNote = (t) => /^Note:/i.test(t)
const endsSentence = (t) => /[.?!]["')\]]*$/.test(t.trim())
const yesNo = (t) => /^(yes|no)$/i.test(t)
const choiceLooksDone = (t) => /^\$/.test(t) || /\b[UF]$/.test(t) || /%$/.test(t) || endsSentence(t) || /^[\d$][\d,.\s$]*$/.test(t)
const isNewBlock = (t) => {
  if (/^[A-Z0-9][A-Z0-9\s/&',()-]{3,}$/.test(t)) return true
  if (t.length > 80 || /[.?!]/.test(t)) return false
  return /\b(company|corporation|manufacturing)\b/i.test(t) || /^(Given information|Standards|Actual|Standard|The following|Department)$/i.test(t)
}
const isCell = (t) => t.length <= 24 && !/[.?!]/.test(t)

const render = (lines) => lines.join('\n')

const questions = []
const problems = []
let section = 'Exam'
let tf = null
let preamble = []
let scenario = null

function emitTf() {}

function scenarioFrom(lines) {
  const blob = lines.join('\n')
  const range = blob.match(/Questions\s+(\d+)\s*[\u2013-]\s*(\d+)/i)
  const nameLine = lines.find((l) => /company|corporation/i.test(l) || /Questions\s+\d+/i.test(l))
  if (!nameLine && !/Given information/i.test(blob)) return null
  const name = (nameLine || '').replace(/\s*\(Questions[\s\S]*\)\s*$/i, '').trim()
  const count = range ? Number(range[2]) - Number(range[1]) + 1 : null
  return { lines, left: count == null ? null : count - 1, name }
}

function takeQuestion(i) {
  const stem = [rows[i].text]
  i++
  while (i < rows.length) {
    const t = rows[i].text
    if (!t || t === '.') {
      i++
      continue
    }
    if (isChoice(t) || isQuestionStart(t) || isAllKey(t, rows[i].bold) || isSection(t, rows[i].bold) || isNote(t)) break
    stem.push(t)
    i++
  }
  const choices = []
  while (i < rows.length && isChoice(rows[i].text)) {
    const c = choiceOf(rows[i].text)
    let marked = rows[i].bold
    const bits = []
    i++
    const matrix = !c.body || c.body.length <= 2
    if (matrix) {
      if (c.body) bits.push(c.body)
      while (i < rows.length && isCell(rows[i].text) && !isChoice(rows[i].text)) {
        bits.push(rows[i].text)
        if (rows[i].bold) marked = true
        i++
      }
    } else {
      bits.push(c.body)
      while (i < rows.length) {
        const t = rows[i].text
        if (!t || t === '.') {
          i++
          continue
        }
        if (isChoice(t) || isQuestionStart(t) || isAllKey(t, rows[i].bold) || isSection(t, rows[i].bold) || isNote(t)) break
        if (endsSentence(bits[bits.length - 1])) break
        if (isNewBlock(t)) break
        if (choiceLooksDone(bits[bits.length - 1]) && /^[A-Z]/.test(t)) break
        bits.push(t)
        if (rows[i].bold) marked = true
        i++
      }
    }
    choices.push({ letter: c.letter, text: bits.join('\n'), marked })
  }
  return { stem, choices, next: i }
}

let i = 0
while (i < rows.length) {
  const row = rows[i]
  const t = row.text
  if (!t || t === '.' || isNote(t)) {
    i++
    continue
  }
  if (isAllKey(t, row.bold)) {
    const texts = preamble.map((r) => r.text)
    const ci = texts.findIndex((line) => isChoice(line))
    if (ci >= 0) {
      const stem = texts.slice(0, ci)
      const choices = preamble.slice(ci).filter((r) => isChoice(r.text)).map((r) => {
        const c = choiceOf(r.text)
        return { letter: c.letter, text: c.body, marked: r.bold }
      })
      const marked = choices.filter((c) => c.marked)
      const trueFalse = choices.length === 2 && choices.every((c) => c.text === 'True' || c.text === 'False')
      if (!trueFalse) questions.push({
        section,
        prompt: render(stem),
        choices: choices.map((c) => c.text),
        correct: marked.length === 1 ? choices.indexOf(marked[0]) : -1,
        lines: stem,
        letters: choices.map((c) => c.letter),
      })
      if (!trueFalse && (marked.length !== 1 || choices.length !== 4)) problems.push({ n: questions.length, prompt: stem.join(' ').slice(0, 140), marks: marked.map((c) => c.letter), choices: choices.map((c) => c.text) })
    } else if (tf !== null) emitTf(texts)
    preamble = []
    tf = /true/i.test(t)
    i++
    continue
  }
  if (isSection(t, row.bold)) {
    if (tf !== null) {
      emitTf(preamble.map((r) => r.text))
      preamble = []
      tf = null
    }
    section = t
    i++
    continue
  }
  if (isQuestionStart(t)) {
    if (tf !== null && preamble.length) {
      emitTf(preamble.map((r) => r.text))
      preamble = []
      tf = null
    }
    const own = preamble.map((r) => r.text)
    preamble = []
    if (own.length) {
      const next = scenarioFrom(own)
      if (next) scenario = next
    }
    const taken = takeQuestion(i)
    let lines = [...own, ...taken.stem]
    const stemText = render(taken.stem)
    const refers = scenario && scenario.name && stemText.toLowerCase().includes(scenario.name.toLowerCase())
    if (!own.length && scenario && (refers || (scenario.left != null && scenario.left > 0))) {
      lines = [...scenario.lines, ...taken.stem]
      if (scenario.left != null && scenario.left > 0) scenario.left--
    }
    const marked = taken.choices.filter((c) => c.marked)
    questions.push({
      section,
      prompt: render(lines),
      choices: taken.choices.map((c) => c.text),
      correct: marked.length === 1 ? taken.choices.indexOf(marked[0]) : -1,
      lines,
      letters: taken.choices.map((c) => c.letter),
    })
    if (marked.length !== 1 || ![2, 4].includes(taken.choices.length) || taken.choices.some((c) => !c.text.trim())) {
      problems.push({
        n: questions.length,
        marks: marked.map((c) => c.letter),
        choices: taken.choices.map((c) => `${c.marked ? '*' : ''}${c.letter}: ${c.text.slice(0, 70)}`),
        prompt: render(lines).slice(0, 140),
      })
    }
    i = taken.next
    continue
  }
  preamble.push(row)
  i++
}
if (tf !== null && preamble.length) emitTf(preamble.map((r) => r.text))

const bank = questions.filter((q) => !(q.choices.length === 2 && q.choices[0] === 'True' && q.choices[1] === 'False'))
const source = rows.map((r) => r.text).filter((t) => t && t !== '.')
const out = bank.map((q, n) => {
  const id = `ex-${String(n + 1).padStart(4, '0')}`
  const choices = q.choices.map((text, j) => ({ id: `${id}-${q.letters ? q.letters[j].toLowerCase() : j === 0 ? 'a' : 'b'}`, text }))
  return {
    id,
    section: q.section,
    prompt: q.prompt,
    choices,
    correctChoiceId: q.correct >= 0 ? choices[q.correct].id : '',
    excerpt: q.choices.length === 2 && q.choices[0] === 'True' ? q.prompt : q.choices[q.correct] || q.prompt,
  }
})

fs.mkdirSync('content', { recursive: true })
fs.writeFileSync('content/exam-source.json', JSON.stringify(source, null, 2) + '\n')
fs.writeFileSync('src/data/exam.json', JSON.stringify(out, null, 2) + '\n')
console.log(`questions ${out.length} problems ${problems.length} tf ${out.filter((q) => q.choices.length === 2 && q.choices[0].text === 'True').length}`)
const dist = {}
for (const q of out) dist[q.choices.length] = (dist[q.choices.length] || 0) + 1
console.log('choice counts', dist)
console.log(JSON.stringify(problems.slice(0, 30), null, 2))
if (problems.length) process.exit(2)
