import { questions } from '../_data/questions'

export const stages = [
  { name: '町', cost: 150, topics: [11, 12, 7], color: '#ac6139' },
  { name: '川', cost: 200, topics: [6, 3], color: '#377b88' },
  { name: '森', cost: 250, topics: [15, 12], color: '#347950' },
  { name: '山', cost: 250, topics: [13, 7, 15], color: '#756398' },
  { name: '海', cost: 300, topics: [14, 12], color: '#23698b' },
]
export const start = (i: number) => stages.slice(0, i).reduce((sum, s) => sum + s.cost, 0)
export const totalPoints = start(stages.length)
export const getStage = (points: number) => stages.reduce((a, _, i) => (points >= start(i) ? i : a), 0)
export const earned = (points: number, i: number) =>
  Math.max(0, Math.min(stages[i].cost, points - start(i)))
export const getPercent = (points: number, i: number) =>
  Math.round((100 * earned(points, i)) / stages[i].cost)
export const goods = ['草花', '低木', '広葉樹', '桜', '池', '鳥の巣', '大樹']
export const costs = [10, 20, 30, 50, 80, 100, 200]
export const initialProgress = {
  version: 2,
  points: 0,
  correct: 0,
  attempts: 0,
  mastered: [] as string[],
  wrong: [] as string[],
  coins: 0,
  trees: 0,
  plots: {} as Record<string, number>,
  title: '',
  saved: 0,
  date: '',
  wins: 0,
  review: false,
  study: false,
  due: {} as Record<string, number>,
}
export type Progress = typeof initialProgress
const ids = new Set(questions.map((q) => q.id))
const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
export function normalize(raw: any): Progress {
  if (
    !raw ||
    ![raw.points, raw.correct, raw.attempts].every(nat) ||
    raw.correct > raw.attempts ||
    ![raw.mastered, raw.wrong].every(
      (a) => Array.isArray(a) && a.every((id) => ids.has(id)) && new Set(a).size === a.length,
    )
  )
    throw Error('progress')
  if (raw.version === undefined) {
    const trees = raw.trees ?? 0
    if (!nat(trees) || raw.points !== raw.correct * 10 || trees * 30 > Math.max(0, raw.points - 600))
      throw Error('legacy')
    // Preserve the fraction recovered in the old town, forest and ocean.
    const n = raw.points
    const points =
      n < 150
        ? n
        : n < 350
          ? 350 + Math.ceil((n - 150) * 1.25)
          : n < 600
            ? 850 + Math.ceil((n - 350) * 1.2)
            : n + 550
    return {
      ...initialProgress,
      points,
      attempts: raw.attempts,
      correct: raw.correct,
      mastered: raw.mastered,
      wrong: raw.wrong,
      trees,
      coins: Math.max(0, n - 600) - trees * 30,
      plots: Object.fromEntries(Array.from({ length: Math.min(trees, 30) }, (_, i) => [i, 2])),
    }
  }
  const p: Progress = raw
  if (
    p.version !== 2 ||
    ![p.coins, p.trees, p.saved, p.wins].every(nat) ||
    typeof p.date !== 'string' ||
    typeof p.title !== 'string' ||
    typeof p.review !== 'boolean' ||
    typeof p.study !== 'boolean' ||
    !p.plots ||
    !p.due ||
    Object.entries(p.plots).some(
      ([k, v]) => !/^([0-9]|[12][0-9])$/.test(k) || !nat(v) || v >= goods.length,
    ) ||
    Object.entries(p.due).some(([k, v]) => !ids.has(k) || !nat(v))
  )
    throw Error('record')
  return p
}
const key = 'earth-renew-kids-v2'
export const loadProgress = (backup = false) =>
  normalize(
    JSON.parse(localStorage.getItem(key + (backup ? '-backup' : '')) || JSON.stringify(initialProgress)),
  )
export function saveProgress(p: Progress, backup?: Progress) {
  if (backup) localStorage.setItem(key + '-backup', JSON.stringify(backup))
  localStorage.setItem(key, JSON.stringify(p))
}
export function recordAnswer(p: Progress, id: string, ok: boolean, review = false) {
  const repeat = p.mastered.includes(id)
  const points = p.points + (ok ? (repeat ? 5 : 10) : 0)
  const bonus = stages.some((_, i) => p.points < start(i + 1) && points >= start(i + 1)) ? 50 : 0
  const due = { ...p.due }
  if (!ok || p.wrong.includes(id)) due[id] = Date.now() + 3 * 86400000
  else if (review) delete due[id]
  return {
    ...p,
    points,
    due,
    coins: p.coins + bonus + (ok ? (repeat ? 3 : 5) : 0),
    correct: p.correct + Number(ok),
    attempts: p.attempts + 1,
    mastered: ok && !repeat ? [...p.mastered, id] : p.mastered,
    wrong: ok ? p.wrong.filter((x) => x !== id) : [...new Set([...p.wrong, id])],
  }
}
// Keep a forest and its wallet together so a repeat import cannot refund purchases.
export function merge(account: Progress, guest: Progress): Progress {
  const hasGarden = (p: Progress) => p.trees > 0 || Object.keys(p.plots).length > 0
  const useGuest = !hasGarden(account) && (hasGarden(guest) || guest.coins > account.coins)
  const garden = useGuest ? guest : account
  const mastered = [...new Set([...account.mastered, ...guest.mastered])]
  const wrong = [...new Set([...account.wrong, ...guest.wrong])]
  const correct = Math.max(account.correct, guest.correct, mastered.length)
  const misses = Math.max(
    account.attempts - account.correct,
    guest.attempts - guest.correct,
    wrong.length,
  )
  return {
    ...account,
    points: Math.max(account.points, guest.points),
    correct,
    attempts: correct + misses,
    mastered,
    wrong,
    due: { ...guest.due, ...account.due },
    coins: garden.coins,
    plots: garden.plots,
    trees: garden.trees,
  }
}
export function buy(p: Progress, slot: number, item: number) {
  if (!nat(slot) || slot >= 30 || !nat(item) || item >= goods.length || p.coins < costs[item])
    throw Error('balance')
  return {
    ...p,
    coins: p.coins - costs[item],
    trees: p.trees + Number([2, 3, 6].includes(item)),
    plots: { ...p.plots, [slot]: item },
  }
}
