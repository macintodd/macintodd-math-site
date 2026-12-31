'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {countChecks,countMax,countPay,countTaps,countX as X,amountAt,checks,eqText,fillMinutes,filledLine,meetMinutes,meetRate,meetStart,opening as O,originLines,rateChoices,slideHint,slideRight,startChoices,stories,storiesNeeded,storyAmount,meetProblem,meetSteps,modelsBelow,bClues,swapLabel,type StoryPart} from '@/lib/act-training-day1-opening'
import {lessonCopy as C} from '@/lib/act-training-day1-lesson'
import TankScene,{type TankLine} from '../act-training/TankScene'
import {BackArrow,Bold,Cue,QuickCheck,StepLines,TypedList,reduced,useGlide,type Say} from './Bits'
import StoryScene from './StoryScene'
/** The four opening slides (teacher rewrite, Dec 29 2026). Colors mean the same thing on every slide:
 *  orange = starting amount, green = rate, purple = x, blue = y (what you are finding). */
export type OpeningState={meet:number;filled:number[];quick:string[];starts:number[];rates:number[];story:number;storyFound:Record<string,StoryPart[]>;storyX:Record<string,number>;storyDone:string[];/** Questions answered on "What is x counting?", and whether the student went on to the problems. */countQ?:number;counted?:boolean}
export const freshOpening=():OpeningState=>({meet:0,filled:[],quick:[],starts:[],rates:[],story:0,storyFound:{},storyX:{},storyDone:[]})
type Props={l:OpeningState;set:(p:Partial<OpeningState>)=>void;t:Say;go:(slide:number)=>void;slide:number}
const lineColor:Record<number,string>={10:'#1f5fc4',20:'#d9731a',50:'#7b3fb3'}

function Eq({start,rate,name='A',x='t',on}:{start:number;/** No rate yet = a question mark. */rate?:number;name?:string;x?:string;on?:'start'|'rate'|'find'}){
 const c=(k:string)=>`actl-f-${k} ${on===k?'actp-lit':''}`
 return <span className="actp-eq" role="math" aria-label={`${name} = ${rate===undefined?`${start} + ? ${x}`:eqText(start,rate,x)}`}><span className={c('find')}>{name}</span><i>=</i><span className={c('start')}>{start}</span><i>{(rate??0)<0?'−':'+'}</i><span className={c('rate')}>{rate===undefined?'?':Math.abs(rate)}</span><span className="actl-f-x">{x}</span></span>
}
function Shell({title,help,top:banner,left,right,wide,back}:{/** Small arrow in the corner of the box. */back?:{label:string;go:()=>void};title:string;help?:string;/** Full width, above both columns. */top?:ReactNode;left:ReactNode;right:ReactNode;wide?:boolean}){
 const top=useRef<HTMLDivElement>(null);useEffect(()=>{top.current?.scrollIntoView({block:'nearest'})},[])
 return <div className="actl actp" ref={top} data-no-translate><header className="actl-head"><h2>{title}</h2>{help&&<p>{help}</p>}</header>{banner}<div className={`actl-grid ${wide?'actl-grid-wide':''}`}><section className="act-paper actl-left">{back&&<BackArrow label={back.label} onClick={back.go}/>}{left}</section><aside className="actl-right">{right}</aside></div></div>
}
function Nav({t,go,slide,ok,note}:{t:Say;go:(n:number)=>void;slide:number;ok:boolean;note?:string}){
 return <div className="act-actions actl-nav"><button type="button" className="act-btn act-btn-go act-btn-big" disabled={!ok} onClick={()=>go(slide+1)}>{t(C.next)}</button>{!ok&&note&&<span className="act-note">{note}</span>}</div>
}

