'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {amountAt,checks,eqText,fillMinutes,filledLine,meetMinutes,meetRate,meetStart,opening as O,originLines,rateChoices,slideHint,slideRight,startChoices,stories,storiesNeeded,storyAmount,meetProblem,modelsBelow,whatY,why10,why40,type StoryPart} from '@/lib/act-training-day1-opening'
import {lessonCopy as C} from '@/lib/act-training-day1-lesson'
import TankScene,{type TankLine} from '../act-training/TankScene'
import {Bold,Cue,QuickCheck,StepLines,TypedList,reduced,useGlide,type Say} from './Bits'
import StoryScene from './StoryScene'
/** The four opening slides (teacher rewrite, Dec 29 2026). Colors mean the same thing on every slide:
 *  orange = starting amount, green = rate, purple = x, blue = y (what you are finding). */
export type OpeningState={meet:number;filled:number[];quick:string[];starts:number[];rates:number[];story:number;storyFound:Record<string,StoryPart[]>;storyX:Record<string,number>;storyDone:string[]}
export const freshOpening=():OpeningState=>({meet:0,filled:[],quick:[],starts:[],rates:[],story:0,storyFound:{},storyX:{},storyDone:[]})
type Props={l:OpeningState;set:(p:Partial<OpeningState>)=>void;t:Say;go:(slide:number)=>void;slide:number}
const lineColor:Record<number,string>={10:'#1f5fc4',20:'#d9731a',50:'#7b3fb3'}

function Eq({start,rate,name='y',x='x',on}:{start:number;rate:number;name?:string;x?:string;on?:'start'|'rate'|'find'}){
 const c=(k:string)=>`actl-f-${k} ${on===k?'actp-lit':''}`
 return <span className="actp-eq" role="math" aria-label={`${name} = ${eqText(start,rate,x)}`}><span className={c('find')}>{name}</span><i>=</i><span className={c('start')}>{start}</span><i>{rate<0?'−':'+'}</i><span className={c('rate')}>{Math.abs(rate)}</span><span className="actl-f-x">{x}</span></span>
}
function Shell({title,help,left,right,wide}:{title:string;help?:string;left:ReactNode;right:ReactNode;wide?:boolean}){
 const top=useRef<HTMLDivElement>(null);useEffect(()=>{top.current?.scrollIntoView({block:'nearest'})},[])
 return <div className="actl actp" ref={top} data-no-translate><header className="actl-head"><h2>{title}</h2>{help&&<p>{help}</p>}</header><div className={`actl-grid ${wide?'actl-grid-wide':''}`}><section className="act-paper actl-left">{left}</section><aside className="actl-right">{right}</aside></div></div>
}
function Nav({t,go,slide,ok,note}:{t:Say;go:(n:number)=>void;slide:number;ok:boolean;note?:string}){
 return <div className="act-actions actl-nav">{slide>0&&<button type="button" className="act-btn" onClick={()=>go(slide-1)}>{t(C.back)}</button>}<button type="button" className="act-btn act-btn-go act-btn-big" disabled={!ok} onClick={()=>go(slide+1)}>{t(C.next)}</button>{!ok&&note&&<span className="act-note">{note}</span>}</div>
}

/** Both forms (or the model over this tank's equation) in the same columns, so what trades places lines up. */
type Cell={k:'find'|'start'|'rate';s:string|number;x?:boolean}
function EqRow({cells,on,label}:{cells:[Cell,Cell,Cell];on?:'start'|'rate'|'find';label:string}){
 const box=(c:Cell)=><span className="actp-slot"><span className={`actl-f-${c.k} ${on===c.k?'actp-lit':''}`}>{c.s}</span>{c.x&&<span className="actl-f-x">x</span>}</span>
 return <div className="actp-row actp-eq" role="math" aria-label={label}>{box(cells[0])}<i>=</i>{box(cells[1])}<i>+</i>{box(cells[2])}</div>
}
const Y:Cell={k:'find',s:'y'},B:Cell={k:'start',s:'b'},MX:Cell={k:'rate',s:'m',x:true}

