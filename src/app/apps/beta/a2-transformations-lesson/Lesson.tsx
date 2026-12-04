'use client'
import Link from 'next/link'
import {useEffect,useId,useRef,useState,type KeyboardEvent,type PointerEvent,type ReactNode} from 'react'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {parentGraphCheck,parentGraphExamples} from '@/lib/graph-parent-functions'
import {type ExplorerFamily} from '@/lib/a2-explorer'
import {colorOf,familyNames,sliderDragStep,sliderLabels,stretchCaption,handleColors,headlineTitle,lessonBoardPath,lessonColors,lessonHubPath,lessonInfo,lessonQuestion,lessonVars,lineLabels,nextSection,numTex,numText,parentPlain,sectionClosing,sectionLines,sectionScore,sections,sheetChecklists,sheetUrl,sliderValues,startValue,variableOf,writeTask,type LessonQuestion,type SectionId} from '@/lib/a2-lesson'
import {connectBoard,randomBadge,type Badge} from '@/lib/a2-lesson-board'
import {localDateKey} from '@/lib/a2-go-word'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import ExplorerGraph from '../a2-transformation-explorer/ExplorerGraph'
import PlotGraph,{type Point} from './PlotGraph'
import SpeedRound,{BadgeChip,type SpeedResult} from './SpeedRound'

type Answer={choice:string;correct:boolean;firstTry:boolean}
type Step='ready'|'plot'|'record'|'explore'|'q1'|'q2'|'speed'|'closing'|'check'
const stepOrder:Step[]=['ready','plot','record','explore','q1','q2','speed','closing','check']
const stepNames:Record<Step,string>={ready:'Get ready',plot:'Graph f',record:'Record it',explore:'Explore',q1:'Question 1',q2:'Question 2',speed:'Speed round',closing:'Conclusions',check:'Check your sheet'}
type Scene='welcome'|'badge'|'lesson'|'checkpoint'
/** Everything needed to continue after a reload. Saved on this device only (local-progress), until finished or 7 days. */
type LessonState={speedOnly?:boolean;v:1;sec:SectionId;scene:Scene;identity:{first:string;last:string;hour:string};partner:{first:string;last:string};badge:Badge;step:Step;family:ExplorerFamily
 points:Point[];plotOk:boolean;value:number;moved:boolean;questions:LessonQuestion[];answers:Record<string,Answer>;round:number;replaced:number
 speed:SpeedResult|null;speedRuns:number;go:boolean;closing:LessonQuestion[];closingAnswers:Record<string,Answer>;closingIndex:number;closingFinished:boolean;finishedAt:number;saved:boolean}
type Checklist={title:string;intro?:string;items:string[];next?:()=>void}
const modelPlain:Record<SectionId,string>={k:'g(x) = f(x) + k',h:'g(x) = f(x − h)',r:'g(x) = a · f(x)',s:'g(x) = a · f(x)'}

function emptyState(sec:SectionId):LessonState{
 return {v:1,sec,scene:'welcome',identity:{first:'',last:'',hour:''},partner:{first:'',last:''},badge:{color:'Blue',icon:'Star'},step:'ready',family:'quadratic',points:[],plotOk:false,value:startValue[sec],moved:false,questions:[],answers:{},round:1,replaced:0,speed:null,speedRuns:0,go:false,closing:[],closingAnswers:{},closingIndex:0,closingFinished:false,finishedAt:0,saved:false}
}

