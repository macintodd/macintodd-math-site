'use client'
import {useEffect,useRef,useState} from 'react'
import {aLines,bLines,buildLines,cat,catAt,catGoalDay,catProblem,splash as S,wrap as W,wrapCheck} from '@/lib/act-training-day1-wrapup'
import {lessonCopy as C} from '@/lib/act-training-day1-lesson'
import {day1Types} from '@/lib/act-training-day1'
import {BlueStar,GoldStar} from '../act-review/ActMarks'
import {QuickCheck,StepLines,reduced,type Say} from './Bits'
/** After the shoot-around: a full problem in Desmos, then the screen that opens the ACT practice.
 *  The calculator here is a drawing that follows the typed steps, so it works offline and always shows the right thing. */
type Row={text:string;color?:string;value?:string}
const blue='#2d70b3',red='#c74440'

function Typing({text}:{text:string}){
 const [n,setN]=useState(()=>reduced()?text.length:0)
 useEffect(()=>{const id=window.setInterval(()=>setN(v=>{if(v>=text.length)window.clearInterval(id);return Math.min(text.length,v+1)}),70);return()=>window.clearInterval(id)},[text])
 return <>{text.slice(0,n)}{n<text.length&&<i className="actw-cursor"/>}</>
}
function Calculator({rows,zoomed,line,goal,meet,settings,t}:{rows:Row[];zoomed:boolean;line:boolean;goal:boolean;meet:boolean;settings:boolean;t:Say}){
 const L=54,R=560,T=16,B=300,xr=zoomed?[0,cat.xMax]:[-10,10],yr=zoomed?[0,cat.yMax]:[-10,10],X=(v:number)=>L+(R-L)*(v-xr[0])/(xr[1]-xr[0]),Y=(v:number)=>B-(B-T)*(v-yr[0])/(yr[1]-yr[0])
 const xs=zoomed?[0,10,20,30,40,50]:[-10,-5,0,5,10],ys=zoomed?[0,200,400,600,800,1000,1200,1400]:[-10,-5,0,5,10]
 return <div className="actw-calc" role="img" aria-label={`Desmos. ${rows.map(r=>r.text+(r.value?` = ${r.value}`:'')).join('. ')}${meet?`. (${catGoalDay}, ${cat.goal})`:''}`}>
  <div className="actw-bar"><b>desmos</b><span className={settings?'actw-wrench actw-wrench-on':'actw-wrench'}>🔧</span></div>
  <ol className="actw-rows">{[...rows,{text:''}].slice(0,4).map((r:Row,i)=><li key={i+r.text} className={r.text?'':'actw-empty'}><span className="actw-n">{i+1}</span><span className="actw-dot" style={{background:r.color??'transparent'}}/><span className="actw-tex">{r.text&&<Typing text={r.text}/>}</span>{r.value&&<strong className="actw-val">= {r.value}</strong>}</li>)}</ol>
  {settings&&<p className="actw-set"><b>{t(W.window)}</b> <span>0 ≤ x ≤ {cat.xMax}</span> <span>0 ≤ y ≤ {cat.yMax}</span></p>}
  <svg viewBox="0 0 580 330" aria-hidden="true"><rect width="580" height="330" fill="#fff"/>
   {xs.map(v=><g key={v}><path d={`M ${X(v)} ${T} V ${B}`} stroke="#dcdcdc"/><text x={X(v)} y={B+22} textAnchor="middle" className="actw-tick">{v}</text></g>)}{ys.map(v=><g key={v}><path d={`M ${L} ${Y(v)} H ${R}`} stroke="#dcdcdc"/><text x={L-7} y={Y(v)+5} textAnchor="end" className="actw-tick">{v}</text></g>)}
   <path d={`M ${X(0)} ${T} V ${B} M ${L} ${Y(0)} H ${R}`} stroke="#333" strokeWidth="2"/>
   {zoomed&&line&&<path className="actw-draw" pathLength="1" d={`M ${X(0)} ${Y(cat.start)} L ${X(cat.xMax)} ${Y(catAt(cat.xMax))}`} stroke={red} strokeWidth="4" fill="none"/>}
   {zoomed&&goal&&<path className="actw-draw" pathLength="1" d={`M ${X(0)} ${Y(cat.goal)} H ${X(cat.xMax)}`} stroke={blue} strokeWidth="4" fill="none"/>}
   {meet&&<g><path d={`M ${X(catGoalDay)} ${Y(cat.goal)} V ${B}`} stroke="#7b3fb3" strokeWidth="2.5" strokeDasharray="6 5"/><circle cx={X(catGoalDay)} cy={Y(cat.goal)} r="8" fill="#333" stroke="#fff" strokeWidth="3"/><circle cx={X(catGoalDay)} cy={Y(cat.goal)} r="15" className="acttank-ring"/><rect x={X(catGoalDay)-128} y={Y(cat.goal)-50} width="116" height="34" rx="6" fill="#fff" stroke="#333"/><text x={X(catGoalDay)-70} y={Y(cat.goal)-26} textAnchor="middle" className="actw-pt">({catGoalDay}, {cat.goal})</text></g>}
  </svg></div>
}

