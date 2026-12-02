'use client'
import Link from 'next/link'
import {useEffect,useId,useMemo,useRef,useState,type KeyboardEvent,type PointerEvent} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {parentGraphCheck,parentGraphExamples} from '@/lib/graph-parent-functions'
import {type ExplorerFamily} from '@/lib/a2-explorer'
import {accessCode,familyNames,handleColors,lessonBoardPath,lessonColors,lessonGuideUrl,lessonInfo,lessonSlug,lessonTitle,lessonVars,nextSection,numTex,numText,paperSteps,readAccessCode,sectionClosing,sectionLines,sectionPair,sectionScore,sections,sliderValues,startValue,summaryPrompts,type LessonQuestion,type SectionId} from '@/lib/a2-lesson'
import {randomBadge,type Badge} from '@/lib/a2-lesson-board'
import ExplorerGraph from '../a2-transformation-explorer/ExplorerGraph'
import PlotGraph,{type Point} from './PlotGraph'
import SpeedRound,{BadgeChip,type SpeedResult} from './SpeedRound'

type Answer={choice:string;correct:boolean;firstTry:boolean}
type Step='ready'|'plot'|'record'|'reveal'|'pair'|'paper'|'speed'|'closing'|'summary'
const stepOrder:Step[]=['ready','plot','record','reveal','pair','paper','speed','closing','summary']
const stepNames:Record<Step,string>={ready:'Get ready',plot:'Graph the parent',record:'Record it',reveal:'The equations',pair:'Your questions',paper:'Draw g',speed:'Speed round',closing:'Conclusions',summary:'Summary'}
type Checklist={title:string;items:string[];next:()=>void}

function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 useEffect(()=>{const element=dialog.current;return()=>element?.close()},[])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{lessonInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}
/** A paper task: a bold banner so it is not overlooked. */
const Guide=({children}:{children:React.ReactNode})=><div className="a2l-write"><p className="a2l-write-tag"><span aria-hidden="true">✏️</span> On your guide</p><div className="a2l-write-body">{children}</div></div>

/** Pop-up checklist of what should be on the paper now. Next continues; Cancel stays on this step. */
function ChecklistDialog({list,onClose}:{list:Checklist;onClose:()=>void}){
 const [ticked,setTicked]=useState<boolean[]>(()=>list.items.map(()=>false)),title=useId()
 return <div className="a2l-splash"><div className="a2l-card a2l-checklist" role="dialog" aria-modal="true" aria-labelledby={title}>
  <h2 id={title}>{list.title}</h2><p>Check your Transformations Guide. You should have:</p>
  <ul>{list.items.map((item,i)=><li key={item}><label><input type="checkbox" checked={ticked[i]} onChange={()=>setTicked(t=>t.map((v,j)=>j===i?!v:v))}/><span>{item}</span></label></li>)}</ul>
  <div className="a2l-nav"><button type="button" onClick={onClose}>Cancel</button><button className="ffg-primary" type="button" autoFocus onClick={()=>{onClose();list.next()}}>Next →</button></div>
 </div></div>
}

