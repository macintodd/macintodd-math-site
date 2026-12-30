'use client'
import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import {opening as O,type Check} from '@/lib/act-training-day1-opening'
/** Small pieces shared by the opening slides of the Day 1 Playbook. Text is already translated when it gets here
 *  (whole lines, so the typewriter works in Spanish too); the slides sit in a data-no-translate wrapper. */
export type Say=(s:string)=>string
export const reduced=()=>typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** "the **slope** is" with bold words; n = letters shown so far. */
export function Bold({text,n=Infinity}:{text:string;n?:number}){
 const parts=text.split('**'),from=parts.map((_,i)=>parts.slice(0,i).join('').length)
 return <>{parts.map((s,i)=>{const cut=s.slice(0,Math.max(0,n-from[i]));return cut?(i%2?<b key={i}>{cut}</b>:<span key={i}>{cut}</span>):null})}</>
}
/** Bullets typed one after another. Tapping them shows everything at once. */
export function TypedList({lines,onDone}:{lines:string[];onDone?:()=>void}){
 const size=lines.map(l=>l.replace(/\*\*/g,'').length),total=size.reduce((a,c)=>a+c,0),[n,setN]=useState(0),done=n>=total,told=useRef(false)
 useEffect(()=>{if(done)return;if(reduced()){queueMicrotask(()=>setN(total));return}const id=window.setInterval(()=>setN(v=>Math.min(total,v+1)),24);return()=>window.clearInterval(id)},[total,done])
 useEffect(()=>{if(done&&!told.current){told.current=true;onDone?.()}},[done,onDone])
 return <ul className="actp-bullets" onClick={()=>setN(total)}>{lines.map((l,i)=>{const shown=n-size.slice(0,i).reduce((a,c)=>a+c,0);if(shown<=0&&!(i===0))return null
  return <li key={i}><span className="actp-sr">{l.replace(/\*\*/g,'')}</span><span aria-hidden="true"><Bold text={l} n={shown}/>{shown<size[i]&&<span className="actl-caret"/>}</span></li>})}</ul>
}
/** A number that glides from one value to another in ms milliseconds (jumps when motion is reduced). */
export function useGlide(first:number){
 const [v,setV]=useState(first),[busy,setBusy]=useState(false),frame=useRef(0)
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
 const glide=useCallback((from:number,to:number,ms:number,then?:()=>void)=>{
  cancelAnimationFrame(frame.current);if(reduced()||ms<=0){setV(to);setBusy(false);then?.();return}
  setV(from);setBusy(true);let began=0
  const step=(now:number)=>{began||=now;const f=Math.min(1,(now-began)/ms);setV(from+(to-from)*f);if(f<1)frame.current=requestAnimationFrame(step);else{setBusy(false);then?.()}}
  frame.current=requestAnimationFrame(step)
 },[])
 return {v,busy,glide}
}
/** A button that flashes with a pointing arrow when it is the next thing to tap. */
export function Cue({on,children}:{on:boolean;children:ReactNode}){return <span className={`actp-cue ${on?'actp-cue-on':''}`}>{on&&<span className="actp-arrow" aria-hidden="true">➜</span>}{children}</span>}

/** One question to check understanding. A miss gives a hint and another try; nothing is scored. */
export function QuickCheck({q,done,onDone,t}:{q:Check;done:boolean;onDone:()=>void;t:Say}){
 const [pick,setPick]=useState(-1),[checked,setChecked]=useState(false),right=done||checked&&pick===q.answer,box=useRef<HTMLElement>(null)
 useEffect(()=>{box.current?.scrollIntoView({block:'nearest',behavior:reduced()?'auto':'smooth'})},[])
 return <section ref={box} className="actp-check" aria-label={t(O.quick)}><p className="actp-check-tag">{t(O.quick)}</p><h3>{t(q.ask)}</h3>
  <div className="actl-choices" role="radiogroup" aria-label={t(q.ask)}>{q.choices.map((c,i)=>{const on=done?i===q.answer:pick===i;return <button key={i} type="button" role="radio" aria-checked={on} disabled={right} className={`actl-choice ${right&&i===q.answer?'actl-right':''}`} onClick={()=>{setPick(i);setChecked(false)}}><b>{'ABCD'[i]}</b>{t(c)}</button>})}</div>
  {right?<p className="actp-yes" role="status"><b>{t(O.right)}</b> {t(q.right)}</p>:checked?<p className="actp-hint" role="status"><b>{t(O.notYet)}</b> {t(q.help)}</p>
   :<button type="button" className="act-btn act-btn-court" disabled={pick<0} onClick={()=>{setChecked(true);if(pick===q.answer)onDone()}}>{t(O.checkBtn)}</button>}
 </section>
}
