'use client'
import {forwardRef,useCallback,useEffect,useImperativeHandle,useRef,useState,type ReactNode} from 'react'
import type {HoopLive} from './hoop'

// Hoop Shot (public/games/hoop-shot) as a tab inside the ACT review widgets.
// The iframe stays mounted while hidden so its scoreboard keeps counting between rounds.
// &crowd=1 turns on the animated crowd and crowd voices from the stand-alone game.
// startRound(seconds) opens a timed round; the game reports each shot and then 'hoopshot-round-end'.
export type HoopShotRoundEnd={made:number;points:number;attempts:number;seconds:number}
export type HoopShotHandle={startRound:(seconds:number)=>void;
 /** PreACT 1–5 (Dec 28): "Now shooting <name>! You have N seconds…" pop-over on the court, Shoot button, then 3-2-1-GO and a flashing last 10 s. */
 introRound:(seconds:number,name:string)=>void}
type Props={hidden:boolean;readOnly?:boolean;live?:HoopLive;onShot?:(round:{made:number;points:number;left:number})=>void;onRoundEnd:(r:HoopShotRoundEnd)=>void;fanName?:string;show:(s:string)=>ReactNode;waitingHint?:string;overlay?:ReactNode;
 /** Shooting is optional (teacher, Dec 29 2026): adds a "Not now" button beside Shoot; the caller puts the shot back for later. */
 onSkip?:()=>void}

const HoopShotPanel=forwardRef<HoopShotHandle,Props>(function HoopShotPanel({hidden,readOnly=false,live,onShot,onRoundEnd,fanName='',show,waitingHint='',overlay,onSkip},ref){
 const [intro,setIntro]=useState<{seconds:number;name:string}|null>(null),queuedOpts=useRef<{countdown?:boolean;final10?:boolean}>({})
 const frame=useRef<HTMLIFrameElement>(null),ready=useRef(false),queued=useRef<number|null>(null),cb=useRef({onShot,onRoundEnd})
 useEffect(()=>{cb.current={onShot,onRoundEnd}},[onShot,onRoundEnd])
 const post=useCallback((m:object)=>frame.current?.contentWindow?.postMessage(m,window.location.origin),[])
 const send=useCallback((seconds:number,opts:{countdown?:boolean;final10?:boolean}={})=>post({type:'hoopshot-round',seconds,...opts}),[post])
 // Live crowd: a fan's sign reads GO <first name>! (only shown in the game, never saved or sent anywhere);
 // background chatter pauses while the tab is hidden.
 const view=useRef({fanName,hidden,waitingHint})
 const sync=useCallback(()=>{if(!ready.current)return;post({type:'hoopshot-name',name:view.current.fanName});post({type:'hoopshot-quiet',on:view.current.hidden});if(view.current.waitingHint)post({type:'hoopshot-hint',text:view.current.waitingHint})},[post])
 useEffect(()=>{view.current={fanName,hidden,waitingHint};sync()},[fanName,hidden,waitingHint,sync])
 const begin=useCallback((seconds:number,opts:{countdown?:boolean;final10?:boolean})=>{if(ready.current)send(seconds,opts);else{queued.current=seconds;queuedOpts.current=opts}},[send])
 useImperativeHandle(ref,()=>({startRound(seconds){begin(seconds,{})},introRound(seconds,name){setIntro({seconds,name})}}),[begin])
 useEffect(()=>{
  if(readOnly)return
  function onMessage(e:MessageEvent){
   if(e.origin!==window.location.origin||e.source!==frame.current?.contentWindow||!e.data||typeof e.data!=='object')return
   const d=e.data as Record<string,unknown>,n=(v:unknown)=>Number(v)||0
   if(d.type==='hoopshot-ready'){ready.current=true;sync();if(queued.current!==null){send(queued.current,queuedOpts.current);queued.current=null;queuedOpts.current={}}}
   if(d.type==='hoopshot-result'&&d.round&&typeof d.round==='object'){const r=d.round as Record<string,unknown>;cb.current.onShot?.({made:n(r.made),points:n(r.points),left:Math.ceil(n(r.left))})}
   if(d.type==='hoopshot-round-end')cb.current.onRoundEnd({made:n(d.made),points:n(d.points),attempts:n(d.attempts),seconds:n(d.seconds)})
  }
  window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage)
 },[readOnly,send,sync])
 return <section className="act-tab-panel act-game" role="tabpanel" id="panel-game" aria-labelledby="tab-game" hidden={hidden}>
  {readOnly
   // Mirrored display (MathBoard second screen): the game itself is not mirrored, so show the round's live score.
   ?<div className="act-game-mirror" aria-live="polite">{live?<><p>{show('Shooting round')} · <b data-no-translate>{live.seconds} s</b></p><strong data-no-translate>{live.made}</strong><span>{show('made')} · <b data-no-translate>{live.points}</b> {show('points')}</span></>:<p>{show('Get 3 in a row to earn 60 seconds of shooting')}</p>}</div>
   :<iframe ref={frame} src="/games/hoop-shot/index.html?embed=1&crowd=1" title="Hoop Shot basketball game" className="act-game-frame" data-no-translate/>}
  {!readOnly&&intro&&<div className="hoop-intro" role="dialog" aria-modal="false" aria-labelledby="hoop-intro-title"><div className="hoop-intro-card">
   <p className="hoop-intro-kicker">{show('Now shooting')}</p>
   <h3 id="hoop-intro-title" data-no-translate>{intro.name||'You'}!</h3>
   <p className="hoop-intro-time"><b data-no-translate>{intro.seconds}</b> {show('seconds')}</p>
   <p className="hoop-intro-line">{show('Score as many points as possible.')}</p>
   <button type="button" className="hoop-intro-go" onClick={()=>{const s=intro.seconds;setIntro(null);begin(s,{countdown:true,final10:true})}}>{show('Shoot')}</button>
   {onSkip&&<button type="button" className="act-btn hoop-intro-skip" onClick={()=>{setIntro(null);onSkip()}}>{show('Not now')}</button>}
  </div></div>}
  {overlay}
 </section>
})
export default HoopShotPanel

export const gameTabIcon=<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/></svg>
