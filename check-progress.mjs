// Node.js 22.15+ with built-in TypeScript support
import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
registerHooks({
  resolve(spec, context, next) {
    return next(spec.startsWith('.') && !spec.endsWith('.ts') ? spec + '.ts' : spec, context)
  },
})
const {
  initialProgress: empty,
  normalize,
  recordAnswer,
  merge,
  buy,
  getStage,
  totalPoints,
} = await import('./src/_lib/progress.ts')
const { encode, decode } = await import('./src/_lib/transfer.ts')
const { questions } = await import('./src/_data/questions.ts')
assert.equal(totalPoints, 1150)
for (const [i, x] of [0, 150, 350, 600, 850].entries()) assert.equal(getStage(x), i)
const old = normalize({ points: 700, correct: 70, attempts: 70, trees: 2, mastered: [], wrong: [] })
const legacy = decode('ER1.70.70.Q.2.7dk1ae')
assert.equal(legacy.trees, 2)
assert.deepEqual(legacy.mastered, ['kid-1'])
assert.equal(legacy.coins, 40)
assert.equal(old.points, 1250)
assert.equal(old.coins, 40)
assert.equal(old.plots[1], 2)
let p = recordAnswer(empty, 'kid-1', false)
assert.equal(p.wrong.length, 1)
p = recordAnswer(p, 'kid-1', true, true)
assert.equal(p.wrong.length, 0)
assert(p.due['kid-1'] > Date.now())
p = recordAnswer(p, 'kid-1', true, true)
p = recordAnswer(p, 'kid-2', true)
assert.equal(p.points, 25)
assert.equal(p.coins, 13)
assert.equal(buy(p, 0, 0).coins, 3)
const account = buy(old, 1, 0)
const higher = { ...p, points: 1500 }
const result = merge(account, higher)
assert.equal(result.points, 1500)
assert.equal(result.coins, account.coins)
assert.deepEqual(result.plots, account.plots)
assert.deepEqual(merge(result, higher), result)
assert.deepEqual(merge(empty, old).plots, old.plots)
assert.equal(merge(old, empty).points, old.points)
assert.throws(() => buy(p, 0, 4))
const combined = merge(p, recordAnswer(empty, 'kid-3', true))
assert.equal(combined.mastered.length, 3)
assert.equal(combined.coins, p.coins)
assert.deepEqual(merge(combined, p), combined)
for (const q of questions) {
  p = recordAnswer(p, q.id, true)
  p = recordAnswer(p, q.id, false)
}
assert(p.points >= totalPoints)
assert.deepEqual(decode(encode(p)), p)
assert.throws(() => decode(encode(p) + 'x'))
console.log('Progress tests passed. Full history size', encode(p).length)