/** Custom slider: drag anywhere on the track (pointer capture keeps it working while the page or panel could scroll), arrow keys step. */
function LessonSlider({sec,value,onChange}:{sec:SectionId;value:number;onChange:(v:number)=>void}){
 const values=sliderValues[sec],index=Math.max(0,values.indexOf(value)),color=lessonColors[sec],pct=index/(values.length-1)*100
 function fromPointer(e:PointerEvent<HTMLDivElement>){const box=e.currentTarget.getBoundingClientRect(),p=Math.min(1,Math.max(0,(e.clientX-box.left-18)/(box.width-36))),next=values[Math.round(p*(values.length-1))];if(next!==value)onChange(next)}
 function key(e:KeyboardEvent<HTMLDivElement>){const step=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;const to=e.key==='Home'?0:e.key==='End'?values.length-1:step?Math.min(values.length-1,Math.max(0,index+step)):-1;if(to<0)return;e.preventDefault();onChange(values[to])}
 return <div className="a2l-slider">
  <div className="a2l-slider-label" data-no-translate><Formula>{`\\textcolor{${color}}{${sec}}=\\textcolor{${color}}{${numTex(value)}}`}</Formula></div>
  <div className="a2l-track" role="slider" tabIndex={0} aria-label={`Parameter ${sec}`} aria-valuemin={values[0]} aria-valuemax={values.at(-1)} aria-valuenow={value} aria-valuetext={`${sec} = ${numText(value)}`} style={{'--slider':color,'--handle':handleColors[sec]} as React.CSSProperties}
   onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus();fromPointer(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))fromPointer(e)}} onKeyDown={key}>
   <span className="a2l-rail"/>{values.map((v,i)=><span key={v} className={`a2l-tick ${v===startValue[sec]?'a2l-tick-zero':''}`} style={{left:`calc(18px + (100% - 36px) * ${i/(values.length-1)})`}}/>)}
   <span className="a2l-thumb" style={{left:`calc(18px + (100% - 36px) * ${pct/100})`}}/>
  </div>
  <div className="a2l-slider-ends" aria-hidden="true" data-no-translate><span>{numText(values[0])}</span><span>{numText(values.at(-1)!)}</span></div>
 </div>
}
/** Section 3 starts with a two-way a toggle: 1 or −1. */
function AToggle({value,onChange}:{value:number;onChange:(v:number)=>void}){
 return <div className="a2l-slider"><div className="a2l-slider-label" data-no-translate><Formula>{`\\textcolor{${lessonColors.a}}{a}=\\textcolor{${lessonColors.a}}{${numTex(value)}}`}</Formula></div>
  <div className="a2l-toggle" role="group" aria-label="Parameter a">{[1,-1].map(v=><button key={v} type="button" aria-pressed={value===v} onClick={()=>onChange(v)} data-no-translate>a = {numText(v)}</button>)}</div></div>
}

/** One question card at a time with Back/Next. Wrong choices can be retried; the first try is recorded. */
function QuestionCards({questions,answers,onAnswer,index,setIndex,current,review=false}:{questions:LessonQuestion[];answers:Record<string,Answer>;onAnswer:(q:LessonQuestion,choice:string)=>void;index:number;setIndex:(i:number)=>void;current?:number;review?:boolean}){
 const q=questions[index],done=answers[q.id],t=q.target,ready=!t||current===t.value
 const setText=t?(t.control==='toggle'?`${ready?'✓ Set':'Tap'}: ${t.key} = ${numText(t.value)}`:`${ready?'✓ Slider set':'Set the slider'}: ${t.key} = ${numText(t.value)}`):''
 return <div className="a2l-card a2l-flip" key={q.id}>
  <p className="a2l-card-count">{`Card ${index+1} of ${questions.length}`}</p>
  <p className="a2l-prompt">{q.prompt}</p>{q.promptTex&&<div className="a2l-prompt-tex"><Formula>{q.promptTex}</Formula></div>}
  {t?<p className={`a2x-target ${ready?'a2x-ready':''}`}>{setText}</p>:null}
  <div className="a2l-choices">{q.choices.map(c=><button key={c.id} type="button" disabled={!ready||!!done?.correct||review} className={done?.choice===c.id||review&&c.id===q.answer?(done?.correct||review&&c.id===q.answer?'a2r-correct':'a2r-wrong'):''} onClick={()=>onAnswer(q,c.id)}>{c.tex?<Formula>{c.tex}</Formula>:c.text}</button>)}</div>
  {done?<p className={`a2l-feedback ${done.correct?'a2l-right':''}`} role="status">{done.correct?<><span aria-hidden="true">✓ </span>{q.explain}</>:'Not quite. Try again.'}</p>:null}
  <div className="a2l-nav"><button type="button" disabled={index===0} onClick={()=>setIndex(index-1)}>← Back</button><button type="button" className={done?.correct?'ffg-primary':''} disabled={index===questions.length-1||!done?.correct} onClick={()=>setIndex(index+1)}>Next →</button></div>
 </div>
}

