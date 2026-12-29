'use client'
import {useState,type ReactNode} from 'react'
import {Math as Formula} from '@/components/Math'
import type {RoundQuestion} from '@/lib/preact-rounds'
import type {SkillCoach} from '@/lib/preact-rounds-coach'

/* Explain tab for PreACT Skills 6–36 (same look as Skills 1–5, preact-five/Coach.tsx; teacher, Dec 28 2026):
   CORRECT! or a gentle "Shot blocked", the answer, then "How to solve: N ways" as an accordion with one method open:
   1. Step by step (the worked solution), 2. Desmos and 3. Number Sense when the skill has them (preact-rounds-coach.ts). */
type Show=(s:string)=>string
function Rich({value,show}:{value:string;show:Show}){return <>{show(value).split('$').map((s,i)=>i%2?<Formula key={i}>{s}</Formula>:<span key={i}>{s}</span>)}</>}

export function RoundExplain<F>({q,coach,checked,right,streak,gained,show,onDesmos}:{q:RoundQuestion<F>;coach?:SkillCoach;checked:boolean;right:boolean;streak:number;gained:number;show:Show;onDesmos:()=>void}){
 const [open,setOpen]=useState(0)
 if(!checked)return <div className="pe-empty"><span aria-hidden="true">💡</span><p>{show('Check an answer. The explanation shows up here.')}</p></div>
 const letter='ABCD'[q.answer],value=q.choiceFigures?<span>{show('Graph')} <span data-no-translate>{letter}</span></span>:q.textChoices?<Rich value={q.choices[q.answer]} show={show}/>:<Formula>{q.choices[q.answer]}</Formula>
 const cheer=gained?`+${gained} ${show('seconds!')}`:streak>=3?show('Gold star!'):streak===2?show('2 in a row. One more for gold!'):show('1 in a row. Keep going!')
 const methods:{key:string;label:string;sub?:string;body:ReactNode}[]=[
  {key:'main',label:'Step by step',body:<ol className="pe-steps">{q.solution.map((line,i)=><li key={i}><span><Rich value={line} show={show}/></span></li>)}</ol>},
  ...(coach?.desmos?[{key:'desmos',label:'Desmos',body:<div className="pe-desmos"><p>{show(coach.desmos)}</p><button type="button" className="act-btn act-btn-court act-btn-big" onClick={onDesmos}>{show('Open Desmos')}</button></div>}]:[]),
  ...(coach?.sense?[{key:'sense',label:'Number Sense',sub:coach.sense.title,body:<ol className="pe-steps">{coach.sense.steps.map((line,i)=><li key={i}><span><Rich value={line} show={show}/></span></li>)}</ol>}]:[])]
 return <div className={`pe-explain ${right?'pe-right':'pe-miss'}`}>
  {right?<p className="pe-verdict">{show('CORRECT!')}</p>:<p className="pe-blocked"><span className="pe-x" aria-hidden="true">✕</span>{show('Shot blocked')}</p>}
  {right?<p className="pe-cheer">{cheer}</p>:<p className="pe-answer"><span>{show('The answer is')}</span> <b className="pe-letter" data-no-translate>{letter}</b> <span className="pe-answer-value">{value}</span></p>}
  <h3 className="pe-how">{show('How to solve:')} <span data-no-translate>{methods.length}</span> {show(methods.length===1?'way':'ways')}</h3>
  <div className="pe-methods">{methods.map((m,i)=>{const on=open===i
   return <section key={m.key} className={`pe-method ${on?'is-open':''}`}>
    <h4><button type="button" aria-expanded={on} aria-controls={`pe-method-${m.key}`} onClick={()=>setOpen(on?-1:i)}><b data-no-translate>{i+1}</b><span>{show(m.label)}{m.sub&&<small>{show(m.sub)}</small>}</span><i aria-hidden="true">{on?'−':'+'}</i></button></h4>
    {on&&<div className="pe-method-body" id={`pe-method-${m.key}`}>{m.body}</div>}
   </section>})}</div>
 </div>
}
