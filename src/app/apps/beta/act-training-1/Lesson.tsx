'use client'
import {useEffect,useRef,useState} from 'react'
import {checkGoWord} from '@/lib/a2-go-word'
import {findButtons,formulaExamples,guidedKinds,idKinds,idQuestion,lessonCopy as C,lessonSteps,levelLines,rateButtons,skillCodeWidget,skillPassPercent,skillSet,startButtons,zeroAka,type IdQuestion} from '@/lib/act-training-day1-lesson'
import {BlueStar,GoldStar} from '../act-review/ActMarks'
import TankScene,{type TankLine,type TankSpot} from '../act-training/TankScene'
import HoopRound from '../act-training/HoopRound'
import type {LessonProps} from '../act-training/Training'

/** Training Day 1 lesson ("The Playbook"), teacher design Dec 19 2026:
 *  0 what are you finding · 1 starting amount (tank 100/30/empty) · 2 rate (fill at 10/20/50 with the graph) ·
 *  3 spot the parts, 3 in a row · 4 basketball, 1 minute · 5 build the equation (3 animated tank examples) ·
 *  6 two guided warm-up problems · 7 Skill Practice (teacher word, 10 questions, 70%) · 8 basketball, then ACT practice. */
export type LessonState={slide:number;found:number[];starts:number[];vol:number;rates:number[]
 id:{seed:number;n:number;streak:number;pick:number;checked:boolean;hint:boolean;done:boolean}
 examples:number[];guided:{p:number;part:number;pick:number;checked:boolean;misses:number}
 code:boolean;skill:{seed:number;i:number;pick:number;checked:boolean;right:number;sets:number;best:number;passed:boolean}}
export const freshLesson=(seed:number):LessonState=>({slide:0,found:[],starts:[],vol:60,rates:[],id:{seed,n:0,streak:0,pick:-1,checked:false,hint:false,done:false},examples:[],guided:{p:0,part:0,pick:-1,checked:false,misses:0},code:false,skill:{seed:seed+11,i:0,pick:-1,checked:false,right:0,sets:0,best:-1,passed:false}})
/** Lines for the completion record. */
export function lessonDetails(v:unknown):string[]{const l=v as LessonState|undefined;if(!l?.skill)return[];return [`Lesson slide reached: ${l.slide+1} of 9`,l.skill.best>=0?`Skill Practice best: ${l.skill.best}/10 (${l.skill.passed?'passed':'not passed yet'}) · sets tried: ${l.skill.sets}`:'Skill Practice not started']}

const rateColor:Record<number,string>={10:'#1f5fc4',20:'#d9731a',50:'#1f9d55'},exColor=['#1f5fc4','#d9731a','#7b3fb3']
type Run={kind:'vol';from:number;to:number;began:number;dur:number}|{kind:'rate';start:number;rate:number;tMax:number;began:number;msPerMin:number;cap:number;key:number;frozen?:boolean}
const reduced=()=>typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function Typed({text}:{text:string}){
 const [n,setN]=useState(0)
 useEffect(()=>{if(reduced()){queueMicrotask(()=>setN(text.length));return}let i=0;const id=window.setInterval(()=>{i+=1;setN(i);if(i>=text.length)window.clearInterval(id)},26);return()=>window.clearInterval(id)},[text])
 return <span className="actl-typed" aria-label={text}><span aria-hidden="true">{text.slice(0,n)}</span>{n<text.length&&<span className="actl-caret" aria-hidden="true"/>}</span>
}
function Steps({upto,show,typedLast=true,compact=false}:{upto:number;show:(s:string)=>string;typedLast?:boolean;compact?:boolean}){
 return <ol className={`actl-steps ${compact?'actl-steps-compact':''}`}>{lessonSteps.slice(0,upto+1).map((st,i)=>{const current=i===upto
  return <li key={st.n} className={current?'actl-current':'actl-faded'}><span className="actl-num">{st.n}</span><div><strong>{current&&typedLast?<Typed key={show(st.title)} text={show(st.title)}/>:show(st.title)}</strong>{(current||!compact)&&<p className="actl-aka">{show(st.aka)}</p>}</div></li>})}</ol>
}
function Problem({q,mark,show}:{q:IdQuestion;mark:boolean;show:(s:string)=>string}){
 return <p className="actl-problem">{q.segs.map((g,i)=><span key={i} className={mark&&g.tag===q.tag?`actl-mark actl-mark-${g.tag}`:undefined}>{show(g.t)}</span>)}</p>
}