/** Both forms (or the model over this tank's equation) in the same columns, so what trades places lines up. */
type Cell={k:'find'|'start'|'rate';s:string|number;x?:boolean}
function EqRow({cells,on,label}:{cells:[Cell,Cell,Cell];on?:'start'|'rate'|'find';label:string}){
 const box=(c:Cell)=><span className="actp-slot"><span className={`actl-f-${c.k} ${on===c.k?'actp-lit':''}`}>{c.s}</span>{c.x&&<span className="actl-f-x">x</span>}</span>
 return <div className="actp-row actp-eq" role="math" aria-label={label}>{box(cells[0])}<i>=</i>{box(cells[1])}<i>+</i>{box(cells[2])}</div>
}
const Y:Cell={k:'find',s:'y'},B:Cell={k:'start',s:'b'},MX:Cell={k:'rate',s:'m',x:true}

/** "This tank", one piece per substitution, in the same columns as the model above it. */
function BuildRow({n,t}:{n:number;t:Say}){
 const now=(k:number)=>n===k?'actp-land':''
 return <div className="actp-row actp-eq" role="math" aria-label={['','A =',`A = ${meetStart} ${t(O.gallons)}`,`A = ${meetStart} + ${meetRate}x`,`A = ${meetStart} + ${meetRate}t`][n]}>
  {n>=1&&<><span className={`actp-slot ${now(1)}`}><span className="actl-f-find">A</span></span><i>=</i></>}
  {n>=2&&<span className={`actp-slot ${now(2)}`}><span className="actl-f-start">{meetStart}</span></span>}{n===2&&<span className="actp-row-unit">{t(O.gallons)}</span>}
  {n>=3&&<><i>+</i><span className="actp-slot"><span className={`actl-f-rate ${now(3)}`}>{meetRate}</span><span key={n} className={`actl-f-x ${now(3)} ${now(4)}`}>{n>=4?'t':'x'}</span></span></>}</div>
}
/** The minutes drop into t, big, while the tank fills: A = 40 + 10(2), then A = 40 + 20, then A = 60 gallons. */
function PlugIn({mins,full,t}:{mins:number;full:boolean;t:Say}){
 const box=useRef<HTMLDivElement>(null);useEffect(()=>{box.current?.scrollIntoView({block:'nearest',behavior:reduced()?'auto':'smooth'})},[])
 return <div className="actp-plug" ref={box} role="status"><p>{t(O.plug)}</p>
  <div className="actp-eq"><span className="actl-f-find">A</span><i>=</i><span className="actl-f-start">{meetStart}</span><i>+</i><span className="actl-f-rate">{meetRate}</span><span className="actp-drop">({mins})</span></div>
  <div className={`actp-eq actp-plug-2 ${full?'actp-plug-in':''}`}><span className="actl-f-find">A</span><i>=</i><span className="actl-f-start">{meetStart}</span><i>+</i><span className="actl-f-rate">{meetRate*mins}</span></div>
  <div className={`actp-eq actp-plug-3 ${full?'actp-plug-in':''}`}><span className="actl-f-find">A</span><i>=</i><strong>{amountAt(meetStart,meetRate,mins)} {t(O.gallons)}</strong></div></div>
}
/** Slide 1. l.meet = how far the student got: 0 the two forms · 1 the problem and the model · 2 to 5 the pieces A, 40, 10, t are in.
 *  view 2 to 5 = the question that is open (What is y? b? m? x?). Each one types its lines, then a button puts its piece into the equation. */
