import React from 'react'
import { goals, type Question } from '../_data/questions'

type Props = {
  finished: boolean
  reward: number
  busy: boolean
  question: Question
  selected: number | null
  onAnswer: (index: number) => void
  onNext: () => void
  number: number
}
const Quiz = ({ finished, reward, busy, question, selected, onAnswer, onNext, number }: Props) => {
  const [order] = React.useState(() => {
    const a = [0, 1, 2]
    for (let i = 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  })
  const answered = selected !== null
  const goal = goals.find((g) => g.id === question.goal)
  return (
    <section className="quiz-card" aria-label="SDGsクイズ">
      <div className="quiz-top">
        <span className="eyebrow">第 {number} 問</span>
        <span className="reward">+{reward} PT</span>
      </div>
      <div className="goal-tag">
        <span style={{ background: goal?.color || '#477e66' }} />
        {goal ? `目標 ${goal.id}　${goal.name}` : 'SDGs 基礎知識'}
      </div>
      <h2>{question.prompt}</h2>
      <div className="choices">
        {order.map((index, i) => (
          <button
            key={`${question.id}-${index}`}
            className={`choice ${answered && index === question.answer ? 'is-correct' : ''} ${answered && index === selected && index !== question.answer ? 'is-wrong' : ''}`}
            disabled={answered || busy}
            onClick={() => onAnswer(index)}
          >
            <span className="choice-letter">{'ABC'[i]}</span>
            <span>{question.options[index]}</span>
            <span className="choice-mark">
              {answered && index === question.answer ? '✓' : answered && index === selected ? '×' : '›'}
            </span>
          </button>
        ))}
      </div>
      {answered ? (
        <div className="feedback" aria-live="polite">
          <strong className={selected === question.answer ? 'good' : 'bad'}>
            {selected === question.answer
              ? '正解！ +' + reward + ' PT'
              : 'おしい！ 正しい答えを見てみよう'}
          </strong>
          <p>{question.explanation}</p>
          <button className="primary next" disabled={busy} onClick={onNext}>
            {finished ? '復習完了！ ホームへ' : '次の問題へ'} <span>→</span>
          </button>
        </div>
      ) : (
        <p className="quiet quiz-hint">答えを1つ選ぼう。正解すると、少しずつ景色がきれいになるよ。</p>
      )}
    </section>
  )
}
export default Quiz
