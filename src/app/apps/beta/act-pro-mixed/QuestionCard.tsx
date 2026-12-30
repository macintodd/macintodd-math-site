'use client'
import type {ReactNode,Ref} from 'react'
import {Math as Formula} from '@/components/Math'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {RoundQuestion} from '@/lib/preact-rounds'
import type {FunctionFigure} from '@/lib/act-pro-functions'
import type {GeoFigure} from '@/lib/act-pro-draw'
import GraphFigure from '../act-pro-functions/Figure'
import DrawnFigure from '../act-pro-geometry/Figure'
import {Rich} from '../act-review/RoundLab'

export type AnyFigure=FunctionFigure|GeoFigure
/* Question text is translated a whole line at a time (data-no-translate keeps the page's word-by-word translator out): with all
   six modules' questions on one page, short pieces of different sentences share English words but not Spanish ones. */
/** One question on the ACT screen: during the test (choose, cross out) or after it (checked: the answer is marked). */
export default function QuestionCard({q,selected,crossed=[],eliminate=false,checked=false,onSelect,onCross,head,foot,top}:{q:RoundQuestion<unknown>;selected:number;crossed?:readonly number[];eliminate?:boolean;checked?:boolean;onSelect?:(i:number)=>void;onCross?:(i:number)=>void;head?:ReactNode;foot?:ReactNode;top?:Ref<HTMLElement>}){
 const {translate:t,displayText}=useWidgetLanguage(),show=displayText??t,g=q.figure as AnyFigure|undefined
 return <article className="acttest-card" ref={top} aria-labelledby="act-prompt">
  {head&&<div className="acttest-card-head">{head}</div>}
  <h2 id="act-prompt" className="acttest-prompt" data-no-translate><Rich value={t(q.prompt)}/></h2>
  {q.givens.map((x,i)=><div className="act-given pro-given" key={i}><Formula display>{x}</Formula></div>)}
  {g&&<div className="act-figure">{'items' in g?<DrawnFigure figure={g}/>:<GraphFigure figure={g}/>}</div>}
  <div className="acttest-choices" role="radiogroup" aria-labelledby="act-prompt">{q.choices.map((c,i)=>{const out=crossed.includes(i)
   return <div key={q.id+'-'+i} className={`acttest-choice-row ${checked?(i===q.answer?'acttest-correct':i===selected?'pro-missed':'acttest-dim'):''} ${out?'acttest-crossed':''}`}>
    {eliminate&&!checked&&<button type="button" className="acttest-x" aria-pressed={out} onClick={()=>onCross?.(i)}>{show(out?'Restore':'Cross out')} <span data-no-translate>{'ABCD'[i]}</span></button>}
    <button type="button" role="radio" aria-checked={selected===i} disabled={checked} className="acttest-choice" onClick={()=>eliminate?onCross?.(i):onSelect?.(i)}><span className="acttest-bubble" aria-hidden="true"/><b className="acttest-letter" data-no-translate>{'ABCD'[i]}.</b><span className="acttest-choice-body" data-no-translate>{q.textChoices?<Rich value={t(c)}/>:<Formula>{c}</Formula>}</span></button>
   </div>})}</div>
  {foot}
 </article>
}