export function Meet({l,set,t,go,slide}:Props){
 const got=l.meet,[view,setView]=useState(got),[typed,setTyped]=useState(false),[at,setAt]=useState(0),[shown,setShown]=useState(got?2:0),[clues,setClues]=useState(got>3),[filling,setFilling]=useState(got>4),[mins,setMins]=useState(0),time=useGlide(0),timers=useRef<number[]>([]),poured=useRef(false)
 const x=time.v,step=view>=2?meetSteps[view-2]:undefined,swapped=got>=view,checked=l.quick.includes('meet')
 const later=(f:()=>void,ms:number)=>{timers.current.push(window.setTimeout(f,reduced()?0:ms))},stopTimers=()=>{timers.current.forEach(window.clearTimeout);timers.current=[]}
 useEffect(()=>()=>timers.current.forEach(window.clearTimeout),[])
 // The problem comes alone first, then the model, then the first button.
 const show=(n:number)=>{stopTimers();time.glide(0,0,0);poured.current=false;setView(n);setTyped(false);setAt(0);setMins(0);setFilling(false);if(n===1&&got<2){setShown(0);later(()=>setShown(1),2600);later(()=>setShown(2),4200)}else setShown(2);if(n===1&&got<1)set({meet:1})}
 // "The tank fills at 10 gallons / 1 minute": the valve opens for one minute by itself.
 const lineDone=(i:number)=>{setAt(i+1);if(view===4&&i>=1&&!poured.current){poured.current=true;later(()=>time.glide(0,1,1800),300)}}
 const swap=()=>{set({meet:view});if(view===5){setFilling(true);time.glide(0,0,0)}}
 const fill=(m:number)=>{setMins(m);time.glide(0,m,m*900,()=>{if(!l.filled.includes(m))set({filled:[...l.filled,m]})})}
 const lit=(k?:string)=>{const i=meetSteps.findIndex(s=>s.k===k);if(i<0)return undefined;const open=view===i+2&&at>meetSteps[i].litAt;return open||got>=i+2?`actl-mark actl-mark-${k} ${open&&got<i+2?'actp-lit':''}`:undefined}
 const ready=(n:number)=>shown>=2&&got>=n-1&&(n!==4||clues||got>3),nextQ=Math.max(2,got+1),say=(ask:boolean)=>meetProblem.filter(g=>!!g.ask===ask).map((g,i)=><span key={i}><span className={lit(g.tag)}>{t(g.t)}</span> </span>)
 const cells:[Cell,Cell,Cell]=[Y,B,MX],on=view===2?'find':view===3?'start':view===4?'rate':undefined
 return <Shell back={view>0?{label:t(C.back),go:()=>show(view-1)}:undefined} title={t(C.playbook)} top={view>0?<section className={`actp-problem ${filling?'actp-problem-small':''}`}><p>{say(false)}</p><p className="actp-problem-ask">{say(true)}</p></section>:undefined}
  right={<><TankScene volume={amountAt(meetStart,meetRate,x)} capacity={100} inRate={time.busy?meetRate:0} valveRate={meetRate} minutes={view>=3?x:undefined} clock={t(O.openFor)} pulse={view===3&&at>=1} blinkUnits={view===3&&at>=3||view===4&&at>=2} pointerLabel={view===3?t(O.gallons):view===4?`${meetRate} ${t('gal/min')}`:undefined} replay={view===4&&(time.busy||x>0)?{label:t(O.replay),go:()=>{time.glide(0,0,0);later(()=>time.glide(0,1,1800),450)},busy:time.busy}:undefined} pointer={view===3&&at>=3?'start':view===4&&at>=2&&!time.busy?'rate':null} word={t}/>
    {filling&&<>{l.filled.length>0&&<p className="actp-tally">{meetMinutes.filter(m=>l.filled.includes(m)).map(m=><span key={m} className={m===mins?'actp-tally-now':undefined}>{m} {t('min')} → <b>{amountAt(meetStart,meetRate,m)}</b></span>)}</p>}</>}</>} left={<>
  {view===0?<><p className="actp-lead">{t(O.intro)}</p><p className="actp-say">{t(O.look)}</p>
    <div className="actp-stack"><EqRow cells={[Y,MX,B]} label="y = mx + b"/><em>{t(O.or)}</em><EqRow cells={[Y,B,MX]} label="y = b + mx"/></div>
    <p className="actp-say">{t(O.same)}</p><Cue on><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>show(1)}>{t(O.example)}</button></Cue></>
  :<>{shown>=1&&view===1&&<p className="actp-say">{t(modelsBelow)}</p>}
    <div className="actp-stack actp-stack-tight">{shown>=1&&<div className="actp-named"><span>{t(O.modelIs)}</span><EqRow cells={cells} on={on} label="y = b + mx"/></div>}{got>=2&&<div className="actp-named"><span>{t(O.thisTank)}</span><BuildRow n={got-1} t={t}/></div>}</div>
    <div className="actl-buttons">{meetSteps.map((s,i)=>i+2).filter(ready).map(n=><Cue key={n} on={n===nextQ&&view!==n}><button type="button" className={`act-btn ${view===n?'act-btn-court':''}`} aria-pressed={view===n} onClick={()=>show(n)}>{t(meetSteps[n-2].button)}</button></Cue>)}</div>
    {step&&!filling&&!(view===3&&swapped&&clues)&&<StepLines key={view} lines={step.lines.map(t)} next={t(C.next)} all={swapped} onLine={lineDone} onDone={()=>setTyped(true)}/>}
    {step&&typed&&!swapped&&<Cue on><button type="button" className={`act-btn act-btn-big actp-swap actp-part-${step.k}`} aria-label={t(swapLabel(step))} onClick={swap}>{t(swapLabel(step))}</button></Cue>}
    {view===3&&swapped&&!clues&&<Cue on><button type="button" className="act-btn act-btn-go actp-step" onClick={()=>setClues(true)}>{t(O.nextClues)}</button></Cue>}
    {view===3&&swapped&&clues&&<div className="actp-clues"><h3>{t(O.clueTitle)}</h3><TypedList lines={bClues.map(t)}/></div>}
    {view===5&&swapped&&!filling&&<button type="button" className="act-btn act-btn-go" onClick={()=>{setFilling(true);time.glide(0,0,0)}}>{t(O.fillBtn)}</button>}
    {filling&&<><p className="actp-say">{t(O.fillFor)}</p><div className="actl-buttons">{meetMinutes.map(m=><Cue key={m} on={!time.busy&&!l.filled.includes(m)&&meetMinutes.find(k=>!l.filled.includes(k))===m}><button type="button" className="act-btn act-btn-big" aria-pressed={l.filled.includes(m)} disabled={time.busy} onClick={()=>fill(m)}>{m} {t(m===1?O.minute:O.minutes)}</button></Cue>)}</div>{mins>0&&<PlugIn key={mins} mins={mins} full={!time.busy} t={t}/>}</>}
    {filling&&meetMinutes.every(m=>l.filled.includes(m))&&!time.busy&&<QuickCheck q={checks.meet} done={checked} onDone={()=>set({quick:[...l.quick,'meet']})} t={t}/>}
    {filling&&checked&&<div className="act-actions actl-nav"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(slide+1)}>{t(C.next)}</button></div>}</>}
 </>}/>
}