/** The minutes drop into x, big, while the tank fills: y = 40 + 10(2), then y = 40 + 20, then y = 60 gallons. */
function PlugIn({mins,full,t}:{mins:number;full:boolean;t:Say}){
 return <div className="actp-plug" role="status"><p>{t(O.plug)}</p>
  <div className="actp-eq"><span className="actl-f-find">y</span><i>=</i><span className="actl-f-start">{meetStart}</span><i>+</i><span className="actl-f-rate">{meetRate}</span><span className="actp-drop">({mins})</span></div>
  <div className={`actp-eq actp-plug-2 ${full?'actp-plug-in':''}`}><span className="actl-f-find">y</span><i>=</i><span className="actl-f-start">{meetStart}</span><i>+</i><span className="actl-f-rate">{meetRate*mins}</span></div>
  <div className={`actp-eq actp-plug-3 ${full?'actp-plug-in':''}`}><span className="actl-f-find">y</span><i>=</i><strong>{amountAt(meetStart,meetRate,mins)} {t(O.gallons)}</strong></div></div>
}
/** Slide 1, one view at a time: 0 the two forms · 1 the word problem, the model, then y = 40 + 10x · 2 why 40 · 3 why 10 · 4 what is y. */
export function Meet({l,set,t,go,slide}:Props){
 const [view,setView]=useState(l.meet),[typed,setTyped]=useState(false),[shown,setShown]=useState(l.meet?3:0),[focus,setFocus]=useState(0),[poured,setPoured]=useState(false),[mins,setMins]=useState(0),time=useGlide(0),timers=useRef<number[]>([])
 const x=time.v,amount=amountAt(meetStart,meetRate,x),allFilled=meetMinutes.every(m=>l.filled.includes(m)),checked=l.quick.includes('meet')
 const later=(f:()=>void,ms:number)=>{timers.current.push(window.setTimeout(f,reduced()?0:ms))},stopTimers=()=>{timers.current.forEach(window.clearTimeout);timers.current=[]}
 useEffect(()=>()=>timers.current.forEach(window.clearTimeout),[])
 // View 1 builds itself: problem, then the model, then this tank's equation, then the buttons.
 const build=()=>{setShown(0);[1600,3400,4800].forEach((ms,i)=>later(()=>setShown(i+1),ms))}
 const show=(n:number)=>{stopTimers();time.glide(0,0,0);setView(n);setTyped(false);setFocus(0);setPoured(false);setMins(0);if(n===1&&l.meet<2)build();else setShown(3);if(n>l.meet)set({meet:n})}
 // After the first line: the punch pulses (focus 1), then the arrow and the word gallons (focus 2).
 const lineDone=(i:number)=>{if((i===0||l.meet>view||checked)&&focus===0){setFocus(1);later(()=>setFocus(2),view===2?1700:300)}}
 const pour=()=>{if(time.busy)return;setPoured(false);time.glide(0,1,1800,()=>setPoured(true))}
 const fill=(m:number)=>{setMins(m);time.glide(0,m,m*900,()=>{if(!l.filled.includes(m))set({filled:[...l.filled,m]})})}
 const next=view===1&&shown>=3?2:view===2&&typed?3:view===3&&poured?4:0,on=view===2?'start':view===3?'rate':view===4?'find':undefined
 const steps=[{n:2,label:O.why40},{n:3,label:O.why10},{n:4,label:O.whatY}]
 return <Shell title={t(C.playbook)} right={<><TankScene volume={view===0?meetStart:amount} capacity={100} inRate={time.busy?meetRate:0} valveRate={meetRate} minutes={view>=3?x:undefined} clock={t(O.openFor)} pulse={view===2&&focus>=1} blinkUnits={focus>=2} pointerLabel={view===2?t(O.gallons):view===3?`${meetRate} ${t('gal/min')}`:undefined} pointer={view===2&&focus>=2?'start':view===3&&focus>=2&&!time.busy&&!poured?'rate':null} onValve={view===3&&typed&&!time.busy?pour:undefined} valveLabel={t(O.openValve)} word={t}/>
    {view===4&&<>{mins>0&&<PlugIn key={mins} mins={mins} full={!time.busy} t={t}/>}
     {l.filled.length>0&&<p className="actp-tally">{meetMinutes.filter(m=>l.filled.includes(m)).map(m=><span key={m} className={m===mins?'actp-tally-now':undefined}>{m} {t('min')} → <b>{amountAt(meetStart,meetRate,m)}</b></span>)}</p>}</>}</>} left={<>
  {view===0?<><p className="actp-lead">{t(O.intro)}</p><p className="actp-say">{t(O.look)}</p>
    <div className="actp-stack"><EqRow cells={[Y,MX,B]} label="y = mx + b"/><em>{t(O.or)}</em><EqRow cells={[Y,B,MX]} label="y = b + mx"/></div>
    <p className="actp-say">{t(O.same)}</p><Cue on><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>show(1)}>{t(O.example)}</button></Cue></>
  :<><p className="actl-problem actp-story">{meetProblem.map((g,i)=><span key={i}><span className={shown>=2&&g.tag&&(!on||on===g.tag)?`actl-mark actl-mark-${g.tag}`:undefined}>{t(g.t)}</span> </span>)}</p>{shown>=1&&<p className="actp-say">{t(modelsBelow)}</p>}
    <div className="actp-stack actp-stack-tight">{shown>=1&&<div className="actp-named"><span>{t(O.modelIs)}</span><EqRow cells={[Y,B,MX]} on={on} label="y = b + mx"/></div>}{shown>=2&&<div className="actp-named"><span>{t(O.thisTank)}</span><EqRow cells={[Y,{k:'start',s:meetStart},{k:'rate',s:meetRate,x:true}]} on={on} label={`y = ${eqText(meetStart,meetRate)}`}/></div>}</div>
    {shown>=3&&<div className="actl-buttons">{steps.map(b=><Cue key={b.n} on={next===b.n}><button type="button" className={`act-btn ${view===b.n?'act-btn-court':''}`} aria-pressed={view===b.n} disabled={b.n>l.meet&&next!==b.n} onClick={()=>show(b.n)}>{t(b.label)}</button></Cue>)}</div>}
    {view>1&&<StepLines key={view} lines={(view===2?why40:view===3?why10:whatY).map(t)} next={t(C.next)} all={l.meet>view||checked} onLine={lineDone} onDone={()=>setTyped(true)}/>}
    {view===3&&typed&&!poured&&!time.busy&&<div><Cue on><button type="button" className="act-btn actp-valve" onClick={pour}>{t(O.openValve)}</button></Cue></div>}
    {view===3&&poured&&<p className="actl-unit" role="status"><Bold text={t(O.oneMinute)}/></p>}
    {view===4&&typed&&<><p className="actp-say">{t(O.fillFor)}</p><div className="actl-buttons">{meetMinutes.map(m=><button key={m} type="button" className="act-btn" aria-pressed={l.filled.includes(m)} disabled={time.busy} onClick={()=>fill(m)}>{m} {t(m===1?O.minute:O.minutes)}</button>)}</div></>}
    {view===4&&typed&&allFilled&&!time.busy&&<QuickCheck q={checks.meet} done={checked} onDone={()=>set({quick:[...l.quick,'meet']})} t={t}/>}
    <div className="act-actions actl-nav"><button type="button" className="act-btn" onClick={()=>show(view-1)}>← {t(C.back)}</button>{view===4&&checked&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(slide+1)}>{t(C.next)}</button>}</div></>}
 </>}/>
}