/** stage 0 build the equation · 1 question a · 2 question b · 3 a quick check. at = lines finished in this stage. */
export function Wrapup({t,done,onCheck,onBack,onNext}:{t:Say;done:boolean;onCheck:()=>void;onBack:()=>void;onNext:()=>void}){
 const [stage,setStage]=useState(0),[at,setAt]=useState(0),[seen,setSeen]=useState(done?3:0),top=useRef<HTMLDivElement>(null)
 useEffect(()=>{top.current?.scrollIntoView({block:'nearest'})},[stage])
 const open=(n:number)=>{setStage(n);setAt(0);setSeen(v=>Math.max(v,n))}
 const past=(s:number,line:number)=>stage>s||stage===s&&at>=line,lines=stage===0?buildLines:stage===1?aLines:bLines,finished=stage<3&&at>=lines.length
 const rows:Row[]=[...(past(0,4)?[{text:'y = 150 + 25x',color:red}]:[]),...(past(1,2)?[{text:'150 + 25(27)',value:past(1,3)?String(catAt(cat.days)):undefined}]:[]),...(past(2,2)?[{text:'y = 1000',color:blue}]:[])]
 const mark=(k?:string)=>k==='start'&&past(0,1)||k==='rate'&&past(0,2)?`actl-mark actl-mark-${k}`:undefined
 return <div className="actl actp" ref={top} data-no-translate><header className="actl-head"><h2>{t(W.title)}</h2></header><div className="actl-grid actl-grid-wide">
  <section className="act-paper actl-left"><p className="actl-problem"><span aria-hidden="true">🐱 </span>{catProblem.map((g,i)=><span key={i}><span className={mark(g.tag)}>{t(g.t)}</span> </span>)}</p>
   {stage>=1&&stage<3&&<h3 className="actw-q">{t(stage===1?W.qa:W.qb)}</h3>}
   {stage<3&&<StepLines key={stage} lines={lines.map(t)} next={t(C.next)} all={seen>stage} onLine={i=>setAt(i+1)}/>}
   {finished&&stage>0&&<p className="actw-answer" role="status">{stage===1?<>{catAt(cat.days)} {t(W.followers)}</>:<>{catGoalDay} {t(W.days)}</>}</p>}
   {stage===3&&<QuickCheck q={wrapCheck} done={done} onDone={onCheck} t={t}/>}
   <div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>stage?open(stage-1):onBack()}>← {t(C.back)}</button>
    {finished&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>open(stage+1)}>{t(stage===0?W.toA:stage===1?W.toB:W.toCheck)}</button>}
    {stage===3&&done&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={onNext}>{t(C.next)}</button>}</div></section>
  <aside className="actl-right"><Calculator rows={rows} zoomed={past(0,5)} line={past(0,4)} goal={past(2,2)} meet={past(2,3)} settings={stage===0&&at>=5} t={t}/></aside></div></div>
}

/** "You are now entering the practice": what the next section is and how to win it. */
export function Splash({t,onStart,onWord,onBack}:{t:Say;onStart:()=>void;onWord:()=>void;onBack:()=>void}){
 return <section className="actw-splash" data-no-translate><h2>{t(S.title)}</h2>
  <p className="actw-types">{t(S.types)}</p><ol>{day1Types.map((x,i)=><li key={x} style={{animationDelay:`${.3+i*.18}s`}}><b>{i+1}</b>{t(x)}</li>)}</ol>
  <p className="actw-goal"><span>{t(S.goal)}</span><span className="act-goal-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/></span><span>{t(S.star)}</span><GoldStar/></p>
  <p className="actw-mission">{t(S.all)}</p><ul><li>{t(S.miss)}</li><li>{t(S.act)}</li></ul>
  <div className="act-actions"><button type="button" className="act-btn" onClick={onBack}>← {t(C.back)}</button><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onStart}>{t(S.start)}</button></div>
  <button type="button" className="actw-word" onClick={onWord}>{t(S.word)}</button></section>
}