function Information({sec,open,onOpenChange}:{sec:SectionId;open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 useEffect(()=>{const element=dialog.current;return()=>element?.close()},[])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{lessonInfo(sec).map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}
/** A paper task: the pencil and yellow banner. */
const Guide=({children}:{children:ReactNode})=><div className="a2l-write"><p className="a2l-write-tag"><span aria-hidden="true">✏️</span> On your data sheet</p><div className="a2l-write-body">{children}</div></div>

/** Pop-up checklist. With `next`, every box must be ticked; Next goes straight to the next slide. Without it, the list is optional. */
function ChecklistDialog({list,onClose}:{list:Checklist;onClose:()=>void}){
 const [ticked,setTicked]=useState<boolean[]>(()=>list.items.map(()=>false)),title=useId(),all=ticked.every(Boolean)
 return <div className="a2l-splash"><div className="a2l-card a2l-checklist" role="dialog" aria-modal="true" aria-labelledby={title}>
  <h2 id={title}>{list.title}</h2>{list.intro?<p className="a2l-direction">{list.intro}</p>:null}<p>{list.next?'Check off each one when it is on your data sheet:':'You can use this list to check your data sheet:'}</p>
  <ul>{list.items.map((item,i)=><li key={item}><label><input type="checkbox" checked={ticked[i]} onChange={()=>setTicked(t=>t.map((v,j)=>j===i?!v:v))}/><span>{item}</span></label></li>)}</ul>
  {list.next?<div className="a2l-nav"><button type="button" onClick={onClose}>Cancel</button><button className="ffg-primary" type="button" disabled={!all} onClick={()=>{onClose();list.next?.()}}>Next →</button></div>
   :<div className="a2l-nav"><span/><button className="ffg-primary" type="button" autoFocus onClick={onClose}>Close</button></div>}
 </div></div>
}

/** Graph y-windows: −10…10 (start), −20…20, −30…30, −50…50 (x stays −10…10). */
const zoomLevels=[10,20,30,50]

/** Custom slider: drag anywhere on the track (pointer capture keeps it working while the page or panel could scroll), arrow keys step.
 *  Ticks are placed to scale. With a drag step (stretches) the value moves in tenths while dragging and snaps to the nearest tick on release. */
function LessonSlider({sec,value,onChange,onDrag}:{sec:SectionId;value:number;onChange:(v:number)=>void;onDrag?:(dragging:boolean)=>void}){
 const values=sliderValues[sec],min=values[0],max=values.at(-1)!,step=sliderDragStep[sec],labels=sliderLabels[sec],color=colorOf(sec),v=variableOf(sec)
 const at=(n:number)=>(n-min)/(max-min),left=(n:number)=>`calc(18px + (100% - 36px) * ${at(n)})`
 const nearest=(n:number)=>values.reduce((best,t)=>Math.abs(t-n)<Math.abs(best-n)?t:best,values[0])
 const index=values.indexOf(nearest(value))
 function raw(e:PointerEvent<HTMLDivElement>){const box=e.currentTarget.getBoundingClientRect(),p=Math.min(1,Math.max(0,(e.clientX-box.left-18)/(box.width-36)));return min+p*(max-min)}
 function drag(e:PointerEvent<HTMLDivElement>){const x=raw(e),next=step?Number((Math.round(x/step)*step).toFixed(2)):nearest(x);if(next!==value)onChange(next)}
 function release(e:PointerEvent<HTMLDivElement>){if(!e.currentTarget.hasPointerCapture(e.pointerId))return;e.currentTarget.releasePointerCapture(e.pointerId);onDrag?.(false);const snap=nearest(step?raw(e):value);if(snap!==value)onChange(snap)}
 function key(e:KeyboardEvent<HTMLDivElement>){const delta=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;const to=e.key==='Home'?0:e.key==='End'?values.length-1:delta?Math.min(values.length-1,Math.max(0,index+delta)):-1;if(to<0)return;e.preventDefault();onChange(values[to])}
 const caption=sec==='s'?stretchCaption(value):null
 return <div className={`a2l-slider ${labels?'a2l-slider-scaled':''}`}>
  <div className="a2l-slider-label" data-no-translate><Formula>{`\\textcolor{${color}}{${v}}=\\textcolor{${color}}{${numTex(value)}}`}</Formula></div>
  <div className="a2l-track" role="slider" tabIndex={0} aria-label={`Parameter ${v}`} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${v} = ${numText(value)}`} style={{'--slider':color,'--handle':handleColors[v]} as React.CSSProperties}
   onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus();if(step)onDrag?.(true);drag(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e)}} onPointerUp={release} onPointerCancel={release} onKeyDown={key}>
   <span className="a2l-rail"/>
   {sec==='s'?<span className="a2l-shrink-zone" style={{left:left(-1),width:`calc((100% - 36px) * ${at(1)-at(-1)})`}}/>:null}
   {values.map(n=><span key={n} className={`a2l-tick ${n===startValue[sec]||labels?.includes(n)?'a2l-tick-zero':''} ${n===0&&sec==='s'?'a2l-tick-none':''}`} style={{left:left(n)}}/>)}
   <span className={`a2l-thumb ${step?'a2l-thumb-free':''}`} style={{left:left(Math.min(max,Math.max(min,value)))}}/>
  </div>
  {labels?<div className="a2l-slider-scale" aria-hidden="true" data-no-translate>{labels.map(n=><span key={n} style={{left:left(n)}}>{numText(n)}</span>)}</div>
   :<div className="a2l-slider-ends" aria-hidden="true" data-no-translate><span>{numText(min)}</span><span>{numText(max)}</span></div>}
  {caption?<p className={`a2l-slider-caption ${caption.zero?'a2l-slider-zero':''}`} role="status">{caption.text}</p>:null}
 </div>
}
/** Reflections use a two-way a toggle: 1 or −1. */
function AToggle({value,onChange}:{value:number;onChange:(v:number)=>void}){
 return <div className="a2l-slider"><div className="a2l-slider-label" data-no-translate><Formula>{`\\textcolor{${lessonColors.a}}{a}=\\textcolor{${lessonColors.a}}{${numTex(value)}}`}</Formula></div>
  <div className="a2l-toggle" role="group" aria-label="Parameter a">{[1,-1].map(v=><button key={v} type="button" aria-pressed={value===v} onClick={()=>onChange(v)} data-no-translate>a = {numText(v)}</button>)}</div></div>
}

/** Conclusion cards with Back/Next. Wrong choices can be retried; the first try is recorded. */
function QuestionCards({questions,answers,onAnswer,index,setIndex,onFinish,review=false}:{questions:LessonQuestion[];answers:Record<string,Answer>;onAnswer:(q:LessonQuestion,choice:string)=>void;index:number;setIndex:(i:number)=>void;onFinish:()=>void;review?:boolean}){
 const q=questions[index],done=answers[q.id],last=index===questions.length-1
 return <div className="a2l-card a2l-flip" key={q.id}>
  <p className="a2l-card-count">{`Conclusion ${index+1} of ${questions.length}`}</p>
  <p className="a2l-prompt a2l-sheet-prompt">{`${index+1}. ${q.prompt}`}</p>
  <div className="a2l-choices">{q.choices.map(c=><button key={c.id} type="button" disabled={!!done?.correct||review} className={done?.choice===c.id||review&&c.id===q.answer?(done?.correct||review&&c.id===q.answer?'a2r-correct':'a2r-wrong'):''} onClick={()=>onAnswer(q,c.id)}>{c.tex?<Formula>{c.tex}</Formula>:c.text}</button>)}</div>
  {done?<p className={`a2l-feedback ${done.correct?'a2l-right':''}`} role="status">{done.correct?<><span aria-hidden="true">✓ </span>{q.explain}</>:'Not quite. Try again.'}</p>:null}
  <div className="a2l-nav"><button type="button" disabled={index===0} onClick={()=>setIndex(index-1)}>← Back</button>{last?<button type="button" className={done?.correct?'ffg-primary':''} disabled={!done?.correct&&!review} onClick={onFinish}>Done →</button>:<button type="button" className={done?.correct?'ffg-primary':''} disabled={!done?.correct&&!review} onClick={()=>setIndex(index+1)}>Next →</button>}</div>
 </div>
}

export default function Lesson({sec}:{sec:SectionId}){
 const info=sections[sec],slug=info.slug,v=variableOf(sec),next=nextSection[sec]
 const [s,setS]=useState<LessonState>(()=>emptyState(sec))
 const returnLesson=useRef<LessonState|null>(null),[confirmResume,setConfirmResume]=useState(false)
 const [badgeBusy,setBadgeBusy]=useState(false),badgeTicket=useRef(0),[dragging,setDragging]=useState(false)
 // Graph tools: zoom window and labeled integer points (on by default for stretches, where the y-values matter most)
 const [zoom,setZoom]=useState(0),[showPoints,setShowPoints]=useState(sec==='s'),extent=zoomLevels[zoom]
 const [resume,setResume]=useState<LessonState|null>(null),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false),[checklist,setChecklist]=useState<Checklist|null>(null)
 const [plotHint,setPlotHint]=useState<{correct:boolean;hint:string;bad:Point[]}|null>(null),[pinned,setPinned]=useState<number[]>([]),[closingReview,setClosingReview]=useState(false),[speedKey,setSpeedKey]=useState(0),[storageNote,setStorageNote]=useState('')
 const up=(patch:Partial<LessonState>)=>setS(old=>({...old,...patch}))
 // A saved session on this device (less than 7 days old) is offered on the welcome screen
 useEffect(()=>{let live=true;(async()=>{await Promise.resolve();const saved=loadProgress<LessonState>(slug);if(live&&saved?.data?.v===1&&saved.data.sec===sec&&saved.data.scene!=='welcome'&&!saved.data.saved)setResume(saved.data)})();return()=>{live=false}},[slug,sec])
 // Save after every change once the student has started; a saved completion record ends the save
 useEffect(()=>{if(s.scene==='welcome'||s.speedOnly)return;if(s.saved){clearProgress(slug);return}if(!saveProgress(slug,s))queueMicrotask(()=>setStorageNote('This browser could not save progress. Keep this page open until you finish.'))},[s,slug])

 const name=`${s.identity.first.trim()} ${s.identity.last.trim()}`,partnerName=`${s.partner.first.trim()} ${s.partner.last.trim()}`.trim(),color=colorOf(sec)
 const stepIndex=stepOrder.indexOf(s.step),qIndex:0|1=s.step==='q2'?1:0
 const graphFamily=stepIndex>=stepOrder.indexOf('q2')&&s.questions[1]?.family?s.questions[1].family:s.family
 const lines=sectionLines(sec,graphFamily,s.value),parentTex=sectionLines(sec,s.family,startValue[sec]).parent
 const closingFirst=s.closing.filter(q=>s.closingAnswers[q.id]?.firstTry&&s.closingAnswers[q.id]?.correct).length,closingDone=s.closingFinished&&s.closing.length>0&&s.closing.every(q=>s.closingAnswers[q.id]?.correct)
 const score=sectionScore(true,s.speed?.points??0)
 const goStep=(step:Step,patch:Partial<LessonState>={})=>{up({step,...patch});if(typeof window!=='undefined')window.scrollTo({top:0})}
 const ask=(list:Checklist)=>setChecklist(list)

 function validIdentity(){const id=s.identity;if(!id.first.trim()||!id.last.trim()||!/^[1-8]$/.test(id.hour)){setEntryError('Enter your first name, last name, and class hour.');return false}setEntryError('');return true}
 function begin(speedOnly=false){
  if(!validIdentity())return
  const family:ExplorerFamily=Math.random()<.5?'quadratic':'absolute'
  if(!speedOnly){clearProgress(slug);setResume(null)}returnLesson.current=null;setPlotHint(null);setPinned([]);setClosingReview(false);setSpeedKey(k=>k+1)
  // A provisional badge shows at once; the leaderboard then reserves one nobody in this class period has (kept if offline)
  const hour=s.identity.hour,ticket=++badgeTicket.current;setBadgeBusy(true)
  const settle=(badge?:Badge)=>{if(ticket!==badgeTicket.current)return;badgeTicket.current++;if(badge)setS(old=>old.scene==='badge'?{...old,badge}:old);setBadgeBusy(false)}
  setTimeout(()=>settle(),8000)
  connectBoard().then(b=>b.reserveBadge?b.reserveBadge(localDateKey(new Date()),hour):Promise.reject()).then(badge=>settle(badge),()=>settle())
  setS(old=>({...emptyState(sec),identity:old.identity,partner:old.partner,speedOnly,step:speedOnly?'speed':'ready',scene:'badge',badge:randomBadge(),family,questions:[lessonQuestion(sec,0,family,1),lessonQuestion(sec,1,family,1)],closing:sectionClosing(sec)}))
 }
 function jumpSpeed(){returnLesson.current=s;setSpeedKey(k=>k+1);up({speedOnly:true,scene:'lesson',step:'speed',speed:null,speedRuns:0,go:false,saved:false})}
 function backFromSpeed(){setSpeedKey(k=>k+1);if(returnLesson.current){setS(returnLesson.current);returnLesson.current=null}else{setS({...emptyState(sec),identity:s.identity,partner:s.partner});const old=loadProgress<LessonState>(slug);setResume(old?.data??null)}}
 function requestResume(){const old=loadProgress<LessonState>(slug);if(!old){setResume(null);setEntryError('The saved session has expired or is no longer available.');return}setResume(old.data);up({identity:old.data.identity,partner:old.data.partner});setConfirmResume(true)}
 function confirmSaved(){setConfirmResume(false);const old=loadProgress<LessonState>(slug);if(!old){setResume(null);setEntryError('The saved session has expired or is no longer available.');return}setS(old.data);setResume(null)}
 function togglePoint(p:Point){setPlotHint(null);setS(old=>({...old,points:old.points.some(q=>q.x===p.x&&q.y===p.y)?old.points.filter(q=>q.x!==p.x||q.y!==p.y):[...old.points,p]}))}
 function checkPlot(){const r=parentGraphCheck({family:s.family as 'quadratic'|'absolute',constant:1},s.points);setPlotHint({correct:r.correct,hint:r.hint,bad:r.bad});if(r.correct)up({plotOk:true})}
 function setValue(value:number){setS(old=>({...old,value,moved:old.moved||value!==startValue[sec]}))}
 function answerQuestion(q:LessonQuestion,choice:string){setS(old=>{const prev=old.answers[q.id];if(prev?.correct)return old;return {...old,answers:{...old.answers,[q.id]:{choice,correct:choice===q.answer,firstTry:!prev}}}})}
 function replaceQuestion(i:0|1){setS(old=>{const questions=[...old.questions];questions[i]=lessonQuestion(sec,i,old.family,old.round+1);return {...old,questions,round:old.round+1,replaced:old.replaced+1,value:sec==='r'?1:old.value}})}
 function answerClosing(q:LessonQuestion,choice:string){setS(old=>{const prev=old.closingAnswers[q.id];if(prev?.correct)return old;return {...old,closingAnswers:{...old.closingAnswers,[q.id]:{choice,correct:choice===q.answer,firstTry:!prev}}}})}

 if(s.scene==='checkpoint'&&s.speedOnly)return <CompletionFlow key={s.finishedAt} slug={slug} name={name} hour={s.identity.hour} completedAt={s.finishedAt} score={`${s.speed?.points??0} points`} stats={[{label:'Speed round points',value:s.speed?.points??0},{label:'Best streak',value:s.speed?.best??0},{label:'Speed rounds played',value:s.speedRuns}]} headline={['60-second practice only']} details={['This is a timed-practice record, not a completed guided lesson. No guided-step points were awarded.']} onReturn={()=>up({scene:'lesson',step:'speed'})}/>
 if(s.scene==='checkpoint')return <div className="a2l-checkpoint">
  <div className={`a2l-unlock ${s.saved?'a2l-unlocked':''}`}>{s.saved?<><strong>✓ Completion record saved.</strong> <span>Turn it in with your data sheet.</span>{next?<Link className="a2l-next-widget" href={`/apps/${sections[next].slug}`}>{`Next widget: ${headlineTitle(next)} →`}</Link>:<span>You finished all four transformation widgets.</span>}</>
   :<><strong>Last step:</strong> <span>Answer both reflections, then press “Press to save image” or “Download completion record.”</span></>}</div>
  <CompletionFlow key={s.finishedAt} slug={slug} name={name} hour={s.identity.hour} completedAt={s.finishedAt} score={`${score}/10`} onImageSaved={()=>{clearProgress(slug);up({saved:true})}}
   headline={[headlineTitle(sec)]}
   stats={[{label:'Partner',value:partnerName||'none'},{label:'Badge',value:`${s.badge.color} ${s.badge.icon}`},{label:'Parent function graphed',value:familyNames[s.family]},{label:'New questions needed',value:s.replaced},{label:'Speed round points',value:s.speed?.points??0},{label:'Best streak',value:s.speed?.best??0},{label:'Conclusions right on the first try',value:`${closingFirst}/${s.closing.length}`}]}
   details={['Score: 6 points for completing the guided steps plus 1 point for every 4 speed-round points (up to 4).','Turn in this completion record with your data sheet.']} onReturn={()=>up({scene:'lesson'})}/>
 </div>

 const showControl=stepIndex>=stepOrder.indexOf('explore')&&s.step!=='speed'
 const controlBox=showControl?<section className="a2x-paper a2x-sliders"><SketchFrame/>
  {s.step==='explore'&&!s.moved?<p className="a2l-direction a2l-pulse">{sec==='r'?'Tap a = −1, then a = 1.':`Move the ${v} slider.`}</p>:null}
  {sec==='r'?<AToggle value={s.value} onChange={setValue}/>:<LessonSlider sec={sec} value={s.value} onChange={setValue} onDrag={setDragging}/>}</section>:null
 const welcome=sectionLines(sec,'quadratic',sec==='k'?3:sec==='h'?2:sec==='r'?-1:2)
 const q=s.step==='q1'||s.step==='q2'?s.questions[qIndex]:null,qDone=q?s.answers[q.id]:undefined,qReady=!!q?.target&&s.value===q.target.value
 const task=q?writeTask(sec,qIndex,q,s.family):null
 return <main className={`ffg-app a2x-app a2l-app ${s.scene!=='welcome'?'a2x-exploring':''}`}>
  <header className={`ffg-header ${s.scene!=='welcome'?'a2r-compact-header':''}`}><div><Link href={lessonHubPath}>← A2 Transformations Lesson</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATIONS LESSON</p><div className="ffg-title-row"><h1>{headlineTitle(sec)}</h1><Information sec={sec} open={infoOpen} onOpenChange={setInfoOpen}/></div></div>
   {s.scene!=='welcome'?<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{s.identity.hour}</b>{partnerName?<> · <span>Partner</span> <b data-no-translate>{partnerName}</b></>:null}</span>{badgeBusy?null:<BadgeChip badge={s.badge}/>}</div>:null}</header>
  {storageNote?<p className="a2l-note" role="status">{storageNote}</p>:null}
  {s.scene==='welcome'?<SkillWelcome catchphrase={info.catchphrase} subtitle={info.subtitle} skill={info.skill}
   visual={<div className="a2l-welcome-eq"><Formula display>{welcome.model}</Formula><Formula display>{welcome.equation}</Formula></div>}
   goal={<><p>Graph f, then two questions</p><p>60-second speed round</p></>} scoreNote="6 points for the guided steps + up to 4 from the 60-second speed round.">
   {resume?<div className="a2l-resume" role="status"><p className="a2l-direction">{`Welcome back, ${resume.identity.first} ${resume.identity.last}! Your work is saved on this device.`}</p><p>{resume.scene==='checkpoint'?'You were on the completion record.':`You were on: ${stepNames[resume.step]}.`}</p>
    <div className="a2l-nav"><button className="ffg-primary" type="button" onClick={requestResume}>Resume</button><button type="button" onClick={()=>{clearProgress(slug);setResume(null)}}>Start over</button></div></div>:null}
   <form onSubmit={e=>{e.preventDefault();begin()}}><SkillIdentityFields value={s.identity} onChange={(field,value)=>setS(old=>({...old,identity:{...old.identity,[field]:value}}))}/>
    <div className="a2l-partner"><label>Partner first name<input maxLength={40} autoComplete="off" value={s.partner.first} onChange={e=>{const value=e.target.value;setS(old=>({...old,partner:{...old.partner,first:value}}))}}/></label><label>Partner last name<input maxLength={40} autoComplete="off" value={s.partner.last} onChange={e=>{const value=e.target.value;setS(old=>({...old,partner:{...old.partner,last:value}}))}}/></label></div>
    <button className="skill-welcome-start" type="submit">{resume?'Start over with these names':'Start'}<span aria-hidden="true">→</span></button>
    <button type="button" onClick={()=>begin(true)}>Jump to 60-second practice</button>
    {entryError?<p role="alert" className="a2r-error">{entryError}</p>:null}
    <p className="a2r-privacy">Your names and work are saved only on this device, until you finish or for 7 days. The leaderboard shows only a random color and icon. <a href={sheetUrl(sec)} target="_blank" rel="noreferrer">Data sheet (PDF)</a> · <a href={lessonBoardPath} target="_blank" rel="noreferrer">Leaderboard ↗</a></p></form>
  </SkillWelcome>
  :s.scene==='badge'?<section className="a2x-paper a2l-badge-scene"><SketchFrame/>
   <h2 className="a2l-welcome-name">{`Welcome, ${s.identity.first.trim()}!`}</h2>
   <p className="a2l-direction">Your badge is</p>{badgeBusy?<p className="a2l-badge-busy" role="status">Choosing a badge nobody in your class has…</p>:<BadgeChip badge={s.badge}/>}
   {!s.speedOnly&&<Guide><p>{`Record your badge at the top of side 1 of your ${info.name} data sheet.`}</p></Guide>}
   <p>The leaderboard shows only your badge, never your name.</p>
   {!s.speedOnly&&<button type="button" disabled={badgeBusy} onClick={jumpSpeed}>Jump to 60-second practice</button>}<button className="ffg-primary" type="button" disabled={badgeBusy} onClick={()=>up({scene:'lesson',step:s.speedOnly?'speed':'ready'})}>{s.speedOnly?'Continue to speed round':'Next →'}</button>
  </section>
  :<>
   {!s.speedOnly&&<button type="button" onClick={jumpSpeed}>Jump to 60-second practice</button>}
   {s.speedOnly?<div className="a2l-speed-mode"><strong>60-second practice only</strong><span>Your lesson work is kept.</span><button type="button" onClick={backFromSpeed}>Return to lesson / start</button></div>:<nav className="a2l-steps" aria-label="Steps">{stepOrder.map((step,i)=><span key={step} className={step===s.step?'a2l-now':stepIndex>i?'a2l-done':''}>{stepNames[step]}</span>)}</nav>}
   {s.step==='speed'?<div className="a2x-paper"><SketchFrame/>{s.speed?<div className="a2l-card"><h2>Speed round complete</h2><p className="a2l-success">{`Points ${s.speed.points} · best streak ${s.speed.best}`}</p>{!s.speedOnly&&<Guide><p>Write your points and best streak in the Speed round box on side 2 of your data sheet.</p></Guide>}<div className="a2l-nav"><button type="button" onClick={()=>{up({speed:null});setSpeedKey(k=>k+1)}}>Play again</button>{s.speedOnly?<><button className="ffg-primary" type="button" onClick={()=>up({scene:'checkpoint',finishedAt:Date.now()})}>Get speed-round report</button></>:<button className="ffg-primary" type="button" onClick={()=>goStep('closing')}>Conclusions →</button>}</div><p className="a2l-note">Playing again replaces this score with your new one.</p></div>
    :<SpeedRound key={speedKey} sec={sec} family={s.family} badge={s.badge} hour={s.identity.hour} goOpen={s.go} again={s.speedOnly||s.speedRuns>0} onGo={()=>up({go:true})} onDone={result=>setS(old=>({...old,speed:result,speedRuns:old.speedRuns+1}))}/>}</div>
   :<section className="a2x-workspace">
    <section className="a2x-paper a2x-graph-panel"><SketchFrame/>{s.step==='plot'||s.step==='ready'?<><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">Your graph of f</span></div><PlotGraph family={s.family} points={s.points} wrong={plotHint?.bad??[]} showCurve={s.plotOk} locked={s.step!=='plot'||s.plotOk} onToggle={togglePoint}/></>
     :<><div className="a2l-graph-tools"><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ g</span></div>
      <div className="a2l-graph-buttons"><button type="button" className="a2l-points-toggle" aria-pressed={showPoints} onClick={()=>setShowPoints(v=>!v)}>{showPoints?'Points on':'Points off'}</button>
       <button type="button" aria-label="Zoom out" disabled={zoom===zoomLevels.length-1} onClick={()=>setZoom(z=>Math.min(zoomLevels.length-1,z+1))}>−</button><span className="a2l-zoom-value" data-no-translate>{`y ±${extent}`}</span><button type="button" aria-label="Zoom in" disabled={zoom===0} onClick={()=>setZoom(z=>Math.max(0,z-1))}>+</button></div></div>
      <ExplorerGraph family={graphFamily} values={lessonVars(sec,s.step==='record'?startValue[sec]:s.value)} pinned={pinned} lag={!dragging} yExtent={extent} showPoints={showPoints} onToggle={t=>setPinned(p=>p.includes(t)?p.filter(x=>x!==t):[...p,t])}/><p className="a2r-graph-note">{showPoints?'Points on f from x = 0 to 4 are labeled with their matching points on g (tap any other point to label it). Zoom out to see taller points.':'Tap a point on f or g: its matching point appears on the other graph.'}</p></>}</section>
    <section className="a2x-side">
     {stepIndex>=stepOrder.indexOf('record')?<section className="a2x-paper a2x-equations a2l-equations" aria-label="Equations"><SketchFrame/>
      <div><span className="a2x-eq-label">{lineLabels.parent}</span><Formula>{graphFamily===s.family?parentTex:lines.parent}</Formula></div>
      <div><span className="a2x-eq-label">{lineLabels.model}</span><Formula>{lines.model}</Formula></div>
      {stepIndex>=stepOrder.indexOf('explore')?<><div><span className="a2x-eq-label">{lineLabels.values}</span><Formula>{lines.values}</Formula></div><div className="a2x-final"><span className="a2x-eq-label">{lineLabels.equation}</span><Formula>{lines.equation}</Formula></div></>:null}
     </section>:null}
     {controlBox}
     <section className="a2x-paper a2l-step"><SketchFrame/>
      {s.step==='ready'?<div className="a2l-card"><h2>Get ready</h2><Guide><p>{`Turn to side 1 of your ${info.name} data sheet, both of you. Write your names and class hour at the top.`}</p></Guide><p>You are each responsible for your own answers. They can match your partner&apos;s, or be your own.</p><p className="a2l-direction">{`Your parent function: ${familyNames[s.family]}. You will graph it first.`}</p><button className="ffg-primary" type="button" onClick={()=>goStep('plot')}>Start →</button></div>
      :s.step==='plot'?<div className="a2l-card"><h2>Graph the parent function</h2><div className="a2l-prompt-tex"><Formula>{parentTex}</Formula></div><p className="a2l-direction">Tap grid intersections to plot at least 5 points: the origin and two points on each side of the y-axis.</p><p>Tap a point again to remove it.</p><p className="a2l-note" data-no-translate>{s.points.map(p=>`(${p.x}, ${p.y})`).join('  ')}</p>
       {s.plotOk?<p className="a2l-success" role="status">{`✓ Correct! You graphed ${parentPlain(s.family)}.`}</p>:plotHint?<p className="a2l-feedback" role="status">{plotHint.hint}</p>:null}
       <div className="a2l-nav">{s.plotOk?<span/>:<button type="button" onClick={()=>{setS(old=>({...old,points:[]}));setPlotHint(null)}}>Clear points</button>}{s.plotOk?<button className="ffg-primary" type="button" onClick={()=>goStep('record')}>Next →</button>:<button className="ffg-primary" type="button" disabled={s.points.length<5} onClick={checkPlot}>Check graph</button>}</div></div>
      :s.step==='record'?<div className="a2l-card"><h2>Record it</h2><Guide><p>{`Box 1: write ${parentPlain(s.family)} and graph it with your points.`}</p><p className="a2l-points" data-no-translate>{parentGraphExamples({family:s.family as 'quadratic',constant:1}).map(p=>`(${p.x}, ${p.y})`).join('  ')}</p><p>{`Box 2: write the model ${modelPlain[sec]}.`}</p></Guide>
       <button className="ffg-primary" type="button" onClick={()=>ask({title:'Boxes 1 and 2',items:[`${parentPlain(s.family)} written in Box 1`,'f graphed in Box 1 with at least 5 points',`The model ${modelPlain[sec]} written in Box 2`],next:()=>goStep('explore')})}>Next</button></div>
      :s.step==='explore'?<div className="a2l-card"><h2>Explore</h2>
       <p className="a2l-direction">{sec==='r'?'Watch the “f” notation equation and the Equation above change as you tap a = −1 and a = 1, and watch what it does to g(x).':`Watch the “f” notation equation and the Equation above change as you move the ${v} slider, and watch what it does to g(x).`}</p>
       <p className="a2l-note">Tip: tap a point on f, then change the value. Its matching point on g moves first and the curve follows.</p>
       <button className="ffg-primary" type="button" disabled={!s.moved} onClick={()=>goStep('q1',{value:startValue[sec]})}>Get your questions →</button></div>
      :q?<div className="a2l-card a2l-flip" key={q.id}>
       <p className="a2l-prompt a2l-prompt-big">{q.prompt}</p>
       {q.target?<p className={`a2x-target ${qReady?'a2x-ready':'a2l-direction'}`}>{q.target.control==='toggle'?`${qReady?'✓ Set':'Tap'}: a = ${numText(q.target.value)}`:`${qReady?'✓ Slider set':'Set the slider'}: ${q.target.key} = ${numText(q.target.value)}`}</p>:null}
       <div className="a2l-choices">{q.choices.map(c=><button key={c.id} type="button" disabled={!qReady||!!qDone?.correct} className={qDone?.choice===c.id?(qDone.correct?'a2r-correct':'a2r-wrong'):''} onClick={()=>answerQuestion(q,c.id)}>{c.tex?<Formula>{c.tex}</Formula>:c.text}</button>)}</div>
       {!qDone?null:!qDone.correct?<p className="a2l-feedback" role="status">Not quite. Try again.</p>
        :qDone.firstTry?<><p className="a2l-success" role="status">✓ Correct!</p><p className="a2l-explain">{q.explain}</p><Guide><p>{task!.message}</p></Guide>
         <button className="ffg-primary" type="button" onClick={()=>ask({title:task!.title,intro:task!.message,items:task!.items,next:()=>qIndex===0?goStep('q2',sec==='r'?{value:1}:{}):goStep('speed')})}>Next</button></>
        :<><p className="a2l-explain"><span aria-hidden="true">✓ </span>{q.explain}</p><p className="a2l-direction">{`You found it! To move on, answer a new Question ${qIndex+1} right on the first try.`}</p><button className="ffg-primary" type="button" onClick={()=>replaceQuestion(qIndex)}>{`New Question ${qIndex+1} →`}</button></>}
      </div>
      :s.step==='closing'?<>{closingDone&&!closingReview?<div className="a2l-card"><h2>Conclusions complete</h2><p className="a2l-success">{`First try: ${closingFirst}/${s.closing.length}`}</p><div className="a2l-nav"><button type="button" onClick={()=>{up({closingIndex:0});setClosingReview(true)}}>Review the conclusions</button><button className="ffg-primary" type="button" onClick={()=>goStep('check')}>Next →</button></div></div>
       :<><p className="a2l-direction">{`These are Conclusions 1–${s.closing.length} on side 2 of your data sheet. Answer each one on your sheet, then pick the same answer here.`}</p><QuestionCards questions={s.closing} answers={s.closingAnswers} onAnswer={answerClosing} index={s.closingIndex} setIndex={i=>up({closingIndex:i})} onFinish={()=>{setClosingReview(false);up({closingFinished:true})}} review={closingReview}/>{closingReview?<button type="button" onClick={()=>setClosingReview(false)}>Done reviewing</button>:null}</>}</>
      :s.step==='check'?<div className="a2l-card"><h2>Check your data sheet</h2><p className="a2l-direction">Check that everything is answered on both sides of your data sheet.</p><p>Use a checklist if you want one:</p>
       <div className="a2l-nav a2l-sheet-buttons"><button type="button" onClick={()=>ask({title:'Side 1 checklist',items:sheetChecklists(sec).side1})}>Side 1 checklist</button><button type="button" onClick={()=>ask({title:'Side 2 checklist',items:sheetChecklists(sec).side2})}>Side 2 checklist</button></div>
       <button className="ffg-primary" type="button" onClick={()=>up({scene:'checkpoint',finishedAt:Date.now(),saved:false})}>Finish →</button></div>
      :null}
     </section>
    </section>
   </section>}
   {checklist?<ChecklistDialog key={checklist.title+s.step+qIndex} list={checklist} onClose={()=>setChecklist(null)}/>:null}
  </>}
  {confirmResume&&resume&&<LocalResumeConfirm kind="resume" identity={resume.identity} onYes={confirmSaved} onNo={()=>{setConfirmResume(false);up({identity:{first:'',last:'',hour:''}})}}/>}
 </main>
}
