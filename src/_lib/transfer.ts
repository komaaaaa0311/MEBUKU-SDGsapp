import { questions } from '../_data/questions'
import { normalize, type Progress } from './progress'

// Keep the existing kid-N identifiers stable when adding questions.
function check(s: string) {
  let hash = 2166136261
  for (const c of s) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(36)
}
export function encode(p: Progress) {
  const body = 'ER2.' + btoa(encodeURIComponent(JSON.stringify(p)))
  return body + '.' + check(body)
}
export function decode(input: string): Progress {
  const s = input.replace(/\s/g, '')
  const parts = s.split('.')
  const sum = parts.pop()
  if (parts[0] === 'ER2' && parts.length === 2 && s.length <= 32000 && sum === check(parts.join('.')))
    return normalize(JSON.parse(decodeURIComponent(atob(parts[1]))))
  const [, a, c, data, count] = parts
  const trees = Number(count ?? 0)
  const attempts = Number(a),
    correct = Number(c)
  if (
    !/^ER1\.\d+\.\d+\.[\w-]*(?:\.\d+)?\.[a-z0-9]+$/.test(s) ||
    !Number.isSafeInteger(trees) ||
    trees * 30 > Math.max(0, correct * 10 - 600) ||
    check(parts.join('.')) !== sum ||
    data.length > Math.ceil(questions.length / 3) ||
    !Number.isSafeInteger(attempts) ||
    !Number.isSafeInteger(correct * 10) ||
    correct > attempts
  )
    throw Error()
  const p = {
    trees,
    attempts,
    correct,
    points: correct * 10,
    mastered: [] as string[],
    wrong: [] as string[],
  }
  ;[...data].forEach((ch, i) => {
    const n = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-'.indexOf(ch)
    for (let j = 0; j < 3; j++) {
      const d = (n >> (4 - 2 * j)) & 3
      if (d & 1) p.mastered.push(questions[i * 3 + j].id)
      if (d & 2) p.wrong.push(questions[i * 3 + j].id)
    }
  })
  if (p.mastered.length > correct || p.wrong.length > attempts - correct) throw Error()
  return normalize(p)
}