/** Slide 2: same rate, three starting amounts. The new amount is simply there, with no filling or draining: filling is a slope idea (teacher, Dec 31 2026). */
export function Starts({l,set,t,go,slide}:Props){
 const [gal,setGal]=useState<number|null>(null),all=l.starts.length>=3,start=gal??meetStart
 return <Shell back={{label:t(C.back),go:()=>go(slide-1)}} title={t(O.startTitle)} right={<TankScene volume={start} capacity={100} valveRate={meetRate} pointer={gal!==null?'start':null} word={t}/>} left={<>
  <p className="actp-lead">{t(O.startHelp)}</p>
  <p className="actp-eqline"><Eq key={start} start={start} rate={meetRate} on={gal===null?undefined:'start'}/></p>
  <div className="actl-buttons">{startChoices.map(c=><button key={c.gal} type="button" className="act-btn" aria-pressed={l.starts.includes(c.gal)} onClick={()=>{setGal(c.gal);if(!l.starts.includes(c.gal))set({starts:[...l.starts,c.gal]})}}>{t(c.label)}</button>)}</div>
  {gal!==null&&<p className="actl-unit" role="status"><Bold text={t(gal===0?O.zeroNote:O.startNote)}/></p>}
  {all&&<QuickCheck q={checks.start} done={l.quick.includes('start')} onDone={()=>set({quick:[...l.quick,'start']})} t={t}/>}
  <Nav t={t} go={go} slide={slide} ok={l.quick.includes('start')} note={all?undefined:t(C.tryAll)}/></>}/>
}

