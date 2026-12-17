import {useState} from 'react';
import {encode,decode} from '../_lib/transfer';
import type {Progress} from '../_lib/progress';

export default function Transfer({progress,restore}:{progress:Progress,restore:(p:Progress)=>boolean}){
  const [input,setInput]=useState('');
  const [message,setMessage]=useState('');
  const code=encode(progress);
  async function copy(){
    try{await navigator.clipboard.writeText(code);setMessage('コピーしたよ。別の端末で貼り付けてね。');}
    catch{setMessage('上のコードを選んでコピーしてね。');}
  }
  function load(){
    let p:Progress;
    try{p=decode(input);}catch{setMessage('コードを読み取れません。最初から最後まで入力してね。');return;}
    if(!confirm('この端末の記録（'+progress.points+' PT・回答'+progress.attempts+'回）を、コードの記録（'+p.points+' PT・回答'+p.attempts+'回）で上書きします。元の記録に戻すには今のコードが必要です。続けますか？'))return;
    if(!restore(p)){setMessage('保存できませんでした。今の記録はそのままです。');return;}
    setInput('');setMessage('引き継ぎ完了！ '+p.points+' PT から続けられるよ。');
  }
  return <details className="transfer" onToggle={()=>{setInput('');setMessage('')}}>
    <summary>別の端末に学習記録を引き継ぐ</summary>
    <p>自動では同期されません。端末を替えるたびに最新のコードを使ってね。コードは人に見せないでね。</p>
    <label>① 今の端末でコピーする<textarea readOnly value={code} onClick={e=>e.currentTarget.select()}/></label>
    <button onClick={copy}>コードをコピー</button>
    <label>② 別の端末で入力する<textarea value={input} maxLength={200} spellCheck={false} placeholder="ER1. から始まるコード" onChange={e=>{setInput(e.target.value);setMessage('')}}/></label>
    <button disabled={!input.trim()} onClick={load}>記録を確認して引き継ぐ</button>
    <p role="status">{message}</p>
  </details>
}
