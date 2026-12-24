import { useEffect, useRef, useState } from 'react'
import { stages } from '../_lib/progress'
import Landscape from './Landscape'

type Props = {
  stage: number
  gain: number
  coins: number
  explanation: string
  onNext: () => void
  onHome: () => void
}

export default function Result({ stage, gain, coins, explanation, onNext, onHome }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [percent, setPercent] = useState(0)
  const next = stages[stage + 1]
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const start = performance.now()
    function draw(now: number) {
      const t = motion.matches ? 1 : Math.min(1, Math.max(0, (now - start - 200) / 2100))
      setPercent(Math.round(100 * t * t * (3 - 2 * t)))
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <section className="result">
      <h1 ref={heading} tabIndex={-1}>
        {stages[stage].name}がきれいになったよ！
      </h1>
      <div className="panorama">
        <div aria-hidden="true">
          <Landscape stage={stage} percent={percent} />
        </div>
        <div className="seal" aria-label="回復率100パーセント">
          回復率<strong>100%</strong>
        </div>
        <div className="leaves" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 97) + '%',
                animationDelay: 1.25 + (i % 7) * 0.14 + 's',
                animationDuration: 1.7 + (i % 4) * 0.3 + 's',
              }}
            />
          ))}
        </div>
      </div>
      <div className="prize">
        <span>
          正解 <b>+{gain} PT</b>
        </span>
        <span>
          どんぐり <b>+{coins}</b> <small>（回復ボーナス50個を含む）</small>
        </span>
      </div>
      <p>{explanation}</p>
      {!next && <strong>町から海まで、5つの景色がすべて回復したよ。</strong>}
      <div className="result-actions">
        <button className="primary" onClick={onNext}>
          {next ? next.name + 'へ進む' : 'マイ森へ'}
          <span>→</span>
        </button>
        <button onClick={onHome}>ホームへ</button>
      </div>
    </section>
  )
}
