'use client'
import {useEffect,useRef,useState} from 'react'
import {checkDayWord} from '@/lib/act-day-word'
import {guidedKinds,idKinds,idQuestion,lessonCopy as C,skillCodeWidget,skillPassPercent,skillSet,type IdQuestion} from '@/lib/act-training-day1-lesson'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {BlueStar,GoldStar} from '../act-review/ActMarks'
import HoopRound from '../act-training/HoopRound'
import type {LessonProps} from '../act-training/Training'
import {Splash,Wrapup} from './Wrapup'
import {CountX,Meet,Rates,Starts,Stories,freshOpening,type OpeningState} from './Opening'

/** Training Day 1 lesson ("The Playbook"). Opening rewritten by teacher request Dec 29 2026 (Opening.tsx):
 *  0 meet y = 40 + 10x · 1 change the starting amount · 2 change the rate, with the graph · 3 linear problems all around ·
 *  4 spot the parts, 3 in a row · 5 basketball, 1 minute · 6 wrap-up: a full problem in Desmos · 7 "entering the practice", then ACT practice.
 *  Extra, opened from 7 with the teacher's word: 8 two guided problems · 9 Skill Practice (10 questions, 70%) · 10 basketball, back to 7. */
export type LessonState=OpeningState&{v:4;slide:number
 /** Seconds of basketball left: [after Spot the parts, after Skill Practice]. One minute each, never refilled. */hoop:[number,number]
 id:{seed:number;n:number;streak:number;pick:number;checked:boolean;hint:boolean;done:boolean}
 guided:{p:number;part:number;pick:number;checked:boolean;misses:number}
 code:boolean;skill:{seed:number;i:number;pick:number;checked:boolean;right:number;sets:number;best:number;passed:boolean}}
export const freshLesson=(seed:number):LessonState=>({v:4,slide:0,hoop:[60,60],...freshOpening(),id:{seed,n:0,streak:0,pick:-1,checked:false,hint:false,done:false},guided:{p:0,part:0,pick:-1,checked:false,misses:0},code:false,skill:{seed:seed+11,i:0,pick:-1,checked:false,right:0,sets:0,best:-1,passed:false}})
/** Work saved before the Dec 29 rewrite has the old slide numbers: 3 spot, 4 basketball, 5 build the equation. */
export function upgradeLesson(v:unknown):LessonState{
 const l=v as Omit<LessonState,'v'>&{v?:number};if(l.v===4)return l as LessonState
 // Dec 30: the wrap-up and the splash screen came in as 6 and 7 (v3); then slide 1 got the y, b, m, x buttons and basketball became one minute only (v4)
 if(l.v===2||l.v===3){const slide=l.v===3||l.slide<6?l.slide:l.slide+2;return {...l,v:4,slide,meet:slide>0?5:Math.min(1,l.meet),hoop:[slide>5?0:60,slide>10?0:60]}}
 const old=l;return {...freshLesson(old.id.seed),meet:old.slide<3?0:5,id:old.id,guided:old.guided,code:old.code,skill:old.skill,slide:old.slide<3?0:old.slide<6?old.slide+1:old.slide+2}
}
/** Lines for the completion record. */
export function lessonDetails(v:unknown):string[]{if(!(v as LessonState|undefined)?.skill)return[];const l=upgradeLesson(v);return [l.slide<8?`Lesson slide reached: ${l.slide+1} of 8`:'Lesson: extra Skill Practice',l.skill.best>=0?`Skill Practice best: ${l.skill.best}/10 (${l.skill.passed?'passed':'not passed yet'}) · sets tried: ${l.skill.sets}`:'Skill Practice not started']}

function Problem({q,mark,show}:{q:IdQuestion;mark:boolean;show:(s:string)=>string}){
 return <p className="actl-problem">{q.segs.map((g,i)=><span key={i} className={mark&&g.tag===q.tag?`actl-mark actl-mark-${g.tag}`:undefined}>{show(g.t)}</span>)}</p>
}