/** Slide 2: same rate, three starting amounts. The level is simply there; the valve stays closed. */
export function Starts({l,set,t,go,slide}:Props){
 const [gal,setGal]=useState<number|null>(null),level=useGlide(meetStart),all=l.starts.length>=3,start=gal??meetStart
 return <Shell title={t(O.startTitle)} help={t(O.startHelp)} right={<TankScene volume={Math.round(level.v)} capacity={100} valveRate={meetRate} pointer={gal!==null&&!level.busy?'start':null} word={t}/>} left={<>
  <p className="actp-eqline"><Eq key={start} start={start} rate={meetRate} on={gal===null?undefined:'start'}/></p>
  <div className="actl-buttons">{startChoices.map(c=><button key={c.gal} type="button" className="act-btn" aria-pressed={l.starts.includes(c.gal)} onClick={()=>{level.glide(level.v,c.gal,700);setGal(c.gal);if(!l.starts.includes(c.gal))set({starts:[...l.starts,c.gal]})}}>{t(c.label)}</button>)}</div>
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
 return <Shell wide title={t(O.rateTitle)} help={t(O.rateHelp)} right={<TankScene volume={rate*x} capacity={500} inRate={time.busy?rate:0} valveRate={rate||undefined} minutes={x} clock={t(O.openFor)} graph={{xMax:10,lines}} yAxis={t(O.amountAxis)} origin={rate&&!started?t(O.origin):undefined} onValve={ready&&!started?open:undefined} valveLabel={t(O.openValve)} word={t}/>} left={<>
  <p className="actp-say">{t(O.pickRate)}</p>
  <div className="actl-buttons">{rateChoices.map(c=><Cue key={c.rate} on={!time.busy&&(rate===0||full)&&!l.rates.includes(c.rate)&&rateChoices.find(r=>!l.rates.includes(r.rate))?.rate===c.rate}><button type="button" className="act-btn" style={{borderColor:lineColor[c.rate]}} aria-pressed={l.rates.includes(c.rate)} disabled={time.busy} onClick={()=>pick(c.rate)}><span className="actl-swatch" style={{background:lineColor[c.rate]}}/>{t(c.label)}</button></Cue>)}</div>
  {rate>0&&<p className="actp-eqline"><Eq key={rate} start={0} rate={rate} on="rate"/></p>}
  {rate>0&&!started&&<TypedList key={rate} lines={originLines(rate,firstTime).map(t)} onDone={()=>setReady(true)}/>}
  {rate>0&&ready&&!started&&<Cue on><button type="button" className="act-btn actp-valve" onClick={open}>{t(O.openValve)}</button></Cue>}
  {full&&<p className="actl-unit" role="status"><Bold text={t(filledLine(rate))}/></p>}
  {all&&!time.busy&&(rate===0||full)&&<><p className="actp-big"><Bold text={t(O.faster)}/></p><QuickCheck q={checks.rate} done={l.quick.includes('rate')} onDone={()=>set({quick:[...l.quick,'rate']})} t={t}/></>}
  <Nav t={t} go={go} slide={slide} ok={l.quick.includes('rate')} note={all?undefined:t(C.tryAll)}/></>}/>
}

/** Slide 4: five everyday linear problems. Find y, b and m in the words, then use the slider to answer a question. */
export function Stories({l,set,t,go,slide}:Props){
 const s=stories[l.story]??stories[0],found=l.storyFound[s.key]??[],x=l.storyX[s.key]??0,done=l.storyDone.includes(s.key),[last,setLast]=useState<StoryPart|null>(null),[tried,setTried]=useState(-1)
 const parts:{k:StoryPart;label:string}[]=[{k:'find',label:O.findA},{k:'start',label:O.findStart},{k:'rate',label:O.findRate}],nextPart=parts.find(p=>!found.includes(p.k))?.k,ready=!nextPart
 const slide1=(v:number)=>{setTried(-1);set({storyX:{...l.storyX,[s.key]:Math.max(0,Math.min(s.xMax,v))}})}
 const reveal=(k:StoryPart)=>{setLast(k);if(!found.includes(k))set({storyFound:{...l.storyFound,[s.key]:[...found,k]}})}
 return <Shell wide title={t(O.storyTitle)} help={t(O.storyHelp)} right={<><StoryScene s={s} x={x} word={t}/>
   <div className="actp-slide"><button type="button" className="act-btn" aria-label={t(O.less)} disabled={x<=0} onClick={()=>slide1(x-1)}>−</button><label><span className="actp-sr">{t(O.slideHere)}</span><input type="range" min={0} max={s.xMax} step={1} value={x} aria-valuetext={`${x} ${t(s.xWord)}`} onChange={e=>slide1(Number(e.target.value))}/></label><button type="button" className="act-btn" aria-label={t(O.more)} disabled={x>=s.xMax} onClick={()=>slide1(x+1)}>+</button></div>
   <p className="actp-read"><span className="actl-f-x">x = {x} {t(s.xWord)}</span>{ready&&<span className="actl-f-find">y = {eqText(s.start,s.rate,`(${x})`)} = {storyAmount(s,x)}{s.money?'':` ${t(O.gallons)}`}</span>}</p>
  {ready&&<section className="actp-check"><h3>{t(s.ask)}</h3>{done?<p className="actp-yes" role="status">{t(slideRight(s))} {l.storyDone.length<stories.length&&t(O.solved)}</p>:<><button type="button" className="act-btn act-btn-court" onClick={()=>{setTried(x);if(x===s.target)set({storyDone:[...l.storyDone,s.key]})}}>{t(O.checkBtn)}</button>{tried>=0&&tried!==s.target&&<p className="actp-hint" role="status">{t(slideHint(s,tried))}</p>}</>}</section>}</>} left={<>
  <div className="actp-tabs" role="tablist">{stories.map((q,i)=><button key={q.key} type="button" role="tab" aria-selected={i===l.story} onClick={()=>{setLast(null);setTried(-1);set({story:i})}}>{l.storyDone.includes(q.key)&&<span aria-hidden="true">✓ </span>}{t(q.label)}</button>)}</div>
  <p className="actl-problem">{s.segs.map((g,i)=><span key={i}><span className={g.tag&&found.includes(g.tag)?`actl-mark actl-mark-${g.tag} ${last===g.tag?'actp-lit':''} ${g.loud?'actp-loud':''}`:g.loud?'actp-loud':undefined}>{t(g.t)}</span> </span>)}</p>
  <div className="actl-buttons">{parts.map(p=><Cue key={p.k} on={nextPart===p.k}><button type="button" className={`act-btn actp-part-${p.k}`} aria-pressed={found.includes(p.k)} onClick={()=>reveal(p.k)}>{t(p.label)}</button></Cue>)}</div>
  {last&&<p className="actl-unit" role="status"><Bold text={t(s.notes[last])}/></p>}
  <p className="actp-eqline"><span className="actp-eq"><span className="actl-f-find">{found.includes('find')?'y':'?'}</span><i>=</i><span className="actl-f-start">{found.includes('start')?s.start:'?'}</span>{s.rate<0&&found.includes('rate')?<i key="minus" className={`actp-minus ${last==='rate'?'actp-lit':''}`}>−</i>:<i>+</i>}<span className="actl-f-rate">{found.includes('rate')?Math.abs(s.rate):'?'}</span><span className="actl-f-x">x</span></span></p>
  <Nav t={t} go={go} slide={slide} ok={l.storyDone.length>=storiesNeeded} note={t(O.storyGate)}/></>}/>
}