/** Slide 3: 10, 20 and 50 gallons per minute for 10 minutes each. Pick a rate, meet (0, 0), then open the valve. */
export function Rates({l,set,t,go,slide}:Props){
 const [rate,setRate]=useState(0),[ready,setReady]=useState(false),[full,setFull]=useState(false),[firstTime,setFirstTime]=useState(true),time=useGlide(0),x=time.v,started=time.busy||full
 const pick=(r:number)=>{time.glide(0,0,0);setFirstTime(l.rates.length===0);setRate(r);setReady(false);setFull(false)}
 const open=()=>{if(time.busy||full||!rate)return;time.glide(0,fillMinutes,4500,()=>{setFull(true);if(!l.rates.includes(rate))set({rates:[...l.rates,rate]})})}
 const lines:TankLine[]=[...l.rates.filter(r=>r!==rate||!started).map(r=>({start:0,rate:r,tEnd:fillMinutes,color:lineColor[r],end:`(10, ${r*fillMinutes})`})),...(rate&&started?[{start:0,rate,tEnd:x,color:lineColor[rate],live:true,end:full?`(10, ${rate*fillMinutes})`:undefined}]:[])]
 const all=l.rates.length>=3
 return <Shell back={{label:t(C.back),go:()=>go(slide-1)}} wide title={t(O.rateTitle)} right={<TankScene volume={rate*x} capacity={500} inRate={time.busy?rate:0} valveRate={rate||undefined} minutes={x} clock={t(O.openFor)} graph={{xMax:10,lines}} yAxis={t(O.amountAxis)} origin={rate&&!started?t(O.origin):undefined} onValve={ready&&!started?open:undefined} valveLabel={t(O.openValve)} word={t}/>} left={<>
  <p className="actp-lead">{t(O.pickRate)}</p><p className="actp-say">{t(O.rateHelp)}</p>
  <p className="actp-eqline"><Eq key={rate} start={0} rate={rate||undefined} on={rate?'rate':undefined}/></p>
  <div className="actl-buttons">{rateChoices.map(c=><Cue key={c.rate} on={!time.busy&&(rate===0||full)&&!l.rates.includes(c.rate)&&rateChoices.find(r=>!l.rates.includes(r.rate))?.rate===c.rate}><button type="button" className="act-btn" style={{borderColor:lineColor[c.rate]}} aria-pressed={l.rates.includes(c.rate)} disabled={time.busy} onClick={()=>pick(c.rate)}><span className="actl-swatch" style={{background:lineColor[c.rate]}}/>{t(c.label)}</button></Cue>)}</div>
  {rate>0&&!started&&<TypedList key={rate} lines={originLines(rate,firstTime).map(t)} onDone={()=>setReady(true)}/>}
  {rate>0&&ready&&!started&&<Cue on><button type="button" className="act-btn actp-valve" onClick={open}>{t(O.openValve)}</button></Cue>}
  {full&&<p className="actl-unit" role="status"><Bold text={t(filledLine(rate))}/></p>}
  {all&&!time.busy&&(rate===0||full)&&<><p className="actp-big"><Bold text={t(O.faster)}/></p><QuickCheck q={checks.rate} done={l.quick.includes('rate')} onDone={()=>set({quick:[...l.quick,'rate']})} t={t}/></>}
  <Nav t={t} go={go} slide={slide} ok={l.quick.includes('rate')} note={all?undefined:t(C.tryAll)}/></>}/>
}

