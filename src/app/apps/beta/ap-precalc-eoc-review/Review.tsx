'use client'
import Link from 'next/link'
import {useCallback,useEffect,useId,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'
import {connectMathBoard,loginToMathBoard,loginMessages,saveMathBoardProgress,heartbeatMathBoard,releaseMathBoardSession,submitMathBoardScore,withTimeout,HEARTBEAT_MS,type MathBoardSession} from '@/lib/mathboard/browser-report'
import {apcInfo,apcMathBoardCode,apcSlug,apcTitle,concepts,firstCalculatorQuestion,goldRun,questionCount,reviewQuestion,ruleForQuestion,typedCorrect,type Question} from '@/lib/ap-precalc-eoc-review'
import {apcReportMetadata} from '@/lib/ap-precalc-eoc-report'
import type {ScratchStroke} from '../../graph-linear/ScratchPad'
import {Graph,PlaneGraph} from './Graphs'
import {CorrectStamp,geometricBurst,reducedMotion} from './Celebrate'
import Tools,{RichText,toolTabs,type ToolTab} from './Tools'

/** AP Precalculus EOC Semester 1 Review 2026 (built from the EOC Algebra 2 review, which is left unchanged).
 *  Each of the 20 final-exam concepts has a generator. A correct answer with no help adds a small blue star to that
 *  question's button; three in a row (no help, no miss) turns it into a permanent gold star. A miss or help starts the
 *  run over, and every answered problem is followed by a new problem of the same type, so nothing can be re-answered.
 *  Score = gold stars out of 20. Desmos only on questions 18–20 (the exam's calculator section). Saved on this device
 *  (local-progress); MathBoard bridge publishes score + live view; optional Macintodd ID reports to MathBoard without names. */

export type Stat={tries:number;own:number;helped:number;missed:number;run:number;best:number;gold:boolean;version:number;hints:number;triesToGold?:number;broken?:number;saves?:number;desmosHints?:number}
/** More problems than this before a gold star (or still without one) marks a question as a struggle on the report. */
export const struggleAfter=7
/** Streak Savers are counted in quarters: start with 1 whole (4), +¼ per blue star earned (no-hint correct before gold), a save costs 1 whole. */
export type Savers={quarters:number;used:number}
export const freshSavers=():Savers=>({quarters:4,used:0})
export const minRunToSave=2
export function saverText(q:number){const w=Math.floor(q/4),r=q%4;return `${w||!r?w:''}${['','¼','½','¾'][r]}`}
export const struggled=(s:Stat)=>s.gold?(s.triesToGold??0)>struggleAfter:s.tries>struggleAfter
export type Run={version:number;selected:number;typed:string;checked:boolean;right:boolean;hints:number;dhints?:number}
type Identity={first:string;last:string;hour:string}
type Scene='welcome'|'practice'|'report'
type Saved={identity:Identity;startedAt:number|null;seed:number;current:number;stats:Record<number,Stat>;runs:Record<number,Run>;tab:ToolTab;savers?:Savers}
type Shared=Saved&{scene:Scene;completed:boolean;finishedAt:number;scratch:ScratchStroke[];calcLine:string;infoOpen:boolean}
const freshStat=():Stat=>({tries:0,own:0,helped:0,missed:0,run:0,best:0,gold:false,version:0,hints:0})
const freshRun=(version:number):Run=>({version,selected:-1,typed:'',checked:false,right:false,hints:0})
const blankIdentity={first:'',last:'',hour:''}
const APP='ap-precalc-eoc-review'

/** Plain-text view of the current problem for MathBoard's live view (a future teacher pop-out). */
function liveView(s:Shared,q:Question|null){
 const run=s.runs[s.current],stat=s.stats[s.current]??freshStat()
 return {scene:s.scene,question:s.current,of:questionCount,concept:concepts[s.current-1],prompt:q?.prompt??'',
  choices:q&&!q.typed?q.choices.map((c,i)=>`${'ABCD'[i]}. ${c.text??'(graph)'}`):[],correctChoice:q&&!q.typed?'ABCD'[q.answer]:'',
  typedPrompt:q?.typed?.label??'',typedAnswer:run?.typed??'',correctTyped:q?.typed?String(q.typed.value):'',
  selected:run&&run.selected>=0?'ABCD'[run.selected]:'',checked:!!run?.checked,result:run?.checked?(run.right?(run.hints?'correct with help':'correct'):'missed'):'',
  hintsShown:run?.hints??0,desmosHintsShown:run?.dhints??0,streakSavers:saverText((s.savers??freshSavers()).quarters),saverAvailable:(stat.broken??0)>=minRunToSave&&!stat.gold,blueStars:Math.min(stat.run,goldRun),gold:stat.gold,tool:s.tab,
  goldStars:Object.values(s.stats).filter(x=>x.gold).length,numberCorrect:Object.values(s.stats).reduce((n,x)=>n+x.own+x.helped,0)}
}
function snapshot(s:Shared,q:Question|null){
 const stats=Object.values(s.stats),gold=stats.filter(x=>x.gold).length,correct=stats.reduce((n,x)=>n+x.own+x.helped,0)
 return {app:APP,version:1,score:gold,maxScore:questionCount,isComplete:s.completed,scoreDisplay:`${gold}/${questionCount}`,totalItems:questionCount,
  answeredItems:stats.filter(x=>x.tries>0).length,correctFirstTry:stats.reduce((n,x)=>n+x.own,0),correctAfterRetry:stats.reduce((n,x)=>n+x.helped,0),longestStreak:stats.reduce((m,x)=>Math.max(m,x.best),0),
  extraData:{streakSaversLeft:saverText((s.savers??freshSavers()).quarters),streakSaversUsed:(s.savers??freshSavers()).used,goldStars:gold,numberCorrect:correct,problemsAnswered:stats.reduce((n,x)=>n+x.tries,0),missed:stats.reduce((n,x)=>n+x.missed,0),hintsUsed:stats.reduce((n,x)=>n+x.hints,0),desmosHintsUsed:stats.reduce((n,x)=>n+(x.desmosHints??0),0),currentQuestion:s.current,allGold:gold===questionCount},
  customState:{state:s,liveView:liveView(s,q)}}
}
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const int=(v:unknown,max=1e9)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max
export function readSnapshot(v:unknown):Shared|null{
 if(!obj(v)||v.app!==APP||v.version!==1||!obj(v.customState)||!obj(v.customState.state))return null
 const s=v.customState.state
 if(!['welcome','practice','report'].includes(String(s.scene))||!int(s.current,questionCount)||(s.current as number)<1||!int(s.seed,2**32)||!toolTabs.includes(s.tab as ToolTab))return null
 if(!obj(s.identity)||!['first','last','hour'].every(k=>typeof (s.identity as Record<string,unknown>)[k]==='string'))return null
 if(!obj(s.stats)||!obj(s.runs)||!Array.isArray(s.scratch)||typeof s.calcLine!=='string'||typeof s.completed!=='boolean')return null
 for(const [k,x] of Object.entries(s.stats))if(!int(Number(k),questionCount)||!obj(x)||!['tries','own','helped','missed','run','best','version','hints'].every(f=>int(x[f]))||typeof x.gold!=='boolean'||x.triesToGold!==undefined&&!int(x.triesToGold)||x.broken!==undefined&&!int(x.broken,3)||x.saves!==undefined&&!int(x.saves)||x.desmosHints!==undefined&&!int(x.desmosHints))return null
 for(const [k,x] of Object.entries(s.runs))if(!int(Number(k),questionCount)||!obj(x)||!int(x.version)||typeof x.selected!=='number'||x.selected<-1||x.selected>3||typeof x.typed!=='string'||(x.typed as string).length>40||typeof x.checked!=='boolean'||typeof x.right!=='boolean'||!int(x.hints,5)||x.dhints!==undefined&&!int(x.dhints,5))return null
 if(s.savers!==undefined&&(!obj(s.savers)||!int(s.savers.quarters,400)||!int(s.savers.used,400)))return null
 if(s.scratch.length>800||!s.scratch.every(x=>obj(x)&&int(x.id)&&typeof x.erase==='boolean'&&typeof x.path==='string'&&/^[MLl0-9.,\s-]*$/.test(x.path as string)))return null
 return {savers:(s.savers as Savers|undefined)??freshSavers(),identity:s.identity as Identity,startedAt:typeof s.startedAt==='number'?s.startedAt:null,seed:s.seed as number,current:s.current as number,stats:s.stats as Record<number,Stat>,runs:s.runs as Record<number,Run>,tab:s.tab as ToolTab,
  scene:s.scene as Scene,completed:s.completed,finishedAt:typeof s.finishedAt==='number'?s.finishedAt:0,scratch:s.scratch as ScratchStroke[],calcLine:s.calcLine.slice(0,60),infoOpen:s.infoOpen===true}
}

function SaverToken(){
 return <svg className="apc-token" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#ffd76a" stroke="#8a5a00" strokeWidth="2"/><circle cx="16" cy="16" r="10.5" fill="none" stroke="#b8860b" strokeWidth="1.4" strokeDasharray="2 2"/><path d="M16 8.5C19 10 21 10.3 23 10.2C23 17 20.4 21.3 16 23.6C11.6 21.3 9 17 9 10.2C11 10.3 13 10 16 8.5Z" fill="#2f6fc0" stroke="#163f78" strokeWidth="1.2"/><path d="M16 12L17.3 15H20.4L17.9 16.9L18.8 20L16 18.1L13.2 20L14.1 16.9L11.6 15H14.7Z" fill="#fff"/></svg>
}
function GoldStar({n,pop}:{n:number;pop:boolean}){
 return <svg className={`apc-gold ${pop?'apc-pop':''}`} viewBox="0 0 60 58" aria-hidden="true"><path d="M30 2L38.2 19.6L57.4 21.9L43.2 35.1L47 54.1L30 44.6L13 54.1L16.8 35.1L2.6 21.9L21.8 19.6Z" fill="#f6c343" stroke="#8a5a00" strokeWidth="2.4" strokeLinejoin="round"/><path d="M30 7L36.5 21.5L52 23.4" fill="none" stroke="#fff6c9" strokeWidth="2.4" strokeLinecap="round" opacity=".8"/><text x="30" y="38" textAnchor="middle">{n}</text></svg>
}
function BlueStar({on,pop}:{on:boolean;pop:boolean}){
 return <svg className={`apc-blue ${on?'apc-blue-on':''} ${pop?'apc-pop':''}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8L15 8.4L22.2 9.2L16.8 14L18.3 21.2L12 17.6L5.7 21.2L7.2 14L1.8 9.2L9 8.4Z"/></svg>
}

function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const el=dialog.current;if(!el)return;if(open&&!el.open)el.showModal();if(!open&&el.open)el.close()},[open])
 return <>
  <button className="apc-info" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}>i</button>
  <dialog ref={dialog} className="apc-dialog" aria-labelledby={title} onCancel={e=>{e.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this review</h2><button type="button" className="apc-btn apc-btn-small" aria-label="Close information" onClick={()=>onOpenChange(false)}>×</button></header>
   <ul>{apcInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

export default function Review(){
 const [identity,setIdentity]=useState<Identity>(blankIdentity),[scene,setScene]=useState<Scene>('welcome')
 const [seed,setSeed]=useState(0),[startedAt,setStartedAt]=useState<number|null>(null),[finishedAt,setFinishedAt]=useState(0),[completed,setCompleted]=useState(false)
 const [current,setCurrent]=useState(1),[stats,setStats]=useState<Record<number,Stat>>({}),[runs,setRuns]=useState<Record<number,Run>>({})
 const [tab,setTab]=useState<ToolTab>('scratch'),[scratch,setScratch]=useState<ScratchStroke[]>([]),[calcLine,setCalcLine]=useState(''),[desmos,setDesmos]=useState<unknown>(null)
 const [infoOpen,setInfoOpen]=useState(false),[entryError,setEntryError]=useState(''),[saved,setSaved]=useState<{data:Saved;savedAt:number}|null>(null),[storageOff,setStorageOff]=useState(false),[confirm,setConfirm]=useState<'stop'|'resume'|null>(null)
 const [revision,setRevision]=useState(0),[stamp,setStamp]=useState(''),[pop,setPop]=useState<{n:number;at:number}|null>(null),[banner,setBanner]=useState<{text:string;at:number}|null>(null)
 const [readOnly,setReadOnly]=useState(false),[savers,setSavers]=useState<Savers>(freshSavers),[saverFlash,setSaverFlash]=useState(0)
 const [macintoddID,setMacintoddID]=useState(''),[mbSession,setMbSession]=useState<MathBoardSession|null>(null)
 const [connectingMB,setConnectingMB]=useState(false)
 const [firebaseSaved,setFirebaseSaved]=useState<{state:Shared;savedMs:number|null;session:MathBoardSession}|null>(null)
 const [confirmStartOver,setConfirmStartOver]=useState(false),[loginFail,setLoginFail]=useState('')
 const sentFor=useRef<{at:number;sent:Promise<boolean>}|null>(null)
 const answerRef=useRef<HTMLInputElement>(null),caret=useRef<{s:number;e:number}|null>(null),top=useRef<HTMLDivElement>(null),interacted=useRef(false),pending=useRef<number|null>(null),latest=useRef<ReturnType<typeof snapshot>|null>(null),mbHiddenTimer=useRef<number|null>(null)
 const name=`${identity.first.trim()} ${identity.last.trim()}`

 const stat=stats[current]??freshStat(),run=runs[current]??freshRun(stat.version),dShown=run.dhints??0
 const q=scene==='welcome'?null:reviewQuestion(current,seed,run.version)
 const all=Object.values(stats),gold=all.filter(s=>s.gold).length,numberCorrect=all.reduce((n,s)=>n+s.own+s.helped,0)
 const shared:Shared={savers,identity,startedAt,seed,current,stats,runs,tab,scene,completed,finishedAt,scratch,calcLine,infoOpen}

 // Local save on this device (no desmos/scratch: they are per-session tools).
 useEffect(()=>{const s=loadProgress<Saved>(apcSlug);if(s)queueMicrotask(()=>setSaved(s))},[])
 // Pre-warm Firebase so login is instant when student submits.
 useEffect(()=>{connectMathBoard().catch(()=>{})},[])
 useEffect(()=>{if(scene!=='practice'||readOnly)return;if(!saveProgress<Saved>(apcSlug,{identity,startedAt,seed,current,stats,runs,tab,savers}))queueMicrotask(()=>setStorageOff(true));if(mbSession){const g=Object.values(stats).filter(s=>s.gold).length,a=Object.values(stats).filter(s=>s.tries>0).length;saveMathBoardProgress(mbSession,snapshot(shared,q),{currentScore:g,questionsAnswered:a,possible:questionCount}).catch(()=>{})}},[scene,identity,startedAt,seed,current,stats,runs,tab,savers,readOnly,mbSession])

 // MathBoard bridge: never publish on load or restore; coalesce live changes in a 50 ms window.
 const apply=useCallback((s:Shared,desmosState:unknown)=>{
  if(pending.current!==null){clearTimeout(pending.current);pending.current=null}
  interacted.current=false
  setSavers(s.savers??freshSavers());setIdentity(s.identity);setStartedAt(s.startedAt);setSeed(s.seed);setCurrent(s.current);setStats(s.stats);setRuns(s.runs);setTab(s.tab);setScene(s.scene);setCompleted(s.completed);setFinishedAt(s.finishedAt);setScratch(s.scratch);setCalcLine(s.calcLine);setInfoOpen(s.infoOpen);setDesmos(desmosState??null);setStamp('');setRevision(n=>n+1)
 },[])
 useEffect(()=>{
  const bridge=installLessonBridge(window as LessonMathBoardWindow)
  if(bridge.displayOnly)queueMicrotask(()=>setReadOnly(true))
  const arm=(e:Event)=>{if(e.isTrusted)interacted.current=true},events=['pointerdown','keydown','input','click','wheel']
  events.forEach(n=>window.addEventListener(n,arm,true))
  const disconnect=bridge.listen(v=>{const s=readSnapshot(v);if(!s)return false;const st=obj(v)&&obj(v.customState)?(v.customState as Record<string,unknown>).desmos:null;apply(s,st);return true})
  const flush=()=>{if(pending.current!==null){clearTimeout(pending.current);pending.current=null;send()}}
  window.addEventListener('pagehide',flush)
  return()=>{disconnect();events.forEach(n=>window.removeEventListener(n,arm,true));window.removeEventListener('pagehide',flush)}
 },[apply])
 function send(){const host=window as LessonMathBoardWindow;if(!latest.current||!host.MathBoardApplet||!host.mathBoardLessonBridge?.canPublish())return;host.MathBoardApplet.publishState?.(latest.current)}
 useEffect(()=>{
  const snap=snapshot(shared,q);latest.current={...snap,customState:{...snap.customState,desmos} as typeof snap.customState}
  const host=window as LessonMathBoardWindow
  if(!interacted.current||readOnly||!host.MathBoardApplet||!host.mathBoardLessonBridge?.canPublish())return
  if(pending.current===null)pending.current=window.setTimeout(()=>{pending.current=null;send()},50)
 })

 useEffect(()=>{if(!banner)return;const t=setTimeout(()=>setBanner(null),3800);return()=>clearTimeout(t)},[banner])
 useEffect(()=>{if(!mbSession)return;const id=setInterval(()=>heartbeatMathBoard(mbSession).catch(()=>{}),HEARTBEAT_MS);return()=>clearInterval(id)},[mbSession])
 // Release session when student leaves or hides the tab; re-activate on return.
 useEffect(()=>{
  if(!mbSession)return
  const onVis=()=>{
   if(document.hidden){
    // Grace period: if still hidden after 90 s, mark session inactive in MathBoard
    mbHiddenTimer.current=window.setTimeout(()=>{releaseMathBoardSession(mbSession).catch(()=>{});mbHiddenTimer.current=null},90000)
   } else {
    if(mbHiddenTimer.current!==null){clearTimeout(mbHiddenTimer.current);mbHiddenTimer.current=null}
    heartbeatMathBoard(mbSession).catch(()=>{})
   }
  }
  const onHide=()=>{
   releaseMathBoardSession(mbSession).catch(()=>{})
   if(mbHiddenTimer.current!==null){clearTimeout(mbHiddenTimer.current);mbHiddenTimer.current=null}
  }
  document.addEventListener('visibilitychange',onVis)
  window.addEventListener('pagehide',onHide)
  return()=>{
   document.removeEventListener('visibilitychange',onVis)
   window.removeEventListener('pagehide',onHide)
   if(mbHiddenTimer.current!==null){clearTimeout(mbHiddenTimer.current);mbHiddenTimer.current=null}
  }
 },[mbSession])

 function startFresh(){
  clearProgress(apcSlug);setSaved(null);setLoginFail('');setSeed(Math.floor(Math.random()*2**31));setStartedAt(Date.now());setStats({});setRuns({});setSavers(freshSavers());setCurrent(1);setTab('scratch');setScratch([]);setCalcLine('');setCompleted(false);setFirebaseSaved(null);setEntryError('');setScene('practice')
 }
 function applyFirebaseState(d:Shared,session:MathBoardSession){
  setMbSession(session);setIdentity(d.identity);setStartedAt(d.startedAt);setSeed(d.seed);setCurrent(d.current);setStats(d.stats);setRuns(d.runs??{});setSavers(d.savers??freshSavers());setTab(d.tab??'scratch');setScratch(d.scratch??[]);setCalcLine(d.calcLine??'');setCompleted(d.completed);clearProgress(apcSlug);setSaved(null);setFirebaseSaved(null);setScene('practice')
 }
 async function begin(){
  if(connectingMB||firebaseSaved)return
  if(!identity.first.trim()||!identity.last.trim()||!/^[1-8]$/.test(identity.hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  setEntryError('')
  if(macintoddID.trim()){
   setConnectingMB(true)
   const r=await loginToMathBoard<unknown>(apcMathBoardCode,macintoddID.trim()).catch(()=>null)
   setConnectingMB(false)
   if(!r?.ok){setLoginFail(r?.message??loginMessages.offline);return}
   const fbState=r.progress?readSnapshot(r.progress.data):null
   if(fbState){setFirebaseSaved({state:fbState,savedMs:r.progress!.savedMs,session:r.session});return}
   setMbSession(r.session)
  }
  startFresh()
 }
 function resumeFromLocal(){
  const s=loadProgress<Saved>(apcSlug);setSaved(null);if(!s){setEntryError('The saved session has expired or is no longer available.');return}
  const d=s.data;setIdentity(d.identity);setStartedAt(d.startedAt);setSeed(d.seed);setCurrent(d.current);setStats(d.stats);setRuns(d.runs??{});setSavers(d.savers??freshSavers());setTab(d.tab??'scratch');setScratch([]);setCompleted(false);setScene('practice')
 }
 function resume(){
  setConfirm(null)
  if(macintoddID.trim()){
   setConnectingMB(true)
   loginToMathBoard<unknown>(apcMathBoardCode,macintoddID.trim()).then(r=>{
    setConnectingMB(false)
    if(r.ok){
     const fbState=r.progress?readSnapshot(r.progress.data):null
     if(fbState){applyFirebaseState(fbState,r.session);return}
     setMbSession(r.session)
    }
    resumeFromLocal()
   }).catch(()=>{setConnectingMB(false);resumeFromLocal()})
  } else {
   resumeFromLocal()
  }
 }
 function stop(){setConfirm(null);if(mbSession){releaseMathBoardSession(mbSession).catch(()=>{});setMbSession(null)}if(!saveProgress<Saved>(apcSlug,{identity,startedAt,seed,current,stats,runs,tab,savers})){setStorageOff(true);return}setSaved(loadProgress<Saved>(apcSlug));setIdentity(blankIdentity);setScene('welcome')}
 function go(n:number){if(n===current)return;caret.current=null;setCurrent(n);if(n<firstCalculatorQuestion&&tab==='desmos')setTab('scratch');setScratch([]);setCalcLine('');setStamp('');top.current?.scrollIntoView({block:'start',behavior:reducedMotion()?'auto':'smooth'})}
 function setRun(change:Partial<Run>){setRuns(r=>({...r,[current]:{...(r[current]??freshRun(stat.version)),...change}}))}
 function another(){caret.current=null;setRuns(r=>({...r,[current]:freshRun(stat.version)}));setScratch([]);setCalcLine('');setStamp('')}
 function check(){
  if(!q||run.checked||readOnly)return
  if(q.typed?!run.typed.trim():run.selected<0)return
  const right=q.typed?typedCorrect(q,run.typed):run.selected===q.answer,own=right&&run.hints===0,nextRun=own?stat.run+1:0,newGold=!stat.gold&&nextRun>=goldRun
  const next:Stat={...stat,tries:stat.tries+1,own:stat.own+(own?1:0),helped:stat.helped+(right&&!own?1:0),missed:stat.missed+(right?0:1),run:nextRun,best:Math.max(stat.best,nextRun),gold:stat.gold||newGold,version:Math.max(stat.version,run.version+1),hints:stat.hints+run.hints,...(run.dhints?{desmosHints:(stat.desmosHints??0)+run.dhints}:{}),broken:!right&&!stat.gold&&stat.run>=minRunToSave?stat.run:0,...(newGold?{triesToGold:stat.tries+1}:{})}
  setStats(s=>({...s,[current]:next}));setRun({checked:true,right})
  if(right)setStamp(`${current}-${run.version}`)
  if(own){const at=Date.now();setPop({n:current,at})}
  if(own&&!stat.gold){setSavers(v=>({...v,quarters:v.quarters+1}));setSaverFlash(Date.now())}
  if(newGold){
   const count=gold+1,n=current
   window.setTimeout(()=>geometricBurst(document.getElementById(`apc-nav-${n}`),count===questionCount?60:30),80)
   if(count===questionCount){window.setTimeout(()=>geometricBurst(document.querySelector('.apc-progress'),60),500);window.setTimeout(()=>geometricBurst(document.querySelector('.apc-problem'),60),1000)}
   setBanner({at:Date.now(),text:count===questionCount?`All ${questionCount} gold stars! You are ready for the AP final.`:count===1?`Your first gold star! Question ${n} is done.`:count===questionCount/2?`Halfway there: ${count} gold stars!`:count===questionCount-1?'One more gold star to go!':`Gold star on question ${n}!`})
  }
 }
 function spendSaver(){
  if(readOnly||stat.gold||(stat.broken??0)<minRunToSave||savers.quarters<4)return
  const restored=stat.broken??0
  setStats(s=>({...s,[current]:{...stat,run:restored,best:Math.max(stat.best,restored),broken:0,saves:(stat.saves??0)+1}}));setSavers(v=>({quarters:v.quarters-4,used:v.used+1}));setSaverFlash(Date.now())
  setBanner({at:Date.now(),text:`Streak saved! You still have ${restored} blue stars.`})
 }
 /** On-screen keypad typing at the answer box's cursor (the iPad keyboard is suppressed with inputMode=none). */
 function keyIn(k:string){
  if(readOnly||run.checked)return
  const el=answerRef.current,v=run.typed,focused=!!el&&document.activeElement===el
  const s0=focused?el.selectionStart??v.length:caret.current?.s??v.length,e0=focused?el.selectionEnd??v.length:caret.current?.e??v.length
  let next=v,at=s0
  if(k==='⌫'){if(s0!==e0)next=v.slice(0,s0)+v.slice(e0);else if(s0>0){next=v.slice(0,s0-1)+v.slice(s0);at=s0-1}}
  else if(k==='←')at=Math.max(0,s0-1)
  else if(k==='→')at=Math.min(v.length,e0+1)
  else if(k==='clear'){next='';at=0}
  else{const ch=k==='−'?'-':k;next=(v.slice(0,s0)+ch+v.slice(e0)).slice(0,20);at=Math.min(next.length,s0+ch.length)}
  caret.current={s:at,e:at}
  if(next!==v)setRun({typed:next})
  requestAnimationFrame(()=>{const box=answerRef.current;if(!box)return;box.focus({preventScroll:true});box.setSelectionRange(at,at)})
 }
 function report(){setFinishedAt(Date.now());setScene('report')}
 /** MathBoard record: sent once per completion record (re-rating a reflection reuses it). Never the name or class hour. */
 async function sendToMathBoard(reflection:{confidence:number;difficulty:number;question:string}){
  setCompleted(true)
  if(!mbSession)return [macintoddID.trim()?'Not sent to MathBoard (not connected). Turn in this completion record as usual.':'No Macintodd ID entered. Turn in this completion record as usual.']
  if(sentFor.current?.at!==finishedAt){
   const {score,possible,metadata}=apcReportMetadata({stats,savers,startedAt,finishedAt,reflection})
   const sent=withTimeout(submitMathBoardScore(mbSession,score,possible,metadata),12000).then(()=>true,()=>false)
   sentFor.current={at:finishedAt,sent}
   sent.then(ok=>{if(!ok){if(sentFor.current?.sent===sent)sentFor.current=null;return}
    saveMathBoardProgress(mbSession,snapshot({...shared,completed:true},q),{currentScore:gold,questionsAnswered:all.filter(x=>x.tries>0).length,possible:questionCount}).catch(()=>{})})
  }
  return [(await sentFor.current!.sent)?'Sent to MathBoard ✓':'Not sent to MathBoard. Turn in this completion record as usual.']
 }

 if(scene==='report'){
  const reportStats=[{label:'Gold stars',value:`${gold}/${questionCount}`},{label:'Number correct',value:numberCorrect},{label:'Problems answered',value:all.reduce((n,s)=>n+s.tries,0)},{label:'Hints used',value:all.reduce((n,s)=>n+s.hints,0)},{label:'Desmos hints used',value:all.reduce((n,s)=>n+(s.desmosHints??0),0)},{label:'Streak Savers used',value:savers.used},{label:'Streak Savers left',value:saverText(savers.quarters)},{label:`Struggled (more than ${struggleAfter} tries)`,value:all.filter(struggled).length}]
  const results={title:'Results by question',legend:`★ gold = 3 correct in a row with no hint · blue stars = current run · tries = problems answered (to the gold star, if earned) · red ! = more than ${struggleAfter} tries without or before the gold star`,
   cells:concepts.map((label,i)=>{const s=stats[i+1]??freshStat();return {n:i+1,label,practiced:s.tries>0,gold:s.gold,blue:Math.min(s.run,goldRun),tries:s.gold&&s.triesToGold?s.triesToGold:s.tries,flag:struggled(s)}})}
  return <div className="apc-report"><CompletionFlow key={finishedAt} readOnly={readOnly} timing={{startedAt,endedAt:finishedAt}} slug={apcSlug} name={name} hour={identity.hour} completedAt={finishedAt} score={`${gold}/${questionCount} gold stars`} stats={reportStats} results={results} reflectionsSideBySide
   details={['A gold star means three practice problems of that question type answered correctly in a row with no help.','Every problem was new, made to match a concept on the AP Precalculus semester 1 final.']}
   beforeRecord={sendToMathBoard} onReturn={()=>setScene('practice')} onImageSaved={()=>clearProgress(apcSlug)}/></div>
 }

 const stampOn=!!q&&run.checked&&run.right&&stamp===`${current}-${run.version}`
 return <main className={`apc-app ${readOnly?'apc-readonly':''}`} inert={readOnly?true:undefined}>
  <header className="apc-header">
   <div><Link href="/apps/beta" className="apc-back">← Beta apps</Link><p className="apc-eyebrow">AP PRECALCULUS · SEMESTER 1 FINAL REVIEW</p><div className="apc-title-row"><h1>{apcTitle}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>
   {scene!=='welcome'&&<div className="apc-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{identity.hour}</b></span></div>}
  </header>
  {scene==='welcome'?<SkillWelcome catchphrase="Ready for the final? Earn your gold stars." subtitle="20 question types, a new problem every time" skill="Review every concept on the AP Precalculus semester 1 final: polynomial and rational functions, zeros, asymptotes, end behavior, transformations and rates of change."
    visual={<PlaneGraph spec={{kind:'plane',x:[-4,4],y:[-4,4],curves:[{kind:'poly',coef:[0,-1.5,0,0.5],from:-2.4,to:2.4,tone:'blue'}],points:[{x:-1,y:1,label:'max'},{x:1,y:-1,label:'min'}]}} label="The cubic y = one half x cubed minus three halves x, with a relative maximum at (-1, 1) and a relative minimum at (1, -1)."/>}
    goal={<><p className="apc-goal-line"><span className="apc-goal-stars"><BlueStar on pop={false}/><BlueStar on pop={false}/><BlueStar on pop={false}/></span> in a row <span aria-hidden="true">→</span> <GoldStar n={1} pop={false}/></p><p>A gold star on every question <strong>{questionCount}</strong></p></>}
    scoreNote="Score = gold stars out of 20. A blue star needs a correct answer with no help; a miss or a hint starts the three over. Streak Savers: start with 1, earn ¼ per blue star, and use one to keep 2 blue stars after a miss.">
   <form onSubmit={e=>{e.preventDefault();begin()}}>
    {saved&&<div className="apc-saved" role="status"><p><strong>Saved work on this device:</strong> <span data-no-translate>{`${saved.data.identity.first} ${saved.data.identity.last}`}</span>{` · hour ${saved.data.identity.hour} · ${new Date(saved.savedAt).toLocaleString()}`}</p><button type="button" className="apc-btn apc-btn-go" onClick={()=>{setIdentity(saved.data.identity);setConfirm('resume')}}>Continue</button><button type="button" className="apc-btn" onClick={()=>{if(macintoddID.trim()&&!confirmStartOver){setConfirmStartOver(true);return}clearProgress(apcSlug);setSaved(null);setConfirmStartOver(false)}}>{confirmStartOver?'Yes, start fresh':'Start over'}</button>{confirmStartOver&&<><button type="button" className="apc-btn" onClick={()=>setConfirmStartOver(false)}>Keep my progress</button><p role="alert" className="apc-error">Starting fresh will disconnect your MathBoard session. Submitted scores are not affected.</p></>}</div>}
    <SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/>
    <div className="skill-welcome-fields"><label>Macintodd ID <span className="apc-muted">(optional)</span><input type="text" value={macintoddID} onChange={e=>{setMacintoddID(e.target.value);setLoginFail('')}} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} data-no-translate placeholder="optional — for MathBoard"/></label></div>
    {loginFail&&<div className="apc-saved" role="alert"><p><strong>{loginFail}</strong></p><p>Fix your ID and press Start again, or practice without MathBoard. You will still get your completion record.</p><button type="button" className="apc-btn" onClick={()=>{setMbSession(null);startFresh()}}>Start without MathBoard</button></div>}
    {firebaseSaved
     ?<div className="apc-saved" role="status">
       <p><strong>MathBoard has your saved progress</strong> from {firebaseSaved.savedMs?new Date(firebaseSaved.savedMs).toLocaleString():'a previous session'}.</p>
       <button type="button" className="apc-btn apc-btn-go" onClick={()=>applyFirebaseState(firebaseSaved.state,firebaseSaved.session)}>Resume from MathBoard</button>
       <button type="button" className="apc-btn" onClick={()=>{setFirebaseSaved(null);startFresh()}}>Start fresh instead</button>
      </div>
     :<button className="skill-welcome-start" type="submit" disabled={connectingMB}>{connectingMB?'Connecting to MathBoard…':'Start Skill Practice'}{!connectingMB&&<span aria-hidden="true">→</span>}</button>}
    {entryError&&<p role="alert" className="apc-error">{entryError}</p>}
    <p className="apc-muted">Your name and work are saved only on this device, until you finish or for 7 days. With a Macintodd ID, your progress and results (never your name or class hour) also go to MathBoard.</p>
   </form>
  </SkillWelcome>
  :q&&<>
   <div ref={top} className="apc-progress">
    <p className="apc-goal"><span className="apc-goal-stars" aria-hidden="true"><BlueStar on pop={false}/><BlueStar on pop={false}/><BlueStar on pop={false}/></span> <span>3 blue stars in a row = 1 gold star.</span> <strong>Get a gold star on all {questionCount} questions!</strong></p>
    <div className="apc-stat"><span>Number correct</span><strong data-no-translate>{numberCorrect}</strong></div>
    <div key={saverFlash} className={`apc-stat apc-stat-saver ${saverFlash?'apc-saver-flash':''}`} title="Streak Savers: start with 1, earn ¼ for each blue star. Use one after missing with 2 blue stars in a row."><span>Streak Savers</span><strong data-no-translate><SaverToken/>{saverText(savers.quarters)}</strong></div>
    <div className="apc-stat apc-stat-gold"><span>Gold stars</span><strong data-no-translate>{gold}<small>/{questionCount}</small></strong></div>
    <button type="button" className="apc-btn" onClick={report}>Get grade report</button>
   </div>
   <nav className="apc-nav" aria-label="Questions">{concepts.map((c,i)=>{const n=i+1,s=stats[n]??freshStat(),popping=pop?.n===n
    return <button key={n} id={`apc-nav-${n}`} type="button" aria-current={n===current?'step':undefined} className={`apc-nav-btn ${s.gold?'apc-nav-gold':''}`} title={c}
     aria-label={`Question ${n}: ${c}. ${s.gold?'Gold star earned.':`${Math.min(s.run,goldRun)} of 3 blue stars.`}`} onClick={()=>go(n)}>
     {s.gold?<GoldStar n={n} pop={popping}/>:<><b data-no-translate>{n}</b><span className="apc-mini">{[0,1,2].map(k=><BlueStar key={k} on={s.run>k} pop={popping&&k===s.run-1}/>)}</span></>}
    </button>})}</nav>
   {banner&&<div key={banner.at} className="apc-banner" role="status">{banner.text}</div>}
   <div className="apc-workspace">
    <section className="apc-paper apc-problem" aria-labelledby="apc-prompt">
     <div className="apc-problem-head"><span className="apc-qnum" data-no-translate>{current}</span><span className="apc-chip">{concepts[current-1]}</span>{current>=firstCalculatorQuestion&&<span className="apc-calc-badge">Calculator</span>}
      <span className="apc-run" aria-label={stat.gold?'Gold star earned':`${Math.min(stat.run,goldRun)} of 3 in a row`}>{stat.gold?'Gold star ✓':<>{[0,1,2].map(k=><BlueStar key={k} on={stat.run>k} pop={false}/>)}</>}</span></div>
     <h2 id="apc-prompt">{q.prompt.split('\n').map((line,i)=><span key={i} className="apc-line"><RichText text={line}/></span>)}</h2>
     {q.graph&&<div className="apc-figure"><Graph spec={q.graph}/></div>}
     {q.table&&<div className="apc-table-wrap"><table className="apc-table"><tbody>{q.table.rowLabels.map((label,r)=><tr key={label}><th scope="row">{label}</th>{q.table!.columns[r].map((v,c)=><td key={c} data-no-translate>{v}</td>)}</tr>)}</tbody></table></div>}
     <div className="apc-answer-area">
      {q.typed?<label className="apc-typed"><span><RichText text={`$${q.typed.label.replace(/=$/,'').trim()}$`}/> =</span>
        <input ref={answerRef} value={run.typed} disabled={run.checked} inputMode="none" onFocus={()=>{if(!readOnly)setTab('keypad')}} onSelect={e=>{caret.current={s:e.currentTarget.selectionStart??0,e:e.currentTarget.selectionEnd??0}}} autoComplete="off" spellCheck={false} maxLength={20} placeholder="Tap here, then use the keypad" aria-label="Your answer"
         className={run.checked?(run.right?'apc-right':'apc-wrong'):''} onChange={e=>setRun({typed:e.target.value})} onKeyDown={e=>{if(e.key==='Enter')check()}}/>{q.typed.unit&&<span>{q.typed.unit}</span>}</label>
       :<div className={`apc-choices ${q.choices.some(c=>c.graph?.kind==='plane')?'apc-choices-graphs':''}`}>{q.choices.map((c,i)=><button key={`${q.id}-${i}`} type="button" disabled={run.checked} aria-pressed={run.selected===i}
         className={`apc-choice ${run.checked?(i===q.answer?'apc-right':i===run.selected?'apc-wrong':'apc-dim'):run.selected===i?'apc-picked':''}`} onClick={()=>setRun({selected:i})}>
         <b className="apc-letter" aria-hidden="true">{'ABCD'[i]}</b><span className="apc-choice-body">{c.graph?<Graph spec={c.graph} small/>:<RichText text={c.text??''}/>}</span></button>)}</div>}
      {stampOn&&<CorrectStamp key={stamp}/>}
     </div>
     {!run.checked&&(stat.broken??0)>=minRunToSave&&!stat.gold&&<div className="apc-saver-offer" role="group" aria-label="Streak Saver">
       <SaverToken/><p>{savers.quarters>=4?<>You had <b>{stat.broken} blue stars</b> in a row. Use a Streak Saver to keep them; get the next one right for your gold star.</>:<>You had <b>{stat.broken} blue stars</b> in a row, but you need a whole Streak Saver (you have {saverText(savers.quarters)}). Each blue star earns ¼.</>}</p>
       <button type="button" className="apc-btn apc-btn-saver" disabled={savers.quarters<4||readOnly} onClick={spendSaver}>Use a Streak Saver</button></div>}
     {!run.checked&&<div className="apc-actions"><button type="button" className="apc-btn apc-btn-go apc-btn-big" disabled={q.typed?!run.typed.trim():run.selected<0} onClick={check}>Check answer</button></div>}
     {!run.checked&&<section className="apc-help" aria-label="Help">
      {q.hints.slice(0,run.hints).map((h,i)=><p key={i}><b>{`Hint ${i+1}.`}</b> <RichText text={h}/></p>)}
      {(q.desmosHints??[]).slice(0,dShown).map((h,i)=><p key={`d${i}`} className="apc-desmos-hint"><b>{`Desmos hint ${i+1}.`}</b> <RichText text={h}/></p>)}
      <div className="apc-help-buttons">
       {run.hints<q.hints.length&&<button type="button" className="apc-btn apc-btn-small" onClick={()=>setRun({hints:run.hints+1})}>{run.hints?'Another hint':'I need a hint'}</button>}
       {q.desmosHints?.length?dShown<q.desmosHints.length&&<button type="button" className="apc-btn apc-btn-small apc-btn-desmos" disabled={readOnly} onClick={()=>{setRun({dhints:dShown+1});setTab('desmos')}}>{dShown?'Next Desmos hint':'Desmos hint'}</button>
        :null}
      </div>
      <p className="apc-muted">{run.hints?'Hints are free. This problem will not add a blue star; your next one can.':q.desmosHints?.length?'Hints are free, but a blue star needs a correct answer with no hint. Desmos hints do not cost a blue star.':'Hints are free, but a blue star needs a correct answer with no hint. No calculator on this question, as on the exam.'}</p>
     </section>}
     {run.checked&&<div className={`apc-feedback ${run.right?'apc-feedback-right':'apc-feedback-miss'}`} role="status">
      <strong>{run.right?(run.hints?'Correct, with a hint.':'Correct!'):'Not this time.'}</strong>
      {run.right&&!run.hints&&!stat.gold&&<p>{`Blue star ${Math.min(stat.run,goldRun)} of 3. +¼ Streak Saver.`}</p>}
      {run.right&&run.hints>0&&<p>Try a new one on your own to start your blue stars.</p>}
      {!run.right&&<p>{q.typed?<>Correct answer: <b data-no-translate>{Number.isInteger(q.typed.value)?q.typed.value:`${q.typed.value.toFixed(4).replace(/0+$/,'')}…`}</b></>:<>Correct answer: <b>{`(${'ABCD'[q.answer]})`}</b></>} {(stat.broken??0)>=minRunToSave&&!stat.gold?'Your blue stars start over unless you use a Streak Saver.':'Your blue stars start over.'} Here is a replacement problem to try next.</p>}
      {(stat.broken??0)>=minRunToSave&&!stat.gold&&<div className="apc-saver-offer" role="group" aria-label="Streak Saver">
       <SaverToken/><p>{savers.quarters>=4?<>You had <b>{stat.broken} blue stars</b> in a row. Use a Streak Saver to keep them; get the next one right for your gold star.</>:<>You had <b>{stat.broken} blue stars</b> in a row, but you need a whole Streak Saver (you have {saverText(savers.quarters)}). Each blue star earns ¼.</>}</p>
       <button type="button" className="apc-btn apc-btn-saver" disabled={savers.quarters<4||readOnly} onClick={spendSaver}>Use a Streak Saver</button></div>}
      <details className="apc-solution" open={!run.right}><summary>Worked solution</summary>{q.solution.map((s,i)=><p key={i}><RichText text={s}/></p>)}</details>
     </div>}
     {run.checked&&<div className="apc-next">
      <button type="button" className={`apc-btn ${stat.gold?'':'apc-btn-go'} apc-btn-big`} onClick={another}>{run.right?`New question ${current} problem`:'Try the replacement problem'}</button>
      {current<questionCount?<button type="button" className={`apc-btn ${stat.gold?'apc-btn-go':''}`} onClick={()=>go(current+1)}>{`Go to question ${current+1} →`}</button>:<button type="button" className={`apc-btn ${stat.gold?'apc-btn-go':''}`} onClick={report}>Get grade report →</button>}
      <p className="apc-muted">{stat.gold?'This question has its gold star. Move on, or keep practicing.':'Three correct in a row with no hint earns the gold star. You can jump to any question at any time.'}</p>
     </div>}
    </section>
    <Tools tab={tab} onTab={setTab} readOnly={readOnly} revision={revision} desmos={desmos} onDesmos={setDesmos} problemLatex={q.desmos}
     scratch={scratch} onScratch={setScratch} scratchKey={`${current}-${revision}`} typedLabel={q.typed?.label} answerLocked={run.checked}
     onAnswerKey={keyIn} onCheck={check} canCheck={!!run.typed.trim()&&!run.checked} rule={ruleForQuestion[current-1]} desmosOpen={current>=firstCalculatorQuestion}
     save={<div className="apc-save"><h3>Your progress</h3><p className="apc-save-name" data-no-translate>{name}</p><p>Class hour <b data-no-translate>{identity.hour}</b></p>
      <dl><div><dt>Gold stars</dt><dd>{`${gold}/${questionCount}`}</dd></div><div><dt>Number correct</dt><dd>{numberCorrect}</dd></div></dl>
      <button type="button" className="apc-btn apc-btn-go" onClick={()=>setConfirm('stop')}>Stop &amp; resume later</button><p className="apc-muted">Your work is saved on this device for seven days from the first save.</p>
      {storageOff&&<p role="alert" className="apc-error">Saving is unavailable. Keep this tab open.</p>}
      <button type="button" className="apc-btn" onClick={report}>Get my completion record</button><p className="apc-muted">Turn in the completion record when you finish. You can return to practice from it.</p></div>}/>
   </div>
  </>}
  {confirm==='stop'&&<LocalResumeConfirm kind="stop" message={mbSession?'Your work is saved on this device and in MathBoard. You can continue on any device by entering the same Macintodd ID.':undefined} onYes={stop} onNo={()=>setConfirm(null)}/>}
  {confirm==='resume'&&saved&&<LocalResumeConfirm kind="resume" identity={saved.data.identity} onYes={resume} onNo={()=>{setConfirm(null);setIdentity(blankIdentity)}}/>}
 </main>
}
