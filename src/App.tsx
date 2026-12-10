import React, { useEffect, useState } from 'react';
import Landscape from './_components/Landscape';
import Quiz from './_components/Quiz';
import { questions, goals } from './_data/questions';
import { getPercent, getStage, initialProgress, loadProgress, recordAnswer, saveProgress, stages, totalPoints, type Progress } from './_lib/progress';

// 未正解の問題を優先して出題し、全問正解後も復習できる。
const pickQuestion = (p: Progress, previous = '') => {
  const unseen = questions.filter(q=>!p.mastered.includes(q.id)&&q.id!==previous);
  const pool = unseen.length ? unseen : questions.filter(q=>q.id!==previous);
  return pool[Math.floor(Math.random()*pool.length)];
};
const App = () => {
  const [progress,setProgress] = useState(initialProgress);
  const [question,setQuestion] = useState(questions[0]);
  const [selected,setSelected] = useState<number|null>(null);
  const [view,setView] = useState(0);
  const [cleared,setCleared] = useState(false);
  const [ready,setReady] = useState(false);
  const [saveOK,setSaveOK] = useState(true);
  const [showLearn,setShowLearn] = useState(false);
  useEffect(()=>{
    const saved=loadProgress();
    // LocalStorage はブラウザでのみ利用できるため、マウント後に復元する。
    setProgress(saved); setView(getStage(saved.points)); setQuestion(pickQuestion(saved)); setReady(true);
  },[]);
  const active=getStage(progress.points);
  const percent=getPercent(progress.points,view);
  const complete=progress.points>=totalPoints;
  const answer=(index:number)=>{
    if(selected!==null || !ready) return;
    const updated=recordAnswer(progress,question.id,index===question.answer);
    setSelected(index); setProgress(updated); setSaveOK(saveProgress(updated));
    const stageCleared=getStage(updated.points)>active || (progress.points<totalPoints && updated.points>=totalPoints);
    setCleared(stageCleared); setView(active);
  };
  const next=()=>{setQuestion(pickQuestion(progress,question.id));setSelected(null);setCleared(false);setView(active);};
  const reset=()=>{if(!window.confirm('ポイントと学習記録をすべてリセットしますか？'))return;setProgress(initialProgress);setSaveOK(saveProgress(initialProgress));setQuestion(pickQuestion(initialProgress));setSelected(null);setView(0);setCleared(false);};
  return <div className="app-shell">
    <header className="site-header"><a className="brand" href="#top" aria-label="Earth Renew ホーム"><span className="brand-icon"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M5 19Q13 19 17 9Q23 10 25 5Q29 23 16 25Q9 25 5 19Z" fill="currentColor"/><path d="M11 24Q17 18 23 11" stroke="#f7f4e9" fill="none" strokeWidth="1.5"/></svg></span><span>earth<span className="brand-accent">renew.</span><small>SDGs LEARNING GAME</small></span></a><div className="header-right shrink-0"><span className="save-label"><i className={saveOK?'':'save-error'}/>{saveOK?'自動保存':'保存できません'}</span><button className="text-button" onClick={()=>setShowLearn(v=>!v)}>{showLearn?'ゲームに戻る':'SDGsを学ぶ'}</button></div></header>
    <main id="top" className="main-content min-w-0">
      <section className="intro"><div><div className="eyebrow intro-kicker"><span/> SMALL STEPS, BIG CHANGE.</div><h1>知ることから、<br className="mobile-break"/>世界を変えよう。</h1><p>クイズに答えて、町・森・海を少しずつきれいにしよう。</p></div><div className="points"><small>あなたの回復ポイント</small><div><span>{progress.points.toLocaleString()}</span> <b>PT</b></div><small>{progress.correct} 回正解</small></div></section>
      {showLearn?<section className="learning"><div className="eyebrow">THE 17 GOALS</div><h2>SDGsの17の目標</h2><p>2030年までに、世界のみんなが安心して暮らせるようにする目標だよ。</p><div className="goal-grid">{goals.map(g=><article key={g.id} className="learn-card"><span className="goal-number" style={{background:g.color}}>{g.id}</span><h3>{g.name}</h3><p>{g.summary}</p><p className="action">私たちにできること：{g.action}</p></article>)}</div><a href="https://sdgs.un.org/goals" target="_blank" rel="noreferrer">国連 SDGs 公式情報 ↗</a></section>:<>
      <nav className="stage-nav" aria-label="回復エリア">{stages.map((s,i)=>{const done=getPercent(progress.points,i)===100;return <button key={s.en} className={`stage-tab ${view===i?'active':''}`} disabled={i>active} onClick={()=>setView(i)}><span className="stage-index" style={{background:view===i?s.color:undefined}}>{done?'✓':`0${i+1}`}</span><span className="stage-name">{s.name}<small>{s.en}</small></span><span className="stage-status">{done?'回復完了':i>active?'未解放':`${getPercent(progress.points,i)}%`}</span></button>;})}</nav>
      <div className="game-grid">
        <section className="scene-card" aria-label="環境回復の様子"><div className="scene-title"><div><span className="eyebrow">AREA 0{view+1} / {stages[view].en}</span><h2>{['町に緑を取り戻す','森に命を取り戻す','海に輝きを取り戻す'][view]}</h2></div><div className="percent"><strong>{percent}</strong><span>%</span></div></div><div className="art-wrap"><Landscape stage={view} percent={percent}/><span className="art-label">{percent===100?'RESTORED':percent===0?'BEFORE':'RESTORING'} <span>·</span> {stages[view].en}</span></div><div className="scene-bottom"><div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${stages[view].name}の回復率`}><div style={{width:`${percent}%`,background:stages[view].color}}/></div><div className="progress-caption"><span>{percent===100?'回復完了！':stages[view].description}</span><span>{percent===100?'200 / 200':`${percent*2} / 200`} PT</span></div>{complete?<div className="milestone">町・森・海がすべてきれいになったよ！ これからも学び続けよう。</div>:cleared&&percent===100?<div className="milestone">エリアきれいになったよ！ 次のエリアに進もう。</div>:null}</div></section>
        <Quiz question={question} selected={selected} onAnswer={answer} onNext={next} number={progress.attempts+(selected===null?1:0)} stageCleared={cleared&&!complete}/>
      </div>
      <section className="bottom-strip"><div><span className="eyebrow">YOUR JOURNEY</span><strong>{progress.mastered.length}<small> / {questions.length} 問を正解済み</small></strong></div><div><span className="eyebrow">ACCURACY</span><strong>{progress.attempts?Math.round(progress.correct/progress.attempts*100):0}<small>% 正答率</small></strong></div><div className="bottom-message"><span className="eyebrow">ONE ANSWER, ONE CHANGE.</span><p>20回正解するごとに、次の風景へ。</p></div></section></>}
    </main><footer><span>EARTH RENEW.　学ぶ、守る、つなぐ。</span><button onClick={reset}>学習記録をリセット</button></footer>
  </div>;
};
export default App;