/** One hour of babysitting on the clock. */
function Hour({n,t}:{n:number;t:Say}){
 return <li className="actx-hour"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#fff" stroke="#5a2a86" strokeWidth="5"/><path className="actx-hand" d="M 30 31 V 12" stroke="#d9621f" strokeWidth="4" strokeLinecap="round"/><path d="M 30 30 L 41 36" stroke="#13294b" strokeWidth="4.5" strokeLinecap="round"/><circle cx="30" cy="30" r="3.5" fill="#13294b"/></svg><b>{t(X.hour)} {n}</b><span>+${countPay}</span></li>
}
/** Slide 4 opens here (teacher, Dec 31 2026): what is x counting? Work the hours one at a time, then name what x counts in three problems. */
export function CountX({l,set,t,go,slide}:Props){
 const got=l.countQ??0,finished=got>=countChecks.length,[typed,setTyped]=useState(got>0),[n,setN]=useState(got>0?countTaps:0),[at,setAt]=useState(Math.min(got,countChecks.length-1)),worked=n>=countTaps
 return <Shell back={{label:t(C.back),go:()=>go(slide-1)}} title={t(X.title)} top={<section className="actp-problem"><p>{t(X.told)}</p><p className="actp-problem-ask">{t(X.asks[0])} <span className={`actl-mark actl-mark-x ${typed&&!worked?'actp-lit':''}`}>{t(X.asks[1])}</span></p></section>}
  right={<div className="actx-board" role="status"><p className="actx-count"><span className="actl-f-x">x = <b key={n} className={n?'actx-bump':undefined}>{n}</b> {t(n===1?X.hour:X.hours)}</span></p>
   <ul className="actx-hours">{Array.from({length:n},(_,i)=><Hour key={i} n={i+1} t={t}/>)}{n<countTaps&&Array.from({length:countTaps-n},(_,i)=><li key={`e${i}`} className="actx-hour actx-empty" aria-hidden="true"/>)}</ul>
   <p className="actp-eqline"><span className="actp-eq"><span className="actl-f-find">y</span><i>=</i><span className="actl-f-rate">{countPay}</span><span className="actl-f-x">{n?`(${n})`:'x'}</span>{n>0&&<><i>=</i><span className="actl-f-find">${countPay*n}</span></>}</span></p></div>} left={<>
  <StepLines lines={X.lines.map(t)} next={t(C.next)} all={got>0} onDone={()=>setTyped(true)}/>
  {typed&&<>{!worked&&<p className="actp-say">{t(X.tap)}</p>}{(!worked||got===0&&n<countMax)&&<Cue on={!worked}><button type="button" className={`act-btn act-btn-big ${worked?'':'act-btn-go'}`} onClick={()=>setN(n+1)}>{t(n?X.more:X.work)}</button></Cue>}</>}
  {worked&&<div className="actx-clue"><p><Bold text={t(X.same)}/></p><p><Bold text={t(X.clue)}/></p></div>}
  {worked&&<><QuickCheck key={at} q={countChecks[at]} done={got>at} onDone={()=>set({countQ:Math.max(got,at+1)})} t={t}/>
   {got>at&&at<countChecks.length-1&&<Cue on><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>setAt(at+1)}>{t(X.next)}</button></Cue>}</>}
  <div className="act-actions actl-nav">{finished&&at===countChecks.length-1&&<Cue on><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>set({counted:true})}>{t(X.go)}</button></Cue>}</div></>}/>
}

