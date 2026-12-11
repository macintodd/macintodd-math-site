'use client'
import {useEffect,useId,useRef,useState} from 'react'
import {Math as Formula} from '@/components/Math'
import {familyNames,parentEquations,type FunctionFamily} from '@/lib/function-family-graphs'
import {transformationNames} from '@/lib/transformations'
import {parentTexOf} from '@/lib/a2-explorer'
import {a2ReviewInfo,type A2ReviewWidget} from '@/lib/a2-review-info'
import type {Choice,ReviewQuestion} from '@/lib/a2-review'
import FamilyGraph from '../function-family-graphs/FamilyGraph'
import A2RigidGraph from '../a2-rigid/A2RigidGraph'
import ExplorerGraph from '../a2-transformation-explorer/ExplorerGraph'

/** Small parent graph for “Which graph shows…?” choices: equal x and y units, −4…4. The label never names the family. */
export function MiniParentGraph({family,label,a}:{family:FunctionFamily;label:string;a?:number}){
 const s=13,sx=(x:number)=>60+x*s,sy=(y:number)=>60-y*s,parent=(x:number)=>family==='constant'?1:family==='linear'?x:family==='absolute'?Math.abs(x):family==='quadratic'?x*x:x*x*x
 // Sampled path clipped to the window; a pen-up wherever the curve leaves it (so a steep stretch never draws across the edge)
 const path=(value:(x:number)=>number)=>{let d='',down=false;for(let i=0;i<=320;i++){const x=-4.4+i*8.8/320,y=value(x);if(Math.abs(y)>4.6){down=false;continue}d+=`${down?'L':'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;down=true}return d}
 // An absolute-value corner must stay sharp
 const vee=(m:number)=>{const r=Math.min(4.4,4.6/Math.abs(m));return `M${sx(-r)},${sy(m*r)}L${sx(0)},${sy(0)}L${sx(r)},${sy(m*r)}`}
 const d=family==='absolute'?vee(a??1):path(x=>(a??1)*parent(x)),dashed=a===undefined?'':family==='absolute'?vee(1):path(parent)
 return <svg className="a2v-mini" viewBox="0 0 120 120" role="img" aria-label={label}>
  <rect x="2" y="2" width="116" height="116" fill="#fff"/>
  {Array.from({length:9},(_,i)=>i-4).map(n=><path key={n} d={`M${sx(n)} 6V114M6 ${sy(n)}H114`} stroke="#e1e8ee" strokeWidth="1"/>)}
  <path d="M4 60H116M60 4V116" stroke="#557089" strokeWidth="1.4"/>
  {dashed&&<path d={dashed} fill="none" stroke="#2f6fb5" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round"/>}
  <path d={d} fill="none" stroke={a===undefined?'#174d8c':'#c0392b'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>
}

function StretchGraph({family,a,points,onPoints}:{family:FunctionFamily;a:number;points?:number[];onPoints?:(p:number[])=>void}){
 const [pinned,setPinned]=useState<number[]>([])
 return <div className="a2v-stretch-graph"><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ Transformed g</span></div>
  <ExplorerGraph family={family} values={{a,b:1,h:0,k:0}} pinned={points??pinned} onToggle={t=>{const p=points??pinned,next=p.includes(t)?p.filter(v=>v!==t):[...p,t];if(onPoints)onPoints(next);else setPinned(next)}}/>
  <p className="a2r-graph-note">Tap a point on f to see where it lands on g.</p></div>
}

/** The question side: a graph, an equation or both, depending on the skill. */
export function QuestionStage({q,answered,right,points,onPoints}:{q:ReviewQuestion;answered:boolean;right:boolean|null;points?:number[];onPoints?:(p:number[])=>void}){
 const d=q.display
 return <>
  <h2>{q.prompt}</h2>
  {d.kind==='familyGraph'?<FamilyGraph question={d.q} reveal={answered} mistake={answered&&!right}/>
  :d.kind==='rigidGraph'?<><p className="a2r-parent-label"><span>{`${d.q.family==='constant'?'Constant':transformationNames[d.q.family as keyof typeof transformationNames]} parent:`}</span> <Formula>{`f(x)=${parentTexOf(d.q.family,'x')}`}</Formula></p><A2RigidGraph key={d.q.id} question={d.q}/></>
  :d.kind==='stretchGraph'?<><p className="a2r-parent-label"><span>{`${familyNames[d.family]} parent:`}</span> <Formula>{parentEquations[d.family]}</Formula></p><StretchGraph key={q.id} family={d.family} a={d.a} points={points} onPoints={onPoints}/></>
  :<div className="a2r-formula a2v-formula">{d.lines.map(line=><Formula key={line} display>{line}</Formula>)}</div>}
 </>
}

export function ChoiceButtons({q,selected,answered,onChoose,revealAnswer=true,letters=true,eliminated=[]}:{q:ReviewQuestion;selected:string;answered:boolean;onChoose:(id:string)=>void;revealAnswer?:boolean;letters?:boolean;eliminated?:string[]}){
 const graphs=q.choices.some(c=>c.graph||c.pair)
 const mark=(c:Choice)=>!answered?(c.id===selected?'a2v-picked':''):revealAnswer?(c.id===q.answer?'a2r-correct':c.id===selected?'a2r-wrong':''):c.id===selected?'a2v-picked':''
 return <div className={`a2r-choices ${graphs?'a2v-graph-choices':''}`}>{q.choices.map((c,i)=><button key={c.id} type="button" disabled={(answered&&revealAnswer)||eliminated.includes(c.id)} aria-pressed={!revealAnswer?c.id===selected:undefined} className={`${mark(c)} ${eliminated.includes(c.id)?'a2v-eliminated':''}`} onClick={()=>onChoose(c.id)}>{letters&&<span>{String.fromCharCode(65+i)}</span>}{c.graph?<MiniParentGraph family={c.graph} label={`Graph ${String.fromCharCode(65+i)}`}/>:c.pair?<MiniParentGraph family={c.pair.family} a={c.pair.a} label={`Graph ${String.fromCharCode(65+i)}`}/>:c.tex?<Formula>{c.tex}</Formula>:c.text}</button>)}</div>
}

/** The small sketched i next to the title, with the same bullets as the card. */
export function Information({widget,open,onOpenChange}:{widget:A2ReviewWidget;open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 useEffect(()=>{const element=dialog.current;return()=>element?.close()},[])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{a2ReviewInfo[widget].map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

export const backHref='/apps?category=Transformations'
