'use client'
import {useState,type ReactNode} from 'react'
import {Math as Formula} from '@/components/Math'
import type {RoundQuestion} from '@/lib/preact-rounds'
import type {SkillCoach} from '@/lib/preact-rounds-coach'

/* Explain tab for PreACT Skills 6–36 (same look as Skills 1–5, preact-five/Coach.tsx; teacher, Dec 28 2026):
   CORRECT! or a gentle "Shot blocked", the answer, then "How to solve: N ways" as an accordion with one method open:
   1. Step by step (the worked solution), 2. Desmos and 3. Number Sense when the skill has them (preact-rounds-coach.ts). */
type Show=(s:string)=>string
/* $…$ is math; **…** is a bold key word (teacher, Dec 29 2026: vocabulary emphasis). A line with its own Spanish row is
   translated whole; otherwise each prose piece is translated on its own, keeping the spaces around it. */
function Rich({value,show}:{value:string;show:Show}){
 const whole=show(value),own=whole!==value
 const piece=(t:string)=>{if(own)return t;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(t)!;return /[a-z]{2}/i.test(m[2])?m[1]+show(m[2])+m[3]:t}
 return <>{whole.split('$').map((s,i)=>i%2?<Formula key={i}>{s}</Formula>:s.split('**').map((t,j)=>j%2?<b key={`${i}-${j}`} className="pe-key">{piece(t)}</b>:<span key={`${i}-${j}`}>{piece(t)}</span>))}</>
}
export type DesmosTip={before:string;type:string[];after:string}

export function RoundExplain<F>({q,coach,tip,sketch,checked,right,streak,gained,show,onDesmos,picked=-1,hints=0,onHint,praise}:{q:RoundQuestion<F>;coach?:SkillCoach;tip?:DesmosTip|null;sketch?:ReactNode;checked:boolean;right:boolean;streak:number;gained:number;show:Show;onDesmos:()=>void;picked?:number;hints?:number;onHint?:()=>void;
 /** Mixed Review: replaces the streak message under CORRECT! (there are no streaks on the test). */
 praise?:string}){
 const [open,setOpen]=useState(0)
 if(!checked&&q.hints&&onHint)return <HintPanel hints={q.hints} open={hints} show={show} onHint={onHint}/>
 if(!checked)return <div className="pe-empty"><span aria-hidden="true">💡</span><p>{show('Check an answer. The explanation shows up here.')}</p></div>
 const letter='ABCD'[q.answer],value=q.choiceFigures?<span>{show('Graph')} <span data-no-translate>{letter}</span></span>:q.textChoices?<Rich value={q.choices[q.answer]} show={show}/>:<Formula>{q.choices[q.answer]}</Formula>
 const why=!right?q.traps?.[picked]:undefined
 const cheer=praise?show(praise):hints?show('Correct, with a hint. Your streak is safe.'):gained?`+${gained} ${show('seconds!')}`:streak>=3?show('Gold star!'):streak===2?show('2 in a row. One more for gold!'):show('1 in a row. Keep going!')
 const methods:{key:string;label:string;sub?:string;body:ReactNode}[]=[
  {key:'main',label:'Step by step',body:<>{sketch}<ol className="pe-steps">{q.solution.map((line,i)=><li key={i}><span><Rich value={line} show={show}/></span></li>)}</ol></>},
  ...(tip?[{key:'desmos',label:'Desmos',body:<div className="pe-desmos"><p>{show(tip.before)}</p><ul className="pe-type" data-no-translate>{tip.type.map((t,i)=><li key={i}><Formula>{t}</Formula></li>)}</ul><p>{show(tip.after)}</p><button type="button" className="act-btn act-btn-court act-btn-big" onClick={onDesmos}>{show('Open Desmos')}</button></div>}]:coach?.desmos?[{key:'desmos',label:'Desmos',body:<div className="pe-desmos"><p>{show(coach.desmos)}</p><button type="button" className="act-btn act-btn-court act-btn-big" onClick={onDesmos}>{show('Open Desmos')}</button></div>}]:[]),
  ...(coach?.sense?[{key:'sense',label:'Number Sense',sub:coach.sense.title,body:<ol className="pe-steps">{coach.sense.steps.map((line,i)=><li key={i}><span><Rich value={line} show={show}/></span></li>)}</ol>}]:[])]
 return <div className={`pe-explain ${right?'pe-right':'pe-miss'}`}>
  {right?<p className="pe-verdict">{show('CORRECT!')}</p>:<p className="pe-blocked"><span className="pe-x" aria-hidden="true">✕</span>{show('Shot blocked')}</p>}
  {right?<p className="pe-cheer">{cheer}</p>:<p className="pe-answer"><span>{show('The answer is')}</span> <b className="pe-letter" data-no-translate>{letter}</b> <span className="pe-answer-value">{value}</span></p>}
  {why&&<div className="pro-why"><p className="pro-why-head">{show('What happened with')} <b className="pro-why-letter" data-no-translate>{'ABCD'[picked]}</b></p><p><Rich value={why} show={show}/></p></div>}
  {q.formula&&<div className="pro-formula"><p><b>{show('Formula to know')}</b> <span>{show(q.formula.name)}</span></p><Formula display>{q.formula.tex}</Formula><small>{show('The ACT does not give you this one.')}</small></div>}
  <h3 className="pe-how">{show('How to solve:')} <span data-no-translate>{methods.length}</span> {show(methods.length===1?'way':'ways')}</h3>
  <div className="pe-methods">{methods.map((m,i)=>{const on=open===i
   return <section key={m.key} className={`pe-method ${on?'is-open':''}`}>
    <h4><button type="button" aria-expanded={on} aria-controls={`pe-method-${m.key}`} onClick={()=>setOpen(on?-1:i)}><b data-no-translate>{i+1}</b><span>{show(m.label)}{m.sub&&<small>{show(m.sub)}</small>}</span><i aria-hidden="true">{on?'−':'+'}</i></button></h4>
    {on&&<div className="pe-method-body" id={`pe-method-${m.key}`}>{m.body}</div>}
   </section>})}</div>
 </div>
}

/** Two hints before the answer is checked (ACT Pro Lab). The cost is stated before the first hint opens. */
function HintPanel({hints,open,show,onHint}:{hints:[string,string];open:number;show:Show;onHint:()=>void}){
 return <div className="pro-hints">
  <h3>{show('Need a hint?')}</h3>
  {open===0&&<p className="pro-hint-cost">{show('You can still answer. But this one won’t earn a star.')} <b>{show('Your streak stays safe.')}</b></p>}
  {hints.slice(0,open).map((h,i)=><div className="pro-hint" key={i}><b>{show(`Hint ${i+1}`)}</b><p><Rich value={h} show={show}/></p></div>)}
  {open<2&&<button type="button" className="act-btn act-btn-court act-btn-big" onClick={onHint}>{show(open?'Show hint 2':'Show hint 1')}</button>}
 </div>
}
