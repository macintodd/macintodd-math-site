'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {courtRoundMs} from '@/lib/act-training-tank'

export default function CourtRound({finished,previouslyStarted,onStart,onFinish,scores,onCourt,show,next}:{finished:boolean;previouslyStarted:boolean;onStart:()=>void;onFinish:()=>void;scores:{alias:string;score:number}[];onCourt?:(active:boolean,score:number)=>void;show:(s:string)=>ReactNode;next:()=>void}){
 const game=useRef<HTMLIFrameElement>(null), end=useRef(0),points=useRef(0),callbacks=useRef({onFinish,onCourt})
 const [enteredWithStarted]=useState(previouslyStarted)
 const done=finished||enteredWithStarted
 const [remaining,setRemaining]=useState(60),[ready,setReady]=useState(false),[playing,setPlaying]=useState(false)
 useEffect(()=>{callbacks.current={onFinish,onCourt}},[onFinish,onCourt])
 useEffect(()=>{
  function message(e:MessageEvent){
   if(e.origin!==location.origin||e.source!==game.current?.contentWindow)return
   if(e.data?.type==='hoopshot-ready')setReady(true)
   if(e.data?.type==='hoopshot-result'&&end.current>Date.now()&&Number.isSafeInteger(e.data.total)){
    points.current=e.data.total;callbacks.current.onCourt?.(true,points.current)
   }
  }
  window.addEventListener('message',message)
  return()=>window.removeEventListener('message',message)
 },[])
 useEffect(()=>{
  if(!playing)return
  const id=window.setInterval(()=>{
   const left=Math.max(0,Math.ceil((end.current-Date.now())/1000));setRemaining(left)
   if(left)return
   window.clearInterval(id);end.current=0;setPlaying(false);callbacks.current.onCourt?.(false,points.current);callbacks.current.onFinish()
  },150)
  return()=>{window.clearInterval(id);if(end.current)callbacks.current.onCourt?.(false,points.current)}
 },[playing])
 function start(){
  if(!ready||playing||done)return
  points.current=0;end.current=Date.now()+courtRoundMs;setPlaying(true)
  game.current?.contentWindow?.postMessage({type:'hoopshot-training-start',until:end.current},location.origin)
  onStart();onCourt?.(true,0)
 }
 return <article className="act-paper day1-court">
  <aside><h3>{show('Live court')}</h3>{scores.length?<ol>{scores.map(s=><li key={s.alias}>{s.alias} <strong>{s.score}</strong></li>)}</ol>:<p>{show('No other players on court right now.')}</p>}</aside>
  <div><h2>{show('Basketball Practice')} <span>{done?'0:00':`0:${String(remaining).padStart(2,'0')}`.replace('0:60','1:00')}</span></h2>
   <p>{show(done?'Round complete. You can stay to watch the live scores.':'Tap the floor to place the ball. Drag to aim and lift to shoot.')}</p>
   {!done&&!playing&&<button type="button" className="act-btn act-btn-go" disabled={!ready} onClick={start}>{show('Start one-minute round')}</button>}
   {!done&&<iframe ref={game} title="Basketball practice court" src="/games/hoop-shot/index.html?embed=1&training=1"/>}
   {done&&<button className="act-btn act-btn-go" type="button" onClick={next}>{show('Next: build the equation')}</button>}
  </div>
 </article>
}
