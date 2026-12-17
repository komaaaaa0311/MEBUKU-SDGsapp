import config from './firebase-config.json';
import {balance,plant} from './_lib/progress';
type Cloud=typeof import('./_lib/cloud');
const enabled=Object.values(config).every(Boolean);
import Transfer from './_components/Transfer';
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
function App(){
  const [cloud,setCloud]=useState<Cloud>();
  const [uid,setUid]=useState('');
  const [note,setNote]=useState(enabled?'接続中…':'');
  useEffect(()=>{
    if(!enabled)return;
    let stop:(()=>void)|undefined,alive=true;
    import('./_lib/cloud').then(async api=>{
      stop=await api.observe(id=>{if(alive){setUid(id);setCloud(api);setNote('');}});
      if(!alive)stop();
    }).catch(()=>setNote('同期の準備ができません。ゲストで遊べます。'));
    return ()=>{alive=false;stop?.()};
  },[]);
  if(note==='接続中…')return <main className="main-content">学習記録を確認中…</main>;
  return <Game key={uid} uid={uid} cloud={cloud} note={note}/>;
}
function Game({uid,cloud,note}:{uid:string,cloud?:Cloud,note:string}) {
  const [playing,play]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [offline,setOffline]=useState(!navigator.onLine);
  useEffect(()=>{
    const update=()=>setOffline(!navigator.onLine);
    window.addEventListener('online',update);
    window.addEventListener('offline',update);
    return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};
  },[]);
  const home=()=>{if(busy)return;play(false);setShowLearn(false);window.scrollTo(0,0);};

  const [progress,setProgress] = useState(initialProgress);
  const [question,setQuestion] = useState(questions[0]);
  const [selected,setSelected] = useState<number|null>(null);
  const [view,setView] = useState(0);
  const [cleared,setCleared] = useState(false);
  const [ready,setReady] = useState(false);
  const [saveOK,setSaveOK] = useState(true);
  const [showLearn,setShowLearn] = useState(false);
  const apply=(p:Progress)=>{
    setProgress(p);setView(getStage(p.points));setQuestion(pickQuestion(p));
    setSelected(null);setCleared(false);setReady(true);
  };
  useEffect(()=>{
    if(!uid||!cloud){apply(loadProgress());return;}
    let first=true,alive=true,creating=false;
    const fail=()=>{if(alive)setError('同期できません。接続や設定を確認して、ページを再読み込みしてね。');};
    const stop=cloud.listen(uid,p=>{
      if(!alive)return;
      if(!p){
        if(creating)return;
        creating=true;
        const guest=loadProgress();
        const seed=guest.attempts&&confirm('この Google アカウントにはまだ記録がありません。この端末のゲスト記録（'+guest.points+' PT）をコピーしますか？ 自分の記録だけを選んでね。')?guest:initialProgress;
        cloud.update(uid,()=>seed,true).catch(fail);
      }else if(first){first=false;apply(p);}
      else {setProgress(p);setView(getStage(p.points));}
    },fail);
    return ()=>{alive=false;stop();};
  },[uid,cloud]);
  async function commit(fn:(p:Progress)=>Progress){
    if(busy||!ready)return;
    setBusy(true);setError('');
    try{
      const p=uid&&cloud?await cloud.update(uid,fn):fn(progress);
      if(!uid)setSaveOK(saveProgress(p));
      setProgress(p);return p;
    }catch{setError('保存できませんでした。通信と残高を確認して、もう一度試してね。');}
    finally{setBusy(false);}
  }
  const active=getStage(progress.points);
  const percent=getPercent(progress.points,view);
  const complete=progress.points>=totalPoints;
  const answer=async(index:number)=>{
    if(selected!==null || !ready) return;
    const updated=await commit(p=>recordAnswer(p,question.id,index===question.answer));if(!updated)return;
    setSelected(index);
    const stageCleared=getStage(updated.points)>active || (progress.points<totalPoints && updated.points>=totalPoints);
    setCleared(stageCleared); setView(active);
  };
  const next=()=>{setQuestion(pickQuestion(progress,question.id));setSelected(null);setCleared(false);setView(active);};
  const reset=async()=>{
    if(!confirm((uid?'同じアカウントの全端末':'この端末のゲスト')+'の学習記録とマイ森を消しますか？'))return;
    const p=await commit(()=>initialProgress);
    if(p){apply(p);home();}
  };
  const trees=progress.trees??0;
  const garden=<section className="garden">
    <div><div className="eyebrow">MY FOREST</div><h2>マイ森　{trees} 本</h2>
    <p>{complete?'600 PT をこえた分で、アプリの中に木を植えよう。':'町・森・海を回復すると、600 PT をこえた分で木を植えられるよ。'}</p>
    <b>使えるポイント　{balance(progress)} PT</b></div>
    <div><div className="grove" aria-hidden="true">{trees===0?'🌱':Array.from({length:1+(trees-1)%10},(_,i)=>['🌳','🌲','🌸'][i%3]).join('')}</div>
    <button className="primary" disabled={busy||balance(progress)<30} onClick={()=>commit(plant)}>木を植える　30 PT</button></div>
  </section>;
  return <div className="app-shell">
    <header className="site-header"><a className="brand" href="#top" onClick={home} aria-label="Earth Renew ホーム"><span className="brand-icon"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M5 19Q13 19 17 9Q23 10 25 5Q29 23 16 25Q9 25 5 19Z" fill="currentColor"/><path d="M11 24Q17 18 23 11" stroke="#f7f4e9" fill="none" strokeWidth="1.5"/></svg></span><span>earth<span className="brand-accent">renew</span><small>SDGs LEARNING APP</small></span></a><div className="header-right shrink-0"><span className="save-label"><i className={saveOK?'':'save-error'}/>{busy?'保存中…':uid?(offline||error?'同期を確認':ready?'自動同期':'接続中…'):saveOK?'端末に保存':'保存できません'}</span><button className="text-button" onClick={()=>setShowLearn(v=>!v)}>{showLearn?(playing?'クイズに戻る':'ホームへ'):'SDGsを学ぶ'}</button></div></header>
    <main id="top" className="main-content min-w-0">
      <div className="account">
      {playing&&<button onClick={home} disabled={busy} className="text-button">ホームへ</button>}
      <span>{uid?'Google 連携中 ・ 共有端末では最後にログアウトしてね':note||'ゲスト ・ この端末だけに保存'}</span>
      {cloud&&!playing&&<button className="text-button" disabled={busy} onClick={()=>{setError('');(uid?cloud.logout():cloud.login()).catch(()=>setError('ログイン状態を変更できません。ポップアップの許可と設定を確認してね。'));}}>{uid?'ログアウト':'Google でログインして同期'}</button>}
    </div>
    {uid&&offline&&<p role="alert">オフラインです。同期して遊ぶには、インターネットにつないでね。</p>}
    {error&&<p role="alert">{error}</p>}
    {!ready?<p>記録を読み込んでいます… <button className="text-button" onClick={()=>location.reload()}>再読み込み</button></p>:<>
    {(playing||showLearn)&&<section className="intro"><div><div className="eyebrow intro-kicker"><span/> SMALL STEPS, BIG CHANGE.</div><h1>知ることから、<br className="mobile-break"/>世界を変えよう。</h1><p>クイズに答えて、町・森・海を少しずつきれいにしよう。</p></div><div className="points"><small>あなたの回復ポイント</small><div><span>{progress.points.toLocaleString()}</span> <b>PT</b></div><small>{progress.correct} 回正解</small></div></section>}
      {showLearn?<section className="learning"><div className="eyebrow">THE 17 GOALS</div><h2>SDGsの17の目標</h2><p>2030年までに、世界のみんなが安心して暮らせるようにする目標だよ。</p><div className="goal-grid">{goals.map(g=><article key={g.id} className="learn-card"><span className="goal-number" style={{background:g.color}}>{g.id}</span><h3>{g.name}</h3><p>{g.summary}</p><p className="action">私たちにできること：{g.action}</p></article>)}</div><a href="https://sdgs.un.org/goals" target="_blank" rel="noreferrer">国連 SDGs 公式情報 ↗</a></section>:!playing?<><section className="welcome">
    <div><div className="eyebrow">EARTH RENEW　 /　 SDGs クイズ</div>
    <h1>クイズで、地球に<br/>緑を取り戻そう。</h1>
    <p>正解すると 10 PT。町、森、海の景色が少しずつ変わるよ。</p>
    <button className="primary" onClick={()=>{if(selected===null){setView(active);setQuestion(pickQuestion(progress));}play(true);window.scrollTo(0,0)}}>{progress.attempts?'つづきから遊ぶ':'クイズを始める'}<span>→</span></button>
    <strong>{progress.points} PT　・　{progress.mastered.length} / {questions.length} 問正解済み</strong></div>
    <div className="preview"><Landscape stage={active} percent={progress.attempts?getPercent(progress.points,active):100}/><small>{progress.attempts?stages[active].name+'の回復率 '+getPercent(progress.points,active)+'%':'回復した町のイメージ'}</small></div>
    </section>{garden}</>:<>
      <nav className="stage-nav" aria-label="回復エリア">{stages.map((s,i)=>{const done=getPercent(progress.points,i)===100;return <button key={s.en} className={`stage-tab ${view===i?'active':''}`} disabled={i>active} onClick={()=>setView(i)}><span className="stage-index" style={{background:view===i?s.color:undefined}}>{done?'✓':`0${i+1}`}</span><span className="stage-name">{s.name}<small>{s.en}</small></span><span className="stage-status">{done?'回復完了':i>active?'未解放':`${getPercent(progress.points,i)}%`}</span></button>;})}</nav>
      <div className="game-grid">
        <section className="scene-card" aria-label="環境回復の様子"><div className="scene-title"><div><span className="eyebrow">AREA 0{view+1} / {stages[view].en}</span><h2>{['町に緑を取り戻す','森に命を取り戻す','海に輝きを取り戻す'][view]}</h2></div><div className="percent"><strong>{percent}</strong><span>%</span></div></div><div className="art-wrap"><Landscape stage={view} percent={percent}/><span className="art-label">{percent===100?'RESTORED':percent===0?'BEFORE':'RESTORING'} <span>·</span> {stages[view].en}</span></div><div className="scene-bottom"><div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${stages[view].name}の回復率`}><div style={{width:`${percent}%`,background:stages[view].color}}/></div><div className="progress-caption"><span>{percent===100?'回復完了！':stages[view].description}</span><span>{percent===100?'200 / 200':`${percent*2} / 200`} PT</span></div>{complete?<div className="milestone">町・森・海がすべてきれいになったよ！ これからも学び続けよう。</div>:cleared&&percent===100?<div className="milestone">エリアきれいになったよ！ 次のエリアに進もう。</div>:null}</div></section>
        <Quiz busy={busy} question={question} selected={selected} onAnswer={answer} onNext={next} number={progress.attempts+(selected===null?1:0)} stageCleared={cleared&&!complete}/>
      </div>
      <section className="bottom-strip"><div><span className="eyebrow">YOUR JOURNEY</span><strong>{progress.mastered.length}<small> / {questions.length} 問を正解済み</small></strong></div><div><span className="eyebrow">ACCURACY</span><strong>{progress.attempts?Math.round(progress.correct/progress.attempts*100):0}<small>% 正答率</small></strong></div><div className="bottom-message"><span className="eyebrow">ONE ANSWER, ONE CHANGE.</span><p>{complete?'30 PT でマイ森に木を植えよう。':'20回正解するごとに、次の風景へ。'}</p></div></section>{complete&&garden}</>}
    {!uid&&!playing&&!showLearn && <Transfer progress={progress} restore={p=>{
      if(!saveProgress(p))return false;
      setProgress(p);setQuestion(pickQuestion(p));setSelected(null);setCleared(false);
      setView(getStage(p.points));setSaveOK(true);setShowLearn(false);return true;
    }}/>}</>}</main><footer><span>EARTH RENEW.　学ぶ、守る、つなぐ。</span><button disabled={busy||!ready} onClick={reset}>学習記録をリセット</button></footer>
  </div>;
};
export default App;
