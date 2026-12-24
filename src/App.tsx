import { useEffect, useState } from 'react'
import { encode } from './_lib/transfer'
import config from './firebase-config.json'
import { questions, type Question } from './_data/questions'
import {
  initialProgress,
  loadProgress,
  saveProgress,
  stages,
  start,
  totalPoints,
  getStage,
  getPercent,
  earned,
  recordAnswer,
  merge,
  type Progress,
} from './_lib/progress'
import Guide from './_components/Guide'
import Landscape from './_components/Landscape'
import Result from './_components/Result'
import Quiz from './_components/Quiz'
import Transfer from './_components/Transfer'
import { Garden, type Commit } from './_components/Notebook'
type Cloud = typeof import('./_lib/cloud')
const enabled = Object.values(config).every(Boolean)
const pages = ['ホーム', 'マイ森', '保存']
const stamp = (p: Progress) => (p.saved ? new Date(p.saved).toLocaleString('ja-JP') : '日時なし')
const info = (p: Progress) =>
  p.points +
  ' PT ／ ' +
  p.coins +
  ' どんぐり ／ 木 ' +
  p.trees +
  ' 本 ／ ' +
  p.mastered.length +
  ' 問正解済み　' +
  stamp(p)
function demoProgress(): Progress | undefined {
  const code = new URLSearchParams(location.search).get('test')?.toUpperCase()
  const presets: Record<string, number> = {
    TOWN: 140,
    RIVER: 340,
    FOREST: 590,
    MOUNTAIN: 840,
    OCEAN: 1140,
    MAX: 1150,
  }
  if (!code || !Object.hasOwn(presets, code)) return
  const points = presets[code]
  const correct = points / 10
  return {
    ...initialProgress,
    points,
    correct,
    attempts: correct + 3,
    coins: 9999,
    mastered: questions.slice(0, correct).map((q) => q.id),
    wrong: questions.slice(correct, correct + 3).map((q) => q.id),
  }
}

export default function App() {
  if (import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    const demo = demoProgress()
    if (demo) return <Game uid="" demo={demo} />
  }
  return <ConnectedApp />
}