export default function Lesson({value,onChange,name,hour,show,onFinish}:LessonProps){
 const l=upgradeLesson(value),set=(patch:Partial<LessonState>)=>onChange({...l,...patch})
 const {translate}=useWidgetLanguage() // the opening slides turn page translation off and translate whole lines themselves
 const [code,setCode]=useState(''),[codeBad,setCodeBad]=useState(false),lessonTop=useRef<HTMLDivElement>(null)
 useEffect(()=>{lessonTop.current?.scrollIntoView({block:'nearest'})},[l.slide])
 const go=(slide:number)=>set({slide}),hoop=l.hoop,[round,setRound]=useState<{slide:number;seconds:number}|null>(null)
 /** Opens a basketball round with the seconds that are left. */
 const play=(slide:5|10)=>{setRound({slide,seconds:hoop[slide===5?0:1]});go(slide)}
 const spend=(k:0|1)=>(left:number)=>set({hoop:k?[hoop[0],left]:[left,hoop[1]]})

 // ----- slides -----
 const opened={l,set,t:translate,go,slide:l.slide}
 if(l.slide===0)return <Meet {...opened}/>
 if(l.slide===1)return <Starts {...opened}/>
 if(l.slide===2)return <Rates {...opened}/>
 if(l.slide===3)return (l.counted??l.storyDone.length>0)?<Stories {...opened}/>:<CountX {...opened}/>

 if(l.slide===4){const id=l.id,q=idQuestion(idKinds[id.n%idKinds.length],id.seed*13+id.n),right=id.checked&&id.pick===q.answer
  const check=()=>{const ok=id.pick===q.answer,streak=ok?(id.hint?id.streak:id.streak+1):0;set({id:{...id,checked:true,streak,done:id.done||streak>=3}})}
  return <div className="actl" ref={lessonTop}><header className="actl-head"><h2>{show(C.idTitle)}</h2><p>{show(C.idHelp)}</p><span className="act-run" aria-label={`${Math.min(3,id.streak)} / 3`}>{id.done?<GoldStar n={1} pop/>:[0,1,2].map(i=><BlueStar key={i} on={i<id.streak}/>)}</span></header>
   <section className="act-paper actl-card"><Problem q={q} mark={id.hint||id.checked} show={show}/><h3 className="actl-ask actl-ask-big">{show(q.ask)}</h3>
    <div className="actl-choices" role="radiogroup" aria-label={show(q.ask)}>{q.choices.map((c,i)=><button key={q.id+i} type="button" role="radio" aria-checked={id.pick===i} disabled={id.checked} className={`actl-choice ${id.checked?(i===q.answer?'actl-right':i===id.pick?'actl-wrong':''):''}`} onClick={()=>set({id:{...id,pick:i}})}><b>{'ABCD'[i]}</b>{show(c)}</button>)}</div>
    {!id.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={id.pick<0} onClick={check}>{show(C.check)}</button>{!id.hint&&<button type="button" className="act-btn" onClick={()=>set({id:{...id,hint:true}})}>{show(C.hint)}</button>}{id.hint&&<span className="act-note">{show(C.hintNote)}</span>}</div>
     :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p>{right&&id.hint&&<p className="act-note">{show(C.hintNote)}</p>}
      <div className="act-actions">{id.done?<><button type="button" className={`act-btn act-btn-big ${hoop[0]>0?'act-btn-go':''}`} disabled={hoop[0]<=0} onClick={()=>play(5)}>🏀 {show(hoop[0]>0?C.ball:C.ballUsed)}</button>{hoop[0]<=0&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(6)}>{show(C.next)}</button>}</>:<button type="button" className="act-btn act-btn-go" onClick={()=>set({id:{...id,n:id.n+1,pick:-1,checked:false,hint:false}})}>{show(C.nextQ)}</button>}</div></div>}
   </section></div>}

 // Sections start without a Back button (teacher, Dec 30): no way back into the shoot-around.
 if(l.slide===5)return <div className="actl" ref={lessonTop}>{hoop[0]>0||round?.slide===5?<HoopRound seconds={round?.slide===5?round.seconds:hoop[0]} title={C.ball} help={C.ballHelp} show={show} onLeft={spend(0)} onDone={()=>go(6)}/>:<section className="act-paper actl-card"><h2>{show(C.ballUsed)}</h2><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(6)}>{show(C.next)}</button></section>}</div>

 if(l.slide===6)return <Wrapup t={translate} done={l.quick.includes('wrap')} onCheck={()=>set({quick:[...l.quick,'wrap']})} onNext={()=>go(7)}/>
 if(l.slide===7)return <Splash t={translate} onStart={onFinish} onWord={()=>go(8)}/>

 if(l.slide===8){const g=l.guided,q=idQuestion(guidedKinds[g.part],l.id.seed*7+500+g.p*41),right=g.checked&&g.pick===q.answer,lastPart=g.part===guidedKinds.length-1,lastProblem=g.p===1
  const done=[...Array(g.part)].map((_,k)=>{const pq=idQuestion(guidedKinds[k],l.id.seed*7+500+g.p*41);return {ask:pq.ask,ans:pq.choices[pq.answer]}})
  return <div className="actl" ref={lessonTop}><header className="actl-head"><h2>{show(C.guided)} · {show(C.problem)} {g.p+1}/2</h2><p>{show(C.guidedHelp)}</p></header>
   <section className="act-paper actl-card"><Problem q={q} mark={g.checked||g.misses>0} show={show}/>
    {done.length>0&&<ol className="actl-done">{done.map((d,k)=><li key={k}><span>{show(d.ask)}</span> <b>{show(d.ans)}</b></li>)}</ol>}
    <h3 className="actl-ask"><span className="actl-num">{g.part+1}</span> {show(q.ask)}</h3>
    <div className="actl-choices" role="radiogroup" aria-label={show(q.ask)}>{q.choices.map((c,i)=><button key={q.id+i} type="button" role="radio" aria-checked={g.pick===i} disabled={g.checked} className={`actl-choice ${g.checked?(i===q.answer?'actl-right':i===g.pick?'actl-wrong':''):''}`} onClick={()=>set({guided:{...g,pick:i}})}><b>{'ABCD'[i]}</b>{show(c)}</button>)}</div>
    {!g.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={g.pick<0} onClick={()=>set({guided:{...g,checked:true,misses:g.misses+Number(g.pick!==q.answer)}})}>{show(C.check)}</button></div>
     :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p><div className="act-actions">
      {!right?<button type="button" className="act-btn act-btn-go" onClick={()=>set({guided:{...g,pick:-1,checked:false}})}>{show(C.tryAgain)}</button>
       :!lastPart?<button type="button" className="act-btn act-btn-go" onClick={()=>set({guided:{...g,part:g.part+1,pick:-1,checked:false,misses:0}})}>{show(C.next)}</button>
       :!lastProblem?<button type="button" className="act-btn act-btn-go" onClick={()=>set({guided:{p:1,part:0,pick:-1,checked:false,misses:0}})}>{show(C.problem)} 2</button>
       :<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(9)}>{show(C.skill)}</button>}</div></div>}
   </section><div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>go(7)}>{show(C.back)}</button></div></div>}

 if(l.slide===9){const k=l.skill
  if(!l.code)return <div className="actl" ref={lessonTop}><section className="act-paper actl-card actl-code"><h2>{show(C.skill)}</h2><p>{show(C.skillRule)}</p><p>{show(C.codeHelp)}</p>
   <form onSubmit={e=>{e.preventDefault();if(checkDayWord(code,hour,skillCodeWidget)){setCodeBad(false);set({code:true,skill:{...k,sets:Math.max(1,k.sets)}})}else setCodeBad(true)}}><label>{show(C.codeLabel)}<input value={code} onChange={e=>setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} data-no-translate/></label><button type="submit" className="act-btn act-btn-go">{show(C.codeGo)}</button></form>
   {codeBad&&<p className="act-notice" role="alert">{show(C.codeBad)}</p>}</section><div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>go(8)}>{show(C.back)}</button></div></div>
  const qs=skillSet(k.seed)
  if(k.i>=qs.length){const pct=k.right*10,pass=pct>=skillPassPercent
   return <div className="actl" ref={lessonTop}><section className={`act-paper actl-card actl-result ${pass?'actl-pass':''}`}><h2>{show(C.skill)}</h2><p className="actl-score"><b data-no-translate>{k.right}/10</b> · <span data-no-translate>{pct}%</span></p><p>{show(pass?C.passed:C.notPassed)}</p>
    <div className="act-actions">{pass?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>hoop[1]>0?play(10):go(7)}>{hoop[1]>0?<>🏀 {show(C.ball)}</>:show(C.next)}</button>:<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>set({skill:{...k,seed:k.seed+101,i:0,pick:-1,checked:false,right:0,sets:k.sets+1}})}>{show(C.repeat)}</button>}</div></section></div>}
  const q=qs[k.i],right=k.checked&&k.pick===q.answer
  return <div className="actl" ref={lessonTop}><header className="actl-head"><h2>{show(C.skill)} · <span data-no-translate>{k.i+1}/10</span></h2><p>{show(C.skillRule)}</p><span className="act-note" data-no-translate>✓ {k.right}</span></header>
   <section className="act-paper actl-card"><Problem q={q} mark={k.checked} show={show}/><h3 className="actl-ask">{show(q.ask)}</h3>
    <div className="actl-choices" role="radiogroup" aria-label={show(q.ask)}>{q.choices.map((c,i)=><button key={q.id+i} type="button" role="radio" aria-checked={k.pick===i} disabled={k.checked} className={`actl-choice ${k.checked?(i===q.answer?'actl-right':i===k.pick?'actl-wrong':''):''}`} onClick={()=>set({skill:{...k,pick:i}})}><b>{'ABCD'[i]}</b>{show(c)}</button>)}</div>
    {!k.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={k.pick<0} onClick={()=>{const ok=k.pick===q.answer,r=k.right+Number(ok),last=k.i===qs.length-1,pass=r*10>=skillPassPercent;set({skill:{...k,checked:true,right:r,...(last?{best:Math.max(k.best,r),passed:k.passed||pass}:{})}})}}>{show(C.check)}</button></div>
     :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p><div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={()=>set({skill:{...k,i:k.i+1,pick:-1,checked:false}})}>{show(C.next)}</button></div></div>}
   </section></div>}

 // slide 10: second basketball round, then the practice splash screen
 return <div className="actl" ref={lessonTop}>{l.skill.passed&&(hoop[1]>0||round?.slide===10)?<HoopRound seconds={round?.slide===10?round.seconds:hoop[1]} title={C.ball} help={C.ballHelp} show={show} onLeft={spend(1)} onDone={()=>go(7)}/>:<section className="act-paper actl-card"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(7)}>{show(C.next)}</button></section>}<p className="act-muted" data-no-translate>{name}</p></div>
}