/** Slide 4: five everyday linear problems. Find y, b and m in the words, then use the slider to answer a question. */
export function Stories({l,set,t,go,slide}:Props){
 const s=stories[l.story]??stories[0],found=l.storyFound[s.key]??[],x=l.storyX[s.key]??0,done=l.storyDone.includes(s.key),[last,setLast]=useState<StoryPart|null>(null),[tried,setTried]=useState(-1)
 const parts:{k:StoryPart;label:string}[]=[{k:'find',label:O.findA},{k:'start',label:O.findStart},{k:'rate',label:O.findRate},{k:'x',label:O.findX}],nextPart=parts.find(p=>!found.includes(p.k))?.k,ready=!nextPart
 const slide1=(v:number)=>{setTried(-1);set({storyX:{...l.storyX,[s.key]:Math.max(0,Math.min(s.xMax,v))}})}
 const reveal=(k:StoryPart)=>{setLast(k);if(!found.includes(k))set({storyFound:{...l.storyFound,[s.key]:[...found,k]}})}
 return <Shell back={{label:t(C.back),go:()=>set({counted:false})}} wide title={t(O.storyTitle)} help={t(O.storyHelp)} right={<><StoryScene s={s} x={x} word={t}/>
   <div className="actp-slide"><button type="button" className="act-btn" aria-label={t(O.less)} disabled={x<=0} onClick={()=>slide1(x-1)}>−</button><label><span className="actp-sr">{t(O.slideHere)}</span><input type="range" min={0} max={s.xMax} step={1} value={x} aria-valuetext={`${x} ${t(s.xWord)}`} onChange={e=>slide1(Number(e.target.value))}/></label><button type="button" className="act-btn" aria-label={t(O.more)} disabled={x>=s.xMax} onClick={()=>slide1(x+1)}>+</button></div>
   <p className="actp-read"><span className="actl-f-x">x = {x} {t(s.xWord)}</span>{ready&&<span className="actl-f-find">y = {eqText(s.start,s.rate,`(${x})`)} = {storyAmount(s,x)}{s.money?'':` ${t(O.gallons)}`}</span>}</p>
  {ready&&<section className="actp-check"><h3>{t(s.ask)}</h3>{done?<p className="actp-yes" role="status">{t(slideRight(s))} {l.storyDone.length<stories.length&&t(O.solved)}</p>:<><button type="button" className="act-btn act-btn-court" onClick={()=>{setTried(x);if(x===s.target)set({storyDone:[...l.storyDone,s.key]})}}>{t(O.checkBtn)}</button>{tried>=0&&tried!==s.target&&<p className="actp-hint" role="status">{t(slideHint(s,tried))}</p>}</>}</section>}</>} left={<>
  <div className="actp-tabs" role="tablist">{stories.map((q,i)=><button key={q.key} type="button" role="tab" aria-selected={i===l.story} onClick={()=>{setLast(null);setTried(-1);set({story:i})}}>{l.storyDone.includes(q.key)&&<span aria-hidden="true">✓ </span>}{t(q.label)}</button>)}</div>
  <p className="actl-problem">{s.segs.map((g,i)=><span key={i}><span className={g.tag&&found.includes(g.tag)?`actl-mark actl-mark-${g.tag} ${last===g.tag?'actp-lit':''} ${g.loud?'actp-loud':''}`:g.loud?'actp-loud':undefined}>{t(g.t)}</span> </span>)}</p>
  <div className="actl-buttons">{parts.map(p=><Cue key={p.k} on={nextPart===p.k}><button type="button" className={`act-btn actp-part-${p.k}`} aria-pressed={found.includes(p.k)} onClick={()=>reveal(p.k)}>{t(p.label)}</button></Cue>)}</div>
  {last&&<p className="actl-unit" role="status"><Bold text={t(s.notes[last])}/></p>}
  <p className="actp-eqline"><span className="actp-eq"><span className="actl-f-find">{found.includes('find')?'y':'?'}</span><i>=</i><span className="actl-f-start">{found.includes('start')?s.start:'?'}</span>{s.rate<0&&found.includes('rate')?<i key="minus" className={`actp-minus ${last==='rate'?'actp-lit':''}`}>−</i>:<i>+</i>}<span className="actl-f-rate">{found.includes('rate')?Math.abs(s.rate):'?'}</span><span className={`actl-f-x ${last==='x'?'actp-lit':''}`}>{found.includes('x')?'x':'?'}</span></span></p>
  <Nav t={t} go={go} slide={slide} ok={l.storyDone.length>=storiesNeeded} note={t(O.storyGate)}/></>}/>
}
