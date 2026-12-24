import Glade, { Sprout } from './Glade'
import { useState } from 'react'
import { buy, goods, costs, type Progress } from '../_lib/progress'

export type Commit = (fn: (p: Progress) => Progress, backup?: boolean) => Promise<Progress | undefined>
export function Garden({ p, commit }: { p: Progress; commit: Commit }) {
  const [message, announce] = useState('')
  const [item, select] = useState(0)
  const [move, setMove] = useState<number>()
  const [section, setSection] = useState(0)
  const pages = [0, 1, 2, 3, 4].filter(
    (n) => n === 0 || Object.keys(p.plots).some((k) => Math.floor(Number(k) / 6) === n),
  )
  const currentPage = pages.includes(section) ? section : 0
  const full = Array.from({ length: 6 }, (_, i) => p.plots[currentPage * 6 + i]).every(
    (v) => v !== undefined,
  )
  function place(slot: number) {
    announce('')
    const existing = p.plots[slot]
    if (move !== undefined) {
      if (move !== slot)
        void commit((current) => {
          const plots: Progress['plots'] = { ...current.plots, [slot]: current.plots[move] }
          if (existing === undefined) delete plots[move]
          else plots[move] = existing
          return { ...current, plots }
        })
      setMove(undefined)
    } else if (existing !== undefined) setMove(slot)
    else if (p.coins >= costs[item])
      void commit((current) => buy(current, slot, item)).then((saved) => {
        if (saved) announce(goods[item] + 'を置いたよ！ 残りは ' + saved.coins + ' どんぐり。')
      })
    else
      announce(
        'どんぐりがあと' + (costs[item] - p.coins) + '個必要だよ。ホームでクイズに答えて集めよう。',
      )
  }
  return (
    <>
      <h1>
        マイ森 <small>累計 {p.trees} 本</small>
      </h1>
      <div className="columns garden">
        <section>
          <div className="grove">
            <Glade />
            <div className="field" aria-label="植える場所">
              {Array.from({ length: 6 }, (_, i) => currentPage * 6 + i).map((i) => (
                <button
                  key={i}
                  style={{
                    left: [26, 48, 70, 25, 49, 73][i % 6] + '%',
                    top: [55, 52, 56, 79, 78, 80][i % 6] + '%',
                  }}
                  aria-pressed={move === i}
                  aria-label={i + 1 + '番 ' + (goods[p.plots[i]] ?? '空き地')}
                  onClick={() => place(i)}
                >
                  {p.plots[i] !== undefined ? (
                    <Sprout key={p.plots[i]} item={p.plots[i]} />
                  ) : (
                    <span aria-hidden="true">
                      <b>＋</b>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          {pages.length > 1 && (
            <div className="actions">
              {pages.map((n) => (
                <button key={n} aria-pressed={n === currentPage} onClick={() => setSection(n)}>
                  区画 {n + 1}
                </button>
              ))}
            </div>
          )}
        </section>
        <section>
          <h2>
            何を置く？ <small>どんぐり {p.coins} 個</small>
          </h2>
          <p aria-live="polite">
            {move !== undefined
              ? '移動先を選ぼう。同じ場所でキャンセル。'
              : message ||
                goods[item] +
                  'を選択中。' +
                  (p.coins >= costs[item]
                    ? full
                      ? '植え替える場所を選ぼう。'
                      : '＋の場所に置こう。'
                    : 'あと ' + (costs[item] - p.coins) + ' どんぐり必要だよ。')}
          </p>
          <div className="shop">
            {[0, 2, 3, 4].map((i) => (
              <button
                key={i}
                aria-pressed={item === i && move === undefined}
                onClick={() => {
                  announce('')
                  select(i)
                  setMove(undefined)
                }}
              >
                <Sprout item={i} icon />
                {goods[i]} <b>{costs[i]}</b>
              </button>
            ))}
          </div>

          {move !== undefined && (
            <button
              disabled={p.coins < costs[item]}
              onClick={() => {
                if (
                  confirm(
                    goods[p.plots[move]] +
                      'を取り除いて' +
                      goods[item] +
                      'に替える？ 前に使ったどんぐりは戻らないよ。',
                  )
                ) {
                  void commit((c) => buy(c, move, item), true)
                  setMove(undefined)
                }
              }}
            >
              {goods[item]}に植え替え　{costs[item]} どんぐり
            </button>
          )}
        </section>
      </div>
    </>
  )
}