function ConnectedApp() {
  const [cloud, setCloud] = useState<Cloud>()
  const [uid, setUid] = useState('')
  const [waiting, wait] = useState(enabled)
  useEffect(() => {
    if (!enabled) return
    let stop: (() => void) | undefined
    import('./_lib/cloud')
      .then(async (api) => {
        stop = await api.observe((id) => {
          setUid(id)
          setCloud(api)
          wait(false)
        })
      })
      .catch(() => wait(false))
    return () => stop?.()
  }, [])
  return waiting ? <main>接続中…</main> : <Game key={uid} uid={uid} cloud={cloud} />
}
function Game({ uid, cloud, demo }: { uid: string; cloud?: Cloud; demo?: Progress }) {
  const [p, set] = useState(initialProgress)
  const [backup, setBackup] = useState<Progress>()
  const [guest, setGuest] = useState<Progress>()
  const [ready, setReady] = useState(false)
  const [busy, lock] = useState(false)
  const [error, warn] = useState('')
  const [notice, notify] = useState('')
  const [remember, keep] = useState(false)
  const [page, go] = useState(0)
  const [dismissed, dismiss] = useState(false)
  const [view, look] = useState<number>()
  const [round, ask] = useState<{
    q: Question
    review: boolean
    index?: number
    cleared?: boolean
    gain?: number
    coins?: number
    stage: number
    no: number
  }>()
  const [online, connect] = useState(navigator.onLine)
  const importKey = 'earth-renew-import-' + uid
  const [imported, markImported] = useState('')
  useEffect(() => {
    const update = () => {
      connect(navigator.onLine)
    }

    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  useEffect(() => {
    if (demo) {
      set(demo)
      setReady(true)
      return
    }
    try {
      const local = loadProgress()
      if (uid) {
        setGuest(local)
        markImported(localStorage.getItem(importKey) ?? '')
      } else {
        set(local)
        setReady(true)
        try {
          if (localStorage.getItem('earth-renew-kids-v2-backup')) setBackup(loadProgress(true))
        } catch {
          warn('バックアップを読み込めません。')
        }
      }
    } catch {
      warn('端末の記録を読めません。ブラウザの保存設定を確認してください。')
    }
    if (uid && cloud) {
      const refresh = (event: StorageEvent) => {
        if (event.key === 'earth-renew-kids-v2') {
          try {
            setGuest(loadProgress())
            dismiss(false)
          } catch {
            warn('ゲスト記録を読み込めません。')
          }
        }
      }
      window.addEventListener('storage', refresh)
      const stop = cloud.listen(
        uid,
        (value, b) => {
          set(value)
          setBackup(b)
          setReady(true)
        },
        () => warn('同期できません。接続を確認して再読み込みしてください。'),
      )
      return () => {
        stop()
        window.removeEventListener('storage', refresh)
      }
    }
  }, [uid, cloud, demo])
  const commit: Commit = async (fn, protect = false) => {
    if (busy || !ready) return
    lock(true)
    warn('')
    const change = (c: Progress) => ({ ...fn(c), saved: Date.now() })
    try {
      const next = uid && cloud ? await cloud.update(uid, change, p, protect) : change(p)
      if (!uid && !demo) {
        if (JSON.stringify(loadProgress()) !== JSON.stringify(p)) {
          warn('別のタブで記録が変わりました。再読み込みしてください。')
          return
        }
        saveProgress(next, protect ? p : undefined)
      }
      if (protect) setBackup(p)
      set(next)
      return next
    } catch (err) {
      const code = (err as { code?: string })?.code
      warn(
        code === 'permission-denied'
          ? 'Google への保存が拒否されました。ゲストの記録は残っているよ。先生やおうちの人にこの画面を見せてね。'
          : err instanceof Error && err.message === 'changed'
            ? '別の端末で記録が更新されました。表示を確認してもう一度お試しください。'
            : uid
              ? 'Google に保存できませんでした。接続を確認して再度お試しください。'
              : '端末に保存できません。空き容量を確認してください。',
      )
      window.scrollTo(0, 0)
    } finally {
      lock(false)
    }
  }
  function navigate(n: number) {
    notify('')
    go(n)
    look(undefined)
    ask(undefined)
    window.scrollTo(0, 0)
  }
  const active = getStage(p.points),
    area = view ?? active
  function begin(review = false) {
    if (review && !p.wrong.length) {
      navigate(0)
      return
    }
    let pool = questions.filter((q) => (review ? p.wrong.includes(q.id) : !p.mastered.includes(q.id)))
    if (!pool.length) pool = questions
    if (!review) {
      const local = pool.filter((q) => stages[active].topics.includes(q.goal))
      if (local.length && Math.random() < 0.65) pool = local
    }
    if (pool.length > 1) pool = pool.filter((q) => q.id !== round?.q.id)
    ask({
      q: pool[Math.floor(Math.random() * pool.length)],
      review,
      stage: active,
      no: p.attempts + 1,
    })
    go(0)
    look(undefined)
    window.scrollTo(0, 0)
  }
  async function answer(index: number) {
    if (!round || round.index !== undefined) return
    const next = await commit((c) => recordAnswer(c, round.q.id, index === round.q.answer, round.review))
    if (next) {
      const target = start(round.stage + 1)
      const cleared = p.points < target && next.points >= target
      ask({ ...round, index, cleared, gain: next.points - p.points, coins: next.coins - p.coins })
      if (cleared) return
      requestAnimationFrame(() =>
        document.querySelector('.feedback')?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }
  function restore(value: Progress) {
    if (!confirm('現在の記録を次の内容に置き換えます。直前の記録を1件だけ残します。\n' + info(value)))
      return
    void commit(() => value, true).then((next) => {
      if (next) {
        dismiss(true)
        if (uid) {
          markImported('')
          try {
            localStorage.removeItem(importKey)
          } catch {}
        }
        navigate(0)
      }
    })
  }
  const merged = guest ? merge(p, guest) : p
  const changed = JSON.stringify(merged) !== JSON.stringify(p)
  async function importGuest() {
    if (!guest || !changed) return
    try {
      const latest = loadProgress()
      if (JSON.stringify(latest) !== JSON.stringify(guest)) {
        setGuest(latest)
        warn('端末の記録が変わりました。記録を確かめて、もう一度まとめてね。')
        return
      }
    } catch {
      warn('ゲスト記録を読み込めません。端末の保存設定を確認してください。')
      return
    }
    if (
      !confirm(
        (cloud?.accountEmail() || 'Google') +
          ' に自分の記録をまとめていい？\n' +
          info(merged) +
          '\nまとめる前のGoogleの記録は1つだけ残しておくよ。',
      )
    )
      return
    const saved = await commit(() => merged, true)
    if (saved) {
      const signature = encode(guest).split('.').at(-1)!
      markImported(signature)
      try {
        localStorage.setItem(importKey, signature)
      } catch {
        /* Cloud save already succeeded. */
      }
      dismiss(true)
      navigate(0)
      notify('記録をまとめたよ！' + saved.points + ' PT・正解済み ' + saved.mastered.length + ' 問')
    }
  }
  const compare =
    uid &&
    guest &&
    (guest.attempts > 0 || guest.coins > 0 || guest.trees > 0) &&
    (page === 2 ||
      (!dismissed &&
        page === 0 &&
        !round &&
        changed &&
        imported !== encode(guest).split('.').at(-1))) ? (
      <section className="compare">
        {changed ? (
          <>
            <h2>この端末の記録もいっしょにする？</h2>
            <p>
              Google　{p.points} PT　／　ゲスト　{guest.points} PT
            </p>
            <p>
              高いほうの点数を残して、 <strong>{merged.points} PT</strong>
              。解いた問題をひとつにまとめて、
              {merged.plots === guest.plots ? 'ゲスト' : 'Google'}
              の森とどんぐりを使うよ。ゲストの記録はこの端末にも残るよ。
            </p>
            <div className="actions">
              <button className="merge" onClick={importGuest}>
                自分の記録をまとめる
              </button>
              {page === 0 && <button onClick={() => dismiss(true)}>あとで</button>}
            </div>
          </>
        ) : (
          <p>ゲストから追加できる記録はありません。</p>
        )}
      </section>
    ) : null
  const scene = round?.stage ?? area
  const percent = getPercent(p.points, scene)
  const landscape = (
    <section className="vista">
      <Landscape stage={scene} percent={percent} />
      <div className="caption">
        <strong>
          {stages[scene].name}　{percent}%
        </strong>
        <progress
          aria-label="回復率"
          max={100}
          value={percent}
          style={{ accentColor: stages[scene].color }}
        />
        {earned(p.points, scene)} / {stages[scene].cost} PT
      </div>
    </section>
  )
  const guideTopic = () => {
    if (compare && changed) return 'merge'
    if (round) {
      if (round.index === undefined) return 'quiz'
      return round.gain ? 'earned' : 'mistake'
    }
    if (page === 2) return uid ? 'signed' : 'guest'
    if (page === 1) return Object.keys(p.plots).length ? 'move' : 'garden'
    return 'home'
  }
  const auth = cloud && (
    <div className="actions">
      {!uid && (
        <label>
          <input type="checkbox" checked={remember} onChange={(e) => keep(e.target.checked)} />
          次もログインしたままにする（自分専用の端末だけ）
        </label>
      )}
      <button
        onClick={() => {
          lock(true)
          ;(uid ? cloud.logout() : cloud.login(remember))
            .catch(() =>
              warn('ログインやログアウトができなかったよ。先生やおうちの人に画面を見せてね。'),
            )
            .finally(() => lock(false))
        }}
      >
        {uid ? 'ログアウト' : 'Google でログイン'}
      </button>
    </div>
  )
  return (
    <div className="shell">
      <header>
        <button className="logo" aria-label="めぶく ホームへ" disabled={busy} onClick={() => navigate(0)}>
          <img src={import.meta.env.BASE_URL + 'mebuku.svg'} alt="" width="44" height="44" />
          <span>めぶく<span className="roman">MEBUKU</span></span>
        </button>
        <div>
          <b>{p.coins} どんぐり</b>　{p.points} PT
        </div>
      </header>
      <main>
        {import.meta.env.DEV && demo ? (
          <div className="status">
            <strong>動作確認中・保存なし</strong>
            <a href={location.pathname}>通常モードに戻る</a>
          </div>
        ) : (
          <div className="status">
            <span>
              {busy
                ? '処理中…'
                : uid
                  ? !online
                    ? 'オフライン'
                    : ready
                      ? 'Google に保存'
                      : '接続中…'
                  : 'ゲスト・この端末に保存'}
            </span>
            <button disabled={busy} onClick={() => navigate(2)}>
              {uid ? 'アカウント・ログアウト' : 'ログイン・保存'}
            </button>
          </div>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <fieldset disabled={busy}>
          {!ready ? (
            <>
              <p>学習記録を確認中…</p>
              <button onClick={() => location.reload()}>再読み込み</button>
              {auth}
            </>
          ) : (
            <>
              {!round?.cleared && <Guide topic={guideTopic()} />}
              {compare}
              {round?.cleared ? (
                <Result
                  stage={round.stage}
                  gain={round.gain!}
                  coins={round.coins!}
                  explanation={round.q.explanation}
                  onNext={() => (round.stage === stages.length - 1 ? navigate(1) : begin())}
                  onHome={() => navigate(0)}
                />
              ) : round ? (
                <div className="columns play">
                  <div>
                    {landscape}
                    <p role="status">
                      {round.index !== undefined
                        ? '獲得　' + round.coins + ' どんぐり'
                        : round.review
                          ? '間違えた問題　残り ' + p.wrong.length + ' 問'
                          : '初正解で 10 PT と 5 どんぐり'}
                    </p>
                    <button onClick={() => navigate(0)}>終了してホームへ</button>
                  </div>
                  <Quiz
                    key={round.no}
                    busy={busy}
                    question={round.q}
                    selected={round.index ?? null}
                    reward={round.gain ?? (p.mastered.includes(round.q.id) ? 5 : 10)}
                    onAnswer={answer}
                    onNext={() => begin(round.review)}
                    number={round.no}
                    finished={round.review && !p.wrong.length}
                  />
                </div>
              ) : page === 0 ? (
                <>
                  <div className="tabs">
                    {stages.map((s, i) => (
                      <button
                        key={s.name}
                        aria-pressed={area === i}
                        disabled={i > active}
                        onClick={() => look(i)}
                      >
                        {s.name}
                        <small>{i > active ? start(i) + ' PT' : getPercent(p.points, i) + '%'}</small>
                      </button>
                    ))}
                  </div>
                  <div className="columns">
                    {landscape}
                    <section className="lead">
                      <h1>
                        {p.points >= totalPoints
                          ? 'すべての景色が回復！'
                          : stages[active].name +
                            'の回復まであと ' +
                            (start(active + 1) - p.points) +
                            ' PT'}
                      </h1>
                      <p>
                        {p.mastered.length} / {questions.length} 問正解済み　木 {p.trees} 本
                      </p>
                      <button className="primary" onClick={() => begin()}>
                        {p.attempts ? 'クイズを続ける' : 'クイズを始める'} <span>→</span>
                      </button>
                      {!!p.wrong.length && (
                        <button className="review" onClick={() => begin(true)}>
                          間違えた問題を復習（{p.wrong.length} 問）
                        </button>
                      )}
                    </section>
                  </div>
                </>
              ) : page === 1 ? (
                <Garden p={p} commit={commit} />
              ) : (
                <>
                  {import.meta.env.DEV && !uid && (
                    <details>
                      <summary>開発用コード</summary>
                      <form method="get">
                        <label>
                          動作確認コード{' '}
                          <input
                            name="test"
                            required
                            pattern="TOWN|RIVER|FOREST|MOUNTAIN|OCEAN|MAX"
                            placeholder="MAX"
                          />
                        </label>
                        <button>テスト開始</button>
                      </form>
                      <p>半角大文字で入力。通常のゲスト記録とGoogleには保存しません。</p>
                    </details>
                  )}
                  <h1>{uid ? '記録とログアウト' : '記録を残すには？'}</h1>
                  <section className="account-info">
                    {uid ? (
                      <>
                        <h2>ログイン中のアカウント</h2>
                        <p>{cloud?.accountEmail()}</p>
                        <p>自分のアカウントとちがうときは、記録をまとめずにログアウトしよう。</p>
                      </>
                    ) : (
                      <>
                        <h2>このまま遊ぶ（ゲスト）</h2>
                        <p>
                          記録は今使っているブラウザに残るよ。同じ端末を使う人にも見えるから気をつけてね。
                        </p>
                        <button onClick={() => navigate(0)}>ホームに戻る</button>
                        {cloud && (
                          <>
                            <h2>ほかの端末でも続ける（Google）</h2>
                            <ol>
                              <li>学校では先生に、家ではおうちの人に、使っていいアカウントを聞こう。</li>
                              <li>
                                「Google
                                でログイン」を押して、自分のアカウントを選ぼう。パスワードは人に教えないでね。
                              </li>
                              <li>記録をまとめるか聞かれたら、自分が遊んだ記録のときだけまとめよう。</li>
                            </ol>
                            <p>
                              <strong>学校やみんなで使う端末では、下のチェックを入れないでね。</strong>
                              終わったら「保存」からログアウトしよう。
                            </p>
                          </>
                        )}
                      </>
                    )}
                    {auth}
                  </section>
                  <p className="save-summary">{info(p)}</p>
                  {!uid && (
                    <Transfer
                      progress={p}
                      restore={(value) => {
                        try {
                          if (JSON.stringify(loadProgress()) !== JSON.stringify(p)) return false
                          const next = { ...value, saved: Date.now() }
                          saveProgress(next, p)
                          setBackup(p)
                          set(next)
                          return true
                        } catch {
                          return false
                        }
                      }}
                    />
                  )}
                  <details>
                    <summary>大人といっしょに使う（記録を戻す・消す）</summary>
                    <p>
                      記録をまとめたり、植え替えたり、記録を消したりする前の状態を1つだけ残しているよ。戻すと今の記録と入れ替わるよ。
                    </p>
                    {backup ? (
                      <>
                        <p>{info(backup)}</p>
                        <button onClick={() => restore(backup)}>この記録を復元（もとに戻す）</button>
                      </>
                    ) : (
                      <p>まだありません。</p>
                    )}
                    <hr />
                    <button
                      className="danger"
                      onClick={() => {
                        if (
                          confirm(
                            (uid ? '同じアカウントの全端末' : 'この端末のゲスト') +
                              'の記録をリセットしますか？',
                          )
                        )
                          void commit(() => initialProgress, true)
                      }}
                    >
                      学習記録をリセット
                    </button>
                  </details>
                </>
              )}
            </>
          )}
        </fieldset>
      </main>
      <nav>
        {(import.meta.env.DEV && demo ? pages.slice(0, 2) : pages).map((name, i) => (
          <button
            key={name}
            disabled={busy}
            aria-current={page === i ? 'page' : undefined}
            onClick={() => navigate(i)}
          >
            {name}
          </button>
        ))}
      </nav>
    </div>
  )
}
