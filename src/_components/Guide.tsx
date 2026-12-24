import { useState } from 'react'

const hints = {
  home: [
    'まずはクイズに挑戦！',
    '答えを選んで正解すると、景色がきれいになるよ。ログインしなくても始められるよ。',
  ],
  quiz: ['答えをひとつ選ぼう', 'まちがえても大丈夫。答えたあとに、理由を読んでみよう。'],
  earned: ['どんぐりを使ってみよう', '下の「マイ森」を開くと、集めたどんぐりで花や木を植えられるよ。'],
  mistake: [
    'もう一度チャレンジ',
    'ホームの「間違えた問題を復習」から、まちがえた問題だけを解き直せるよ。',
  ],
  garden: [
    '森をつくろう',
    '先に置きたいものを選んで、森の中の「＋」を押そう。数字は使うどんぐりの数だよ。',
  ],
  move: [
    'お引っこしは無料だよ',
    '動かしたいものを押して、次に行き先を押そう。',
  ],
  guest: [
    'ログインって何？',
    '自分の記録を、別のパソコンやタブレットでも使えるようにすることだよ。今のまま遊んでもいいよ。',
  ],
  signed: ['自分のアカウントか確かめよう', '学校の端末を返す前に、この画面で「ログアウト」を押してね。'],
  merge: [
    'この記録はきみのもの？',
    'ほかの人が使った端末かもしれないよ。自分の記録か分からないときは先生やおうちの人に聞こう。',
  ],
} as const
export type Topic = keyof typeof hints

function Owl() {
  return (
    <svg aria-hidden="true" viewBox="0 0 72 74">
      <ellipse cx="36" cy="67" rx="28" ry="4" fill="#cece97" />
      <path
        d="M11 27L6 8Q22 8 26 14Q36 10 46 14Q55 7 66 8L60 26Q73 67 36 67Q1 67 11 27"
        fill="#915634"
      />
      <ellipse cx="36" cy="48" rx="19" ry="18" fill="#fbdc98" />
      <path d="M12 31Q-1 43 8 57Q21 54 21 38M60 31Q74 43 64 57Q52 54 51 38" fill="#75412e" />
      {[23, 49].map((x) => (
        <g key={x}>
          <circle cx={x} cy="30" r="14" fill="#fff6d4" />
          <circle cx={x} cy="30" r="7" fill="#243c33" />
          <circle cx={x - 2} cy="27" r="2.5" fill="white" />
        </g>
      ))}
      <path d="M30 37L36 34 42 37 36 44Z" fill="#ed902d" />
      <path d="M24 50l4 3 4-3m8 0 4 3 4-3m-16 7 4 3 4-3" stroke="#d49355" fill="none" strokeWidth="2" />
      <path d="M15 15Q27-5 48 8Q38 23 15 15" fill="#559558" />
      <path d="M20 13L39 8" stroke="#cddb8a" strokeWidth="2" />
    </svg>
  )
}

export default function Guide({ topic }: { topic: Topic }) {
  const [closed, setClosed] = useState<Partial<Record<Topic, boolean>>>({})
  const [title, body] = hints[topic]
  if (closed[topic])
    return (
      <button className="guide-open" onClick={() => setClosed({ ...closed, [topic]: false })}>
        ？ 使い方を見る
      </button>
    )
  return (
    <aside className="guide" aria-label="森のガイド">
      <Owl />
      <div aria-live="polite">
        <strong>{title}</strong>
        <p>{body}</p>
      </div>
      <button aria-label="この案内を閉じる" onClick={() => setClosed({ ...closed, [topic]: true })}>
        ×
      </button>
    </aside>
  )
}