export default function Lesson({value,onChange,name,hour,show,onFinish}:LessonProps){
 const l=value as LessonState,set=(patch:Partial<LessonState>)=>onChange({...l,...patch})
 const [run,setRun]=useState<Run|null>(null),[tick,setTick]=useState(0),[spot,setSpot]=useState<TankSpot>(null),[active,setActive]=useState<{ex:number;at:number}|null>(null),[code,setCode]=useState(''),[codeBad,setCodeBad]=useState(false)
 const lessonTop=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(!run||(run.kind==='rate'&&run.frozen))return;let f=0;const loop=()=>{setTick(performance.now());f=requestAnimationFrame(loop)};f=requestAnimationFrame(loop);return()=>cancelAnimationFrame(f)},[run])
 useEffect(()=>{lessonTop.current?.scrollIntoView({block:'nearest'})},[l.slide])
 // step 4: build the equation for ~1.8 s, then run the tank
 useEffect(()=>{if(!active)return;const ex=formulaExamples[active.ex],full=ex.rate>0?(100-ex.start)/ex.rate:ex.start/-ex.rate,id=window.setTimeout(()=>setRun({kind:'rate',start:ex.start,rate:ex.rate,tMax:Math.min(20,full),began:performance.now(),msPerMin:reduced()?0:320,cap:100,key:active.ex}),reduced()?0:1900);return()=>window.clearTimeout(id)},[active])
 const now=tick
 let vol=l.vol,mins:number|undefined,inRate=0,outRate=0,live:TankLine|null=null,runDone=false
 if(run?.kind==='vol'){const f=run.dur?Math.min(1,(now-run.began)/run.dur):1;vol=run.from+(run.to-run.from)*Math.max(0,f);if(f<1){if(run.to>run.from)inRate=1;else outRate=1}else runDone=true}
 if(run?.kind==='rate'){const t=run.msPerMin&&!run.frozen?Math.max(0,Math.min(run.tMax,(now-run.began)/run.msPerMin)):run.tMax;vol=run.start+run.rate*t;mins=t;if(t<run.tMax){if(run.rate>0)inRate=run.rate;else outRate=-run.rate}else runDone=true;live={start:run.start,rate:run.rate,tEnd:t,color:l.slide===2?rateColor[run.rate]:exColor[run.key],live:true}}
 useEffect(()=>{if(!run||!runDone||(run.kind==='rate'&&run.frozen))return;queueMicrotask(()=>{if(run.kind==='vol'){onChange({...l,vol:run.to});setRun(null);return}setRun({...run,frozen:true});if(l.slide===2){if(!l.rates.includes(run.rate))onChange({...l,rates:[...l.rates,run.rate]})}else if(!l.examples.includes(run.key))onChange({...l,examples:[...l.examples,run.key]})})},[run,runDone,l,onChange])
 const go=(slide:number)=>{setRun(null);setSpot(null);setActive(null);set({slide})}
 const nav=(ok:boolean,next=l.slide+1)=><div className="act-actions actl-nav">{l.slide>0&&<button type="button" className="act-btn" onClick={()=>go(l.slide-1)}>{show(C.back)}</button>}<button type="button" className="act-btn act-btn-go act-btn-big" disabled={!ok} onClick={()=>go(next)}>{show(C.next)}</button>{!ok&&<span className="act-note">{show(C.tryAll)}</span>}</div>
 const word=(w:string)=>show(w),lessonHead=<header className="actl-head"><h2>{show(C.playbook)}</h2><p>{show(C.defense)}</p></header>

 // ----- slides -----
 if(l.slide===0)return <div className="actl" ref={lessonTop}>{lessonHead}<div className="actl-grid"><section className="act-paper actl-left"><Steps upto={0} show={show}/>
   <div className="actl-buttons">{findButtons.map((b,i)=><button key={i} type="button" className={`act-btn ${spot===b.spot?'act-btn-court':''}`} aria-pressed={spot===b.spot} onClick={()=>{setSpot(b.spot);if(!l.found.includes(i))set({found:[...l.found,i]})}}>{show(b.label)}</button>)}</div>
   {spot&&<p className="actl-unit" role="status">{show(findButtons.find(b=>b.spot===spot)!.unit)}</p>}{nav(l.found.length>=3)}</section>
  <aside className="actl-right"><TankScene volume={60} capacity={100} inRate={spot==='rate'?10:0} minutes={6} spot={spot} word={word}/></aside></div></div>

 if(l.slide===1)return <div className="actl" ref={lessonTop}>{lessonHead}<div className="actl-grid"><section className="act-paper actl-left"><Steps upto={1} show={show}/>
   <div className="actl-buttons">{startButtons.map((b,i)=><button key={i} type="button" className="act-btn" aria-pressed={l.starts.includes(b.gal)} onClick={()=>{setRun({kind:'vol',from:vol,to:b.gal,began:performance.now(),dur:reduced()?0:1300});if(!l.starts.includes(b.gal))set({starts:[...l.starts,b.gal]})}}>{show(b.label)}</button>)}</div>{nav(l.starts.length>=3)}</section>
  <aside className="actl-right"><TankScene volume={vol} capacity={100} inRate={inRate?25:0} outRate={outRate?25:0} note={!run&&l.vol===0?show(zeroAka):undefined} word={word}/></aside></div></div>

 if(l.slide===2){const lines:TankLine[]=[...l.rates.filter(r=>!(run?.kind==='rate'&&run.rate===r)).map(r=>({start:0,rate:r,tEnd:10,color:rateColor[r]})),...(live?[live]:[])]
  return <div className="actl" ref={lessonTop}>{lessonHead}<div className="actl-grid actl-grid-wide"><section className="act-paper actl-left"><Steps upto={2} show={show}/>
   <div className="actl-buttons">{rateButtons.map(b=><button key={b.rate} type="button" className="act-btn" style={{borderColor:rateColor[b.rate]}} aria-pressed={l.rates.includes(b.rate)} disabled={run?.kind==='rate'&&!run.frozen} onClick={()=>setRun({kind:'rate',start:0,rate:b.rate,tMax:10,began:performance.now(),msPerMin:reduced()?0:450,cap:500,key:b.rate})}><span className="actl-swatch" style={{background:rateColor[b.rate]}}/>{show(b.label)}</button>)}</div>{nav(l.rates.length>=3)}</section>
  <aside className="actl-right"><TankScene volume={run?.kind==='rate'?vol:0} capacity={500} inRate={inRate} minutes={mins??0} graph={{xMax:10,lines}} word={word}/></aside></div></div>}

 if(l.slide===3){const id=l.id,q=idQuestion(idKinds[id.n%idKinds.length],id.seed*13+id.n),right=id.checked&&id.pick===q.answer
  const check=()=>{const ok=id.pick===q.answer,streak=ok?(id.hint?id.streak:id.streak+1):0;set({id:{...id,checked:true,streak,done:id.done||streak>=3}})}
  return <div className="actl" ref={lessonTop}><header className="actl-head"><h2>{show(C.idTitle)}</h2><p>{show(C.idHelp)}</p><span className="act-run" aria-label={`${Math.min(3,id.streak)} / 3`}>{id.done?<GoldStar n={1} pop/>:[0,1,2].map(i=><BlueStar key={i} on={i<id.streak}/>)}</span></header>
   <section className="act-paper actl-card"><Problem q={q} mark={id.hint||id.checked} show={show}/><h3 className="actl-ask">{show(q.ask)}</h3>
    <div className="actl-choices" role="radiogroup" aria-label={show(q.ask)}>{q.choices.map((c,i)=><button key={q.id+i} type="button" role="radio" aria-checked={id.pick===i} disabled={id.checked} className={`actl-choice ${id.checked?(i===q.answer?'actl-right':i===id.pick?'actl-wrong':''):''}`} onClick={()=>set({id:{...id,pick:i}})}><b>{'ABCD'[i]}</b>{show(c)}</button>)}</div>
    {!id.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={id.pick<0} onClick={check}>{show(C.check)}</button>{!id.hint&&<button type="button" className="act-btn" onClick={()=>set({id:{...id,hint:true}})}>{show(C.hint)}</button>}{id.hint&&<span className="act-note">{show(C.hintNote)}</span>}</div>
     :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p>{right&&id.hint&&<p className="act-note">{show(C.hintNote)}</p>}
      <div className="act-actions">{id.done?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(4)}>🏀 {show(C.ball)}</button>:<button type="button" className="act-btn act-btn-go" onClick={()=>set({id:{...id,n:id.n+1,pick:-1,checked:false,hint:false}})}>{show(C.nextQ)}</button>}</div></div>}
   </section><div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>go(2)}>{show(C.back)}</button></div></div>}

 if(l.slide===4)return <div className="actl" ref={lessonTop}><HoopRound seconds={60} title={C.ball} help={C.ballHelp} show={show} onDone={()=>go(5)}/></div>

 if(l.slide===5){const ex=active?formulaExamples[active.ex]:null,lines:TankLine[]=[...l.examples.filter(k=>!(run?.kind==='rate'&&run.key===k)).map(k=>{const e=formulaExamples[k];return {start:e.start,rate:e.rate,tEnd:Math.min(20,e.rate>0?(100-e.start)/e.rate:e.start/-e.rate),color:exColor[k]}}),...(live?[live]:[])]
  return <div className="actl" ref={lessonTop}><header className="actl-head"><h2>{show(C.formula)}</h2><p>{show(C.watch)}</p></header><div className="actl-grid actl-grid-wide"><section className="act-paper actl-left"><Steps upto={3} show={show} compact/>
   <p className="actl-formula"><span className="actl-f-find">{show('What you are finding')}</span> = <span className="actl-f-start">{show('starting amount')}</span> + <span className="actl-f-rate">{show('rate')}</span> × <span className="actl-f-x">{show('how many')}</span></p>
   <div className="actl-buttons">{formulaExamples.map((e,k)=><button key={k} type="button" className="act-btn" style={{borderColor:exColor[k]}} aria-pressed={active?.ex===k} disabled={run?.kind==='rate'&&!run.frozen} onClick={()=>{setRun(null);setActive({ex:k,at:Date.now()})}}><span className="actl-swatch" style={{background:exColor[k]}}/>{show(e.label)}</button>)}</div>
   {ex&&active&&<div className="actl-pop" key={active.at} role="status"><p>{show(ex.pop)}</p><p className="actl-build" aria-label={`${show(C.amountLabel)} = ${ex.start} ${ex.rate<0?'−':'+'} ${Math.abs(ex.rate)}x`}><span className="actl-f-find">{show(C.amountLabel)}</span><span>=</span><span className="actl-f-start">{ex.start}</span><span>{ex.rate<0?'−':'+'}</span><span className="actl-f-rate">{Math.abs(ex.rate)}</span><span className="actl-f-x">x</span></p></div>}
   {nav(l.examples.length>=3)}</section>
  <aside className="actl-right"><TankScene volume={run?.kind==='rate'?vol:ex?ex.start:0} capacity={100} inRate={inRate} outRate={outRate} minutes={mins??0} graph={{xMax:20,lines}} levels={levelLines} word={word}/></aside></div></div>}

 if(l.slide===6){const g=l.guided,q=idQuestion(guidedKinds[g.part],l.id.seed*7+500+g.p*41),right=g.checked&&g.pick===q.answer,lastPart=g.part===guidedKinds.length-1,lastProblem=g.p===1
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
       :<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(7)}>{show(C.skill)}</button>}</div></div>}
   </section><div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>go(5)}>{show(C.back)}</button></div></div>}

 if(l.slide===7){const k=l.skill
  if(!l.code)return <div className="actl" ref={lessonTop}><section className="act-paper actl-card actl-code"><h2>{show(C.skill)}</h2><p>{show(C.skillRule)}</p><p>{show(C.codeHelp)}</p>
   <form onSubmit={e=>{e.preventDefault();if(checkGoWord(code,hour,skillCodeWidget)){setCodeBad(false);set({code:true,skill:{...k,sets:Math.max(1,k.sets)}})}else setCodeBad(true)}}><label>{show(C.codeLabel)}<input value={code} onChange={e=>setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} data-no-translate/></label><button type="submit" className="act-btn act-btn-go">{show(C.codeGo)}</button></form>
   {codeBad&&<p className="act-notice" role="alert">{show(C.codeBad)}</p>}</section><div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>go(6)}>{show(C.back)}</button></div></div>
  const qs=skillSet(k.seed)
  if(k.i>=qs.length){const pct=k.right*10,pass=pct>=skillPassPercent
   return <div className="actl" ref={lessonTop}><section className={`act-paper actl-card actl-result ${pass?'actl-pass':''}`}><h2>{show(C.skill)}</h2><p className="actl-score"><b data-no-translate>{k.right}/10</b> · <span data-no-translate>{pct}%</span></p><p>{show(pass?C.passed:C.notPassed)}</p>
    <div className="act-actions">{pass?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(8)}>🏀 {show(C.ball)}</button>:<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>set({skill:{...k,seed:k.seed+101,i:0,pick:-1,checked:false,right:0,sets:k.sets+1}})}>{show(C.repeat)}</button>}</div></section></div>}
  const q=qs[k.i],right=k.checked&&k.pick===q.answer
  return <div className="actl" ref={lessonTop}><header className="actl-head"><h2>{show(C.skill)} · <span data-no-translate>{k.i+1}/10</span></h2><p>{show(C.skillRule)}</p><span className="act-note" data-no-translate>✓ {k.right}</span></header>
   <section className="act-paper actl-card"><Problem q={q} mark={k.checked} show={show}/><h3 className="actl-ask">{show(q.ask)}</h3>
    <div className="actl-choices" role="radiogroup" aria-label={show(q.ask)}>{q.choices.map((c,i)=><button key={q.id+i} type="button" role="radio" aria-checked={k.pick===i} disabled={k.checked} className={`actl-choice ${k.checked?(i===q.answer?'actl-right':i===k.pick?'actl-wrong':''):''}`} onClick={()=>set({skill:{...k,pick:i}})}><b>{'ABCD'[i]}</b>{show(c)}</button>)}</div>
    {!k.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={k.pick<0} onClick={()=>{const ok=k.pick===q.answer,r=k.right+Number(ok),last=k.i===qs.length-1,pass=r*10>=skillPassPercent;set({skill:{...k,checked:true,right:r,...(last?{best:Math.max(k.best,r),passed:k.passed||pass}:{})}})}}>{show(C.check)}</button></div>
     :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p><div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={()=>set({skill:{...k,i:k.i+1,pick:-1,checked:false}})}>{show(C.next)}</button></div></div>}
   </section></div>}

 // slide 8: second basketball round, then on to the ACT practice screen
 return <div className="actl" ref={lessonTop}>{l.skill.passed?<HoopRound seconds={60} title={C.ball} help={C.ballHelp} show={show} onDone={onFinish}/>:<section className="act-paper actl-card"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onFinish}>{show(C.toAct)}</button></section>}<p className="act-muted" data-no-translate>{name}</p></div>
}