export default function Lesson(){
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[partner,setPartner]=useState({first:'',last:''}),[code,setCode]=useState(''),[entryError,setEntryError]=useState(''),[codeMessage,setCodeMessage]=useState(''),[startSec,setStartSec]=useState<SectionId>('k')
 const [scene,setScene]=useState<'welcome'|'lesson'|'checkpoint'>('welcome'),[sec,setSec]=useState<SectionId>('k'),[step,setStep]=useState<Step>('ready'),[infoOpen,setInfoOpen]=useState(false),[checklist,setChecklist]=useState<Checklist|null>(null)
 const [family,setFamily]=useState<ExplorerFamily>('quadratic'),[points,setPoints]=useState<Point[]>([]),[plotResult,setPlotResult]=useState<{correct:boolean;hint:string;bad:Point[]}|null>(null)
 const [revealed,setRevealed]=useState(0),[value,setValue]=useState(0),[pinned,setPinned]=useState<number[]>([])
 const [round,setRound]=useState(1),[pairAnswers,setPairAnswers]=useState<Record<string,Answer>>({}),[pairIndex,setPairIndex]=useState(0),[sets,setSets]=useState(1),[splash,setSplash]=useState(false),[passed,setPassed]=useState<number[]>([])
 const [paper,setPaper]=useState(0),[badge,setBadge]=useState<Badge>({color:'Green',icon:'Star'}),[speed,setSpeed]=useState<SpeedResult|null>(null),[speedKey,setSpeedKey]=useState(0)
 const [closingAnswers,setClosingAnswers]=useState<Record<string,Answer>>({}),[closingIndex,setClosingIndex]=useState(0),[closingReview,setClosingReview]=useState(false),[finishedAt,setFinishedAt]=useState(0),[saved,setSaved]=useState(false),[run,setRun]=useState(0)
 const name=`${identity.first.trim()} ${identity.last.trim()}`,partnerName=`${partner.first.trim()} ${partner.last.trim()}`.trim(),info=sections[sec],color=lessonColors[sec]
 const pair=useMemo(()=>sectionPair(sec,round),[sec,round]),closing=useMemo(()=>sectionClosing(sec),[sec,run]) // eslint-disable-line react-hooks/exhaustive-deps
 const lines=sectionLines(sec,family,value),next=nextSection[sec],nextCode=next?accessCode(next,identity.first,identity.last):''
 const closingFirst=closing.filter(q=>closingAnswers[q.id]?.firstTry&&closingAnswers[q.id]?.correct).length,closingDone=closing.every(q=>closingAnswers[q.id]?.correct)
 const score=sectionScore(true,speed?.points??0),steps=paperSteps(sec,family,passed)
 // Section 3 uses the a = ±1 toggle while revealing and for Question 1, then the slider
 const control=sec!=='a'?'slider':step==='reveal'?'toggle':step==='pair'&&!passed.length?pair[pairIndex].target?.control??'slider':'slider'
 function validIdentity(){if(!identity.first.trim()||!identity.last.trim()||!/^[1-8]$/.test(identity.hour)){setEntryError('Enter your first name, last name, and class hour.');return false}setEntryError('');return true}
 function startSection(s:SectionId){
  setSec(s);setRun(r=>r+1);setFamily(Math.random()<.5?'quadratic':'absolute');setPoints([]);setPlotResult(null);setRevealed(0);setValue(startValue[s]);setPinned([])
  setRound(r=>r+1);setPairAnswers({});setPairIndex(0);setSets(1);setSplash(false);setPassed([]);setPaper(0);setSpeed(null);setSpeedKey(v=>v+1)
  setClosingAnswers({});setClosingIndex(0);setClosingReview(false);setSaved(false);setScene('lesson');setStep('ready');if(typeof window!=='undefined')window.scrollTo({top:0})
 }
 function begin(){if(!validIdentity())return;setBadge(randomBadge());startSection(startSec)}
 function useCode(){if(!validIdentity())return;const section=readAccessCode(code,identity.first,identity.last);if(!section){setCodeMessage('That code does not match this name. Use the same first and last name you used before.');return}setStartSec(section);setCodeMessage(section==='k'?'Section 1 needs no code. Press Begin Section 1.':`Code accepted for Section ${sections[section].number}: ${sections[section].name}. Press Begin Section ${sections[section].number}.`)}
 function togglePoint(p:Point){setPlotResult(null);setPoints(ps=>ps.some(v=>v.x===p.x&&v.y===p.y)?ps.filter(v=>v.x!==p.x||v.y!==p.y):[...ps,p])}
 function checkPlot(){const r=parentGraphCheck({family:family as 'quadratic'|'absolute',constant:1},points);setPlotResult({correct:r.correct,hint:r.hint,bad:r.bad})}
 function answerPair(q:LessonQuestion,choice:string){
  const correct=choice===q.answer,nextAnswers={...pairAnswers,[q.id]:pairAnswers[q.id]?.correct?pairAnswers[q.id]:{choice,correct,firstTry:!pairAnswers[q.id]}}
  setPairAnswers(nextAnswers)
  if(pair.every(item=>nextAnswers[item.id]?.correct)){if(pair.every(item=>nextAnswers[item.id].firstTry))setPassed(pair.map(item=>item.target!.value));else setSplash(true)}
 }
 function freshSet(){setSplash(false);setRound(r=>r+1);setSets(s=>s+1);setPairAnswers({});setPairIndex(0);setValue(startValue[sec]);setPinned([])}
 function answerClosing(q:LessonQuestion,choice:string){const correct=choice===q.answer;setClosingAnswers(a=>a[q.id]?.correct?a:{...a,[q.id]:{choice,correct,firstTry:!a[q.id]}})}
 const goStep=(s:Step)=>{setStep(s);if(typeof window!=='undefined')window.scrollTo({top:0})}
 // Paper steps 1–3 draw Question 1, steps 4–6 Question 2: the graph shows that question's value
 const goPaper=(i:number)=>{setPaper(i);if(passed.length===2)setValue(i>=3?passed[1]:passed[0])}
 const ask=(title:string,items:string[],then:()=>void)=>setChecklist({title,items,next:then})
 const parentTex=sectionLines(sec,family,startValue[sec]).parent

 if(scene==='checkpoint')return <div className="a2l-checkpoint">
  <div className={`a2l-unlock ${saved?'a2l-unlocked':''}`}>{saved?(next?<><strong>✓ Completion record saved.</strong> <span>{`Your access code for Section ${sections[next].number} (${sections[next].name}):`}</span> <b data-no-translate>{nextCode}</b><span>{`Write it on your Transformations Guide. You need it to open Section ${sections[next].number} later.`}</span><button className="ffg-primary" type="button" onClick={()=>startSection(next)}>{`Start Section ${sections[next].number} →`}</button></>
   :<><strong>✓ Completion record saved.</strong> <span>You finished all three sections. Turn in your completion records with your Transformations Guide.</span></>)
   :<><strong>Last step:</strong> <span>{next?`Answer both reflections, then press “Press to save image” or “Download completion record.” Your Section ${sections[next].number} access code is on the record and appears here after you save.`:'Answer both reflections, then press “Press to save image” or “Download completion record.”'}</span></>}</div>
  <CompletionFlow key={finishedAt} slug={lessonSlug} name={name} hour={identity.hour} completedAt={finishedAt} score={`${score}/10`} onImageSaved={()=>setSaved(true)}
   headline={[`${info.number}. ${info.name}`,...(next?[`Section ${sections[next].number} access code: ${nextCode}`]:['All three sections complete'])]}
   stats={[{label:'Partner',value:partnerName||'none'},{label:'Section',value:`${info.number} · ${info.name}`},{label:'Parent function graphed',value:familyNames[family]},{label:'Question sets to pass',value:sets},{label:'Speed round points',value:speed?.points??0},{label:'Best streak',value:speed?.best??0},{label:'Conclusions right on the first try',value:`${closingFirst}/${closing.length}`},...(next?[{label:`Section ${sections[next].number} access code`,value:nextCode}]:[])]}
   details={['Score: 6 points for completing the guided steps plus 1 point for every 4 speed-round points (up to 4).','Turn in this completion record with your Transformations Guide.']} onReturn={()=>setScene('lesson')}/>
 </div>

 const controlBox=revealed>1?<section className="a2x-paper a2x-sliders"><SketchFrame/>{control==='toggle'?<AToggle value={value} onChange={setValue}/>:<LessonSlider sec={sec} value={value} onChange={setValue}/>}</section>:null
 const welcomeLines=sectionLines('k','quadratic',3)
 return <main className={`ffg-app a2x-app a2l-app ${scene==='lesson'?'a2x-exploring':''}`}>
  <header className={`ffg-header ${scene==='lesson'?'a2r-compact-header':''}`}><div><Link href="/apps/beta">← Beta apps</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{lessonTitle}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene==='lesson'?<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{identity.hour}</b>{partnerName?<> · <span>Partner</span> <b data-no-translate>{partnerName}</b></>:null}</span></div>:null}</header>
  {scene==='welcome'?<SkillWelcome catchphrase="Graph it. Move it. Name it." subtitle="Three sections: k, h and a" skill="Describe and write transformations of parent functions"
   visual={<div className="a2l-welcome-eq"><Formula display>{welcomeLines.model}</Formula><Formula display>{welcomeLines.equation}</Formula></div>}
   goal={<><p>Sections <strong>k, h, a</strong></p><p>One checkpoint after each</p></>} scoreNote="Each section: 6 points for the guided steps + up to 4 from the 60-second speed round.">
   <form onSubmit={e=>{e.preventDefault();begin()}}><SkillIdentityFields value={identity} onChange={(field,v)=>setIdentity(old=>({...old,[field]:v}))}/>
    <div className="a2l-partner"><label>Partner first name<input maxLength={40} autoComplete="off" value={partner.first} onChange={e=>setPartner(p=>({...p,first:e.target.value}))}/></label><label>Partner last name<input maxLength={40} autoComplete="off" value={partner.last} onChange={e=>setPartner(p=>({...p,last:e.target.value}))}/></label></div>
    <button className="skill-welcome-start" type="submit">{`Begin Section ${sections[startSec].number}`}<span aria-hidden="true">→</span></button>
    <div className="a2l-code"><label>Have an access code?<input aria-label="Access code" autoComplete="off" placeholder="H-123" value={code} onChange={e=>{setCode(e.target.value);setCodeMessage('')}}/></label><button type="button" onClick={useCode}>Use code</button></div>
    {codeMessage?<p className="a2l-note" role="status">{codeMessage}</p>:null}{entryError?<p role="alert" className="a2r-error">{entryError}</p>:null}
    <p className="a2r-privacy">Names stay on this device. The leaderboard shows only a random color and icon. <a href={lessonBoardPath} target="_blank" rel="noreferrer">Open the leaderboard ↗</a> · <a href={lessonGuideUrl} target="_blank" rel="noreferrer">Transformations Guide (PDF)</a></p></form>
  </SkillWelcome>
  :<>
   <p className="a2l-section-title" style={{borderColor:color}}>{`Section ${info.number}: ${info.name}`}</p>
   <nav className="a2l-steps" aria-label={`Section ${info.number} steps`}>{stepOrder.map((s,i)=><span key={s} className={s===step?'a2l-now':stepOrder.indexOf(step)>i?'a2l-done':''}>{stepNames[s]}</span>)}</nav>
   {step==='speed'?<div className="a2x-paper"><SketchFrame/>{speed?<div className="a2l-card"><h2>Speed round complete</h2><p className="a2l-prompt">{`Points ${speed.points} · best streak ${speed.best} · graphs ${speed.graphs}`}</p><Guide><p>Write your points and best streak in the speed-round box on your guide.</p></Guide><div className="a2l-nav"><button type="button" onClick={()=>{setSpeed(null);setSpeedKey(v=>v+1)}}>Play again</button><button className="ffg-primary" type="button" onClick={()=>ask('Speed round',[`Points (${speed.points}) and best streak (${speed.best}) written in the speed-round box`],()=>goStep('closing'))}>Conclusions →</button></div><p className="a2l-note">Playing again replaces this score with your new one.</p></div>
    :<SpeedRound key={speedKey} sec={sec} family={family} badge={badge} hour={identity.hour} onDone={setSpeed}/>}</div>
   :<section className="a2x-workspace">
    <section className="a2x-paper a2x-graph-panel"><SketchFrame/>{step==='plot'||step==='ready'||step==='record'?<><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">Your graph of f</span></div><PlotGraph family={family} points={points} wrong={plotResult?.bad??[]} showCurve={!!plotResult?.correct} locked={step!=='plot'||!!plotResult?.correct} onToggle={togglePoint}/></>
     :<><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ g</span></div><ExplorerGraph family={family} values={lessonVars(sec,value)} pinned={pinned} lag onToggle={t=>setPinned(p=>p.includes(t)?p.filter(v=>v!==t):[...p,t])}/><p className="a2r-graph-note">{`Tap a point on f or g: its matching point appears on the other graph and follows ${sec}.`}</p></>}</section>
    <section className="a2x-side">
     {revealed>0?<section className="a2x-paper a2x-equations a2l-equations" aria-label="Equations"><SketchFrame/>
      <div><span className="a2x-eq-label">Parent</span><Formula>{lines.parent}</Formula></div>
      {revealed>1?<div><span className="a2x-eq-label">Model</span><Formula>{lines.model}</Formula></div>:null}
      {revealed>2?<><div><span className="a2x-eq-label">Your values</span><Formula>{lines.values}</Formula></div><div className="a2x-final"><span className="a2x-eq-label">Equation</span><Formula>{lines.equation}</Formula></div></>:null}
     </section>:null}
     {controlBox}
     <section className="a2x-paper a2l-step"><SketchFrame/>
      {step==='ready'?<div className="a2l-card"><h2>Get ready</h2><Guide><p>{`Turn to Section ${info.number} of your Transformations Guide, both of you. Write your name and your partner's name at the top of every page.`}</p></Guide><p>You are each responsible for your own answers. They can match your partner&apos;s, or be your own.</p><p className="a2l-prompt">{`Your parent function: ${familyNames[family]}. You will graph it first.`}</p><button className="ffg-primary" type="button" onClick={()=>ask('Get ready',[`Transformations Guide open to Section ${info.number}`,'Your name and your partner’s name at the top of the page'],()=>goStep('plot'))}>Start →</button></div>
      :step==='plot'?<div className="a2l-card"><h2>Graph the parent function</h2><div className="a2l-prompt-tex"><Formula>{parentTex}</Formula></div><p>Tap grid intersections to plot at least 5 points: the origin and two points on each side of the y-axis. Tap a point again to remove it.</p><p className="a2l-note" data-no-translate>{points.map(p=>`(${p.x}, ${p.y})`).join('  ')}</p>
       {plotResult?<p className={`a2l-feedback ${plotResult.correct?'a2l-right':''}`} role="status">{plotResult.hint}</p>:null}
       <div className="a2l-nav"><button type="button" onClick={()=>{setPoints([]);setPlotResult(null)}}>Clear points</button>{plotResult?.correct?<button className="ffg-primary" type="button" onClick={()=>goStep('record')}>Next →</button>:<button className="ffg-primary" type="button" disabled={points.length<5} onClick={checkPlot}>Check graph</button>}</div></div>
      :step==='record'?<div className="a2l-card"><h2>Record your parent function</h2><Guide><p>{`In Box 1 of Section ${info.number}, write this equation and graph it with your points:`}</p><div className="a2l-prompt-tex"><Formula>{parentTex}</Formula></div><p className="a2l-points" data-no-translate>{parentGraphExamples({family:family as 'quadratic',constant:1}).map(p=>`(${p.x}, ${p.y})`).join('  ')}</p></Guide><button className="ffg-primary" type="button" onClick={()=>ask('Box 1: Parent',[`The parent equation written in Box 1`,'The parent graphed in Box 1 with at least 5 points'],()=>{setRevealed(1);goStep('reveal')})}>I wrote it →</button></div>
      :step==='reveal'?<div className="a2l-card"><h2>Connect the equations</h2>
       {revealed===1?<><Guide><p>Copy the Parent line into Box 1: Parent. Blue always means the parent f.</p></Guide><button className="ffg-primary" type="button" onClick={()=>ask('Box 1: Parent',['The Parent line copied into Box 1'],()=>setRevealed(2))}>Reveal the model →</button></>:null}
       {revealed===2?<><Guide><p>Copy the Model line into Box 2: Model.</p></Guide><p><b style={{color:lessonColors.child}}>g</b> is brown-red like its graph; <b style={{color}}>{sec}</b>{` is ${info.colorName} like its ${sec==='a'?'control':'slider'}.`}</p><p>{sec==='a'?'Tap a = −1 and a = 1 and watch g flip over the x-axis.':`Move the ${info.colorName} ${sec} slider and watch g move.`}</p><button className="ffg-primary" type="button" onClick={()=>ask('Box 2: Model',['The Model line copied into Box 2'],()=>setRevealed(3))}>Reveal your values and equation →</button></>:null}
       {revealed===3?<><p>{`“Your values” puts the ${sec==='a'?'chosen':'slider’s'} ${sec} into the model.`}</p><p>“Equation” replaces <Formula>{String.raw`\textcolor{${lessonColors.parent}}{f(x)}`}</Formula> with the parent rule.</p><p>{`The ${info.colorName} number always matches ${sec}.`}</p><p>{`Tap a point on f, then change ${sec}: its partner point on g moves first and the curve follows.`}</p><button className="ffg-primary" type="button" onClick={()=>{setValue(startValue[sec]);goStep('pair')}}>Get your questions →</button></>:null}
      </div>
      :step==='pair'?<>{passed.length?<div className="a2l-card"><h2>✓ Both correct on the first try!</h2><p className="a2l-prompt">{`Your numbers: ${sec} = ${numText(passed[0])} and ${sec} = ${numText(passed[1])}.`}</p><button className="ffg-primary" type="button" onClick={()=>ask('Questions 1 and 2',[`Question 1: ${sec} = ${numText(passed[0])}, your values line and equation line`,`Question 2: ${sec} = ${numText(passed[1])}, your values line and equation line`],()=>{goPaper(0);goStep('paper')})}>Draw them on your guide →</button></div>
       :<><p className="a2l-note">{`Set ${sets}: get both questions right on the first try. Write each value and equation in Questions 1 and 2 of your guide.`}</p><QuestionCards questions={pair} answers={pairAnswers} onAnswer={answerPair} index={pairIndex} setIndex={setPairIndex} current={value}/></>}</>
      :step==='paper'&&steps.length?<div className="a2l-card"><h2>On your guide</h2><p className="a2l-card-count">{`Step ${paper+1} of ${steps.length}`}</p><Guide><p>{steps[paper].text}</p></Guide><div className="a2l-nav"><button type="button" disabled={paper===0} onClick={()=>goPaper(paper-1)}>← Back</button><button className="ffg-primary" type="button" onClick={()=>ask(`Step ${paper+1} of ${steps.length}`,steps[paper].check,()=>paper<steps.length-1?goPaper(paper+1):goStep('speed'))}>{paper<steps.length-1?'Next →':'Speed round →'}</button></div></div>
      :step==='closing'?<>{closingDone&&!closingReview?<div className="a2l-card"><h2>Conclusions complete</h2><p className="a2l-prompt">{`First try: ${closingFirst}/${closing.length}`}</p><div className="a2l-nav"><button type="button" onClick={()=>{setClosingIndex(0);setClosingReview(true)}}>Review the conclusions</button><button className="ffg-primary" type="button" onClick={()=>goStep('summary')}>Summary →</button></div></div>
       :<><QuestionCards questions={closing} answers={closingAnswers} onAnswer={answerClosing} index={closingIndex} setIndex={setClosingIndex} review={closingReview}/>{closingReview?<button type="button" onClick={()=>setClosingReview(false)}>Done reviewing</button>:null}</>}</>
      :step==='summary'?<div className="a2l-card"><h2>{`Section ${info.number} summary`}</h2>{summaryPrompts[sec].map(p=><Guide key={p}><p>{p}</p></Guide>)}<button className="ffg-primary" type="button" onClick={()=>ask(`Section ${info.number} summary`,[`The Section ${info.number} summary blanks filled in`,'The notation practice problems done'],()=>{setFinishedAt(Date.now());setSaved(false);setScene('checkpoint')})}>Go to the checkpoint →</button></div>
      :null}
     </section>
     {step==='pair'?<div className="a2l-badge-row"><span>Your leaderboard badge:</span><BadgeChip badge={badge}/></div>:null}
    </section>
   </section>}
   {splash?<div className="a2l-splash"><div className="a2l-card" role="dialog" aria-modal="true" aria-labelledby="a2l-splash-title"><h2 id="a2l-splash-title">Both on the first try</h2><p>You found the right answers, but to move on you must get both questions right on the first try.</p><Guide><p>Here is a fresh set. Change the numbers in Questions 1 and 2 on your guide.</p></Guide><button className="ffg-primary" type="button" onClick={freshSet}>New questions →</button></div></div>:null}
   {checklist?<ChecklistDialog key={checklist.title+step+paper} list={checklist} onClose={()=>setChecklist(null)}/>:null}
  </>}
 </main>
}
