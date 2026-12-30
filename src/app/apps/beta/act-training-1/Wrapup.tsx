'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {cat,catGoalDay,catProblem,entries,splash as S,windowOk,wrap as W,wrapCheck,wrapSteps,type Entry} from '@/lib/act-training-day1-wrapup'
import {lessonCopy as C} from '@/lib/act-training-day1-lesson'
import {day1Types} from '@/lib/act-training-day1'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {BlueStar,GoldStar} from '../act-review/ActMarks'
import {Bold,Cue,QuickCheck,StepLines,type Say} from './Bits'
import RealDesmos,{type DesmosHandle,type DesmosSeen} from './RealDesmos'
/** After the shoot-around: a full problem in the real Desmos (teacher, Dec 30), then the screen that opens the ACT practice. */

/** The student reads the answer in Desmos and types the number. A miss gives a hint; nothing is scored. */
function Answer({want,unit,help,done,onDone,t}:{want:number;unit:string;help:string;done:boolean;onDone:()=>void;t:Say}){
 const [v,setV]=useState(''),[miss,setMiss]=useState(false)
 if(done)return <p className="actw-answer" role="status">{want} {t(unit)}</p>
 return <form className="actw-form" onSubmit={e=>{e.preventDefault();if(Number(v.replace(/[,\s]/g,''))===want&&v.trim())onDone();else setMiss(true)}}><label>{t(W.answer)}<span><input value={v} onChange={e=>{setV(e.target.value);setMiss(false)}} inputMode="numeric" autoComplete="off"/> {t(unit)}</span></label><button type="submit" className="act-btn act-btn-court" disabled={!v.trim()}>{t(W.check)}</button>{miss&&<p className="actp-hint" role="status">{t(help)}</p>}</form>
}
/** at = the step on screen; the last one is a quick check. Desmos stays open from step to step. */
export function Wrapup({t,done,onCheck,onNext}:{t:Say;done:boolean;onCheck:()=>void;onNext:()=>void}){
 const last=wrapSteps.length,{language}=useWidgetLanguage(),[at,setAt]=useState(0),[far,setFar]=useState(done?last:0),[read,setRead]=useState(-1),[solved,setSolved]=useState<number[]>([]),[seen,setSeen]=useState<DesmosSeen>({typed:[],bounds:null,failed:false}),desmos=useRef<DesmosHandle>(null),top=useRef<HTMLDivElement>(null)
 useEffect(()=>{top.current?.scrollIntoView({block:'nearest'})},[at])
 const look=useCallback((s:DesmosSeen)=>setSeen(s),[]),step=wrapSteps[at],task=step?.task,open=(n:number)=>{setRead(-1);setAt(n);setFar(v=>Math.max(v,n))}
 const has=(e:Entry)=>seen.typed.includes(e),windowed=!!seen.bounds&&windowOk(seen.bounds)
 // A step that was finished stays finished, even if the student changes Desmos later. Without Desmos nobody gets stuck.
 const finished=!step||!task||at<far||seen.failed||(task.kind==='type'?has(task.entry):task.kind==='window'?windowed:solved.includes(at)),ready=read===at
 const mark=(k?:string)=>k==='start'||k==='rate'?`actl-mark actl-mark-${k}`:undefined,q=step?.part==='a'?W.qa:step?.part==='b'?W.qb:''
 return <div className="actl actp" ref={top} data-no-translate><header className="actl-head"><h2>{t(W.title)}</h2></header>
  <section className="actp-problem"><p><span aria-hidden="true">🐱 </span>{catProblem.map((g,i)=><span key={i}><span className={mark(g.tag)}>{t(g.t)}</span> </span>)}</p>{q&&<p className="actp-problem-ask">{t(q)}</p>}</section>
  <div className="actl-grid actl-grid-wide">
  <section className="act-paper actl-left">
   {step&&<StepLines key={at} lines={step.lines.map(t)} next={t(C.next)} all={at<far} onDone={()=>setRead(at)}/>}
   {ready&&task?.kind==='type'&&(has(task.entry)?<p className="actp-yes" role="status">✓ {t(W.seen)}</p>:<div className="actw-task"><p>{t(W.yourTurn)}: <b>{entries[task.entry].show}</b></p><em>{t(W.or)}</em><Cue on><button type="button" className="act-btn act-btn-court actw-enter" disabled={seen.failed} onClick={()=>desmos.current?.enter(task.entry)}>{t(W.enter)} <b>{entries[task.entry].show}</b></button></Cue></div>)}
   {ready&&task?.kind==='window'&&(windowed?<p className="actp-yes" role="status">✓ {t(W.windowOk)}</p>:<div className="actw-task"><p>🔧 <Bold text={t(W.wrench)}/></p><em>{t(W.or)}</em><p>🤏 <Bold text={t(W.pinch)}/></p><em>{t(W.or)}</em><button type="button" className="act-btn act-btn-court" disabled={seen.failed} onClick={()=>desmos.current?.setWindow()}>{t(W.setWindow)}</button></div>)}
   {ready&&task?.kind==='answer'&&<>{task.point&&!solved.includes(at)&&<button type="button" className="act-btn" disabled={seen.failed} onClick={()=>desmos.current?.point(catGoalDay,cat.goal)}>{t(W.showPoint)}</button>}<Answer key={at} want={task.want} unit={task.unit} help={task.help} done={at<far||solved.includes(at)} onDone={()=>setSolved(s=>[...s,at])} t={t}/></>}
   {!step&&<QuickCheck q={wrapCheck} done={done} onDone={onCheck} t={t}/>}
   <div className="act-actions actl-nav">{at>0&&<button type="button" className="act-btn" onClick={()=>open(at-1)}>← {t(C.back)}</button>}
    {step&&ready&&finished&&<Cue on><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>open(at+1)}>{t(C.next)}</button></Cue>}
    {!step&&done&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={onNext}>{t(C.next)}</button>}</div></section>
  <aside className="actl-right"><RealDesmos handle={desmos} onSeen={look} language={language} t={t}/></aside></div></div>
}

/** "You are now entering the practice": what the next section is and how to win it. */
export function Splash({t,onStart,onWord}:{t:Say;onStart:()=>void;onWord:()=>void}){
 return <section className="actw-splash" data-no-translate><h2>{t(S.title)}</h2>
  <p className="actw-types">{t(S.types)}</p><ol>{day1Types.map((x,i)=><li key={x} style={{animationDelay:`${.3+i*.18}s`}}><b>{i+1}</b>{t(x)}</li>)}</ol>
  <p className="actw-goal"><span>{t(S.goal)}</span><span className="act-goal-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/></span><span>{t(S.star)}</span><GoldStar/></p>
  <p className="actw-mission">{t(S.all)}</p><ul><li>{t(S.miss)}</li><li>{t(S.act)}</li></ul>
  <div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onStart}>{t(S.start)}</button></div>
  <button type="button" className="actw-word" onClick={onWord}>{t(S.word)}</button></section>
}
