'use client'
import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import {opening as O,type Check} from '@/lib/act-training-day1-opening'
/** Small pieces shared by the opening slides of the Day 1 Playbook. Text is already translated when it gets here
 *  (whole lines, so the typewriter works in Spanish too); the slides sit in a data-no-translate wrapper. */
export type Say=(s:string)=>string
export const reduced=()=>typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Back is rarely needed (teacher, Dec 31 2026): a small arrow in the top right corner of the box, far from Next. */
export function BackArrow({label,onClick}:{label:string;onClick:()=>void}){return <button type="button" className="actp-back" aria-label={label} title={label} onClick={onClick}><span aria-hidden="true">←</span></button>}

type Run={s:string;kind:'text'|'bold'|'hi'|'math'|'frac'}
/** Split a line at its marks: **bold**, ==number with units==, [[math]], {{top|bottom}} fraction. */
const runsOf=(text:string):Run[]=>(text.match(/\*\*.+?\*\*|==.+?==|\[\[.+?\]\]|\{\{.+?\}\}|(?:(?!\*\*|==|\[\[|\{\{)[\s\S])+/g)??[]).map(p=>p.startsWith('**')?{s:p.slice(2,-2),kind:'bold'}:p.startsWith('==')?{s:p.slice(2,-2),kind:'hi'}:p.startsWith('[[')?{s:p.slice(2,-2),kind:'math'}:p.startsWith('{{')?{s:p.slice(2,-2).replace('|','/'),kind:'frac'}:{s:p,kind:'text'})
/** The line as plain words, for its length and for screen readers. */
export const plain=(text:string)=>runsOf(text).map(r=>r.s).join('')
const letterColor:Record<string,string>={y:'find',A:'find',b:'start',m:'rate',x:'x',t:'x'}
/** A marked-up line; n = letters shown so far. */
export function Bold({text,n=Infinity}:{text:string;n?:number}){
 const runs=runsOf(text),from=runs.map((_,i)=>runs.slice(0,i).reduce((a,r)=>a+r.s.length,0))
 return <>{runs.map((r,i)=>{const cut=r.s.slice(0,Math.max(0,n-from[i]));if(!cut)return null
  return r.kind==='bold'?<b key={i}>{cut}</b>:r.kind==='hi'?<mark key={i} className="actp-hi">{cut}</mark>:r.kind==='math'?<span key={i} className="actp-math">{[...cut].map((c,k)=>letterColor[c]?<span key={k} className={`actl-f-${letterColor[c]}`}>{c}</span>:c)}</span>:r.kind==='frac'?<span key={i} className="actp-frac"><span>{cut.split('/')[0]}</span><span>{cut.split('/')[1]??'\u00a0'}</span></span>:<span key={i}>{cut}</span>})}</>
}
/** Bullets that wait for the student: one line types, then Next types the following one. The first line is slower.
 *  onLine fires as each line finishes; all = show everything (a view the student has already finished). */
export function StepLines({lines,next,all=false,onLine,onDone}:{lines:string[];next:string;all?:boolean;onLine?:(i:number)=>void;onDone?:()=>void}){
 const [at,setAt]=useState(all?lines.length-1:0),[n,setN]=useState(all?Infinity:0),size=plain(lines[at]).length,full=n>=size,last=at===lines.length-1,told=useRef(-1)
 useEffect(()=>{if(full)return;if(reduced()){queueMicrotask(()=>setN(size));return}const id=window.setInterval(()=>setN(v=>Math.min(size,v+1)),at===0?55:26);return()=>window.clearInterval(id)},[at,full,size])
 useEffect(()=>{if(!full||told.current===at)return;told.current=at;onLine?.(at);if(last)onDone?.()},[full,at,last,onLine,onDone])
 return <><ul className="actp-bullets" onClick={()=>setN(size)}>{lines.slice(0,at+1).map((l,i)=><li key={i} className={i===at?undefined:'actp-old'}><span className="actp-sr">{plain(l)}</span><span aria-hidden="true"><Bold text={l} n={i<at?Infinity:n}/>{i===at&&!full&&<span className="actl-caret"/>}</span></li>)}</ul>
  {/* gone while a line types: a faded button under the new words looked like a ghost */}
  {!last&&full&&<Cue on><button type="button" className="act-btn act-btn-go actp-step" onClick={()=>{setAt(at+1);setN(0)}}>{next}</button></Cue>}</>
}
/** Bullets typed one after another. Tapping them shows everything at once. */
export function TypedList({lines,onDone}:{lines:string[];onDone?:()=>void}){
 const size=lines.map(l=>plain(l).length),total=size.reduce((a,c)=>a+c,0),[n,setN]=useState(0),done=n>=total,told=useRef(false)
 useEffect(()=>{if(done)return;if(reduced()){queueMicrotask(()=>setN(total));return}const id=window.setInterval(()=>setN(v=>Math.min(total,v+1)),24);return()=>window.clearInterval(id)},[total,done])
 useEffect(()=>{if(done&&!told.current){told.current=true;onDone?.()}},[done,onDone])
 return <ul className="actp-bullets" onClick={()=>setN(total)}>{lines.map((l,i)=>{const shown=n-size.slice(0,i).reduce((a,c)=>a+c,0);if(shown<=0&&!(i===0))return null
  return <li key={i}><span className="actp-sr">{plain(l)}</span><span aria-hidden="true"><Bold text={l} n={shown}/>{shown<size[i]&&<span className="actl-caret"/>}</span></li>})}</ul>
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
