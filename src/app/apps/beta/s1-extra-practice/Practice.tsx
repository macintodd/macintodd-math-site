'use client'
import Link from 'next/link'
import {useCallback,useEffect,useId,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome from '@/components/practice/SkillWelcome'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {parseTyped,typedCorrect} from '@/lib/eoc-a2-review'
import {blankLine,equationGraphsFound,dueLabel,lineCorrect,passRun,plotCorrect,typeCount,types,units,xpDescription,xpInfo,xpQuestion,xpSlug,xpTitle,type LineAnswer,type Pt} from '@/lib/s1-extra-practice'
import {connectXp,firstOpen,freshStat,passedCount,type StudentRecord,type TypeStat,type XpBackend,type XpUser} from '@/lib/s1-extra-practice-store'
import type {ScratchStroke} from '../../graph-linear/ScratchPad'
import {Graph,PlaneGraph} from '../eoc-algebra-2-review/Graphs'
import {CorrectStamp,geometricBurst,reducedMotion} from '../eoc-algebra-2-review/Celebrate'
import Tools,{RichText,type Calc,type ToolTab} from '../eoc-algebra-2-review/Tools'
import PlotGrid from './PlotGrid'
import NumberLineInput from './NumberLineInput'

/** 1st Semester Extra Practice. Google sign-in; district accounts save to Firebase (teacher-approved exception to the
 *  no-names rule), other accounts save on this device only. 30 types unlock in order; each needs 3 correct in a row with
 *  no hint and no Desmos hint. Keyholes on each type's button show the run; a short toast after every answer says
 *  whether the next problem is the same type. Every checked problem is replaced by a new one of the same type. */

type Field='typed'|'left'|'right'
/** During the Desmos stage, students graph both sides and identify their intersections. */
type Run={version:number;selected:number;typed:string;pts:Pt[];checked:boolean;right:boolean;hints:number;dhints:number;stage?:'desmos'|'prove';left?:string;right2?:string;note?:string;nl?:LineAnswer;crossings?:number[];noCrossings?:boolean;level?:number;graphDone?:boolean}
/** A checked problem kept on this device so students can look back at it (with their graph and scratch work). */
type Past={version:number;typed:string;selected:number;right:boolean;helped:boolean;level:number;desmos:unknown;scratch:ScratchStroke[];at:number}
type History=Record<number,Past[]>
const KEEP_PAST=3
type Scene='signin'|'practice'|'report'
type Toast={text:string;kind:'key'|'miss'|'help'|'pass';at:number}
type SaveState='idle'|'saving'|'saved'|'error'|'device'
const freshRun=(version:number):Run=>({version,selected:-1,typed:'',pts:[],checked:false,right:false,hints:0,dhints:0})
const localKey=(uid:string)=>`${xpSlug}.${uid}`
const historyKey=(uid:string)=>`${xpSlug}.${uid}.earlier`
const guestUser: XpUser = {uid:'guest',name:'Guest',email:'',district:false}
const HEARTBEAT=60_000

function newRecord(user:XpUser,now:number):StudentRecord{return {name:user.name.slice(0,120),email:user.email,startedAt:now,updatedAt:now,current:1,seed:Math.floor(Math.random()*2**31),types:{}}}

function Keyhole({filled,pop}:{filled:boolean;pop?:boolean}){
 return <svg className={`xp-key ${filled?'xp-key-on':''} ${pop?'eoc-pop':''}`} viewBox="0 0 16 20" aria-hidden="true">
  {filled?<path d="M8 1.5a4.5 4.5 0 0 1 1.6 8.7V18.5H6.4v-2h1.8v-1.6H6.4v-4.7A4.5 4.5 0 0 1 8 1.5Zm0 2.3a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 0 0 0-3.2Z"/>
   :<path d="M8 2a4 4 0 0 1 2.3 7.3L12 18H4l1.7-8.7A4 4 0 0 1 8 2Z"/>}
 </svg>
}
function Padlock(){return <svg className="xp-lock" viewBox="0 0 20 22" aria-hidden="true"><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="2.4"/><rect x="2.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/><circle cx="10" cy="15" r="1.8" fill="#fff"/></svg>}
function GoogleMark(){return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z"/></svg>}

function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const el=dialog.current;if(!el)return;if(open&&!el.open)el.showModal();if(!open&&el.open)el.close()},[open])
 return <>
  <button className="eoc-info" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}>i</button>
  <dialog ref={dialog} className="eoc-dialog" aria-labelledby={title} onCancel={e=>{e.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this practice</h2><button type="button" className="eoc-btn eoc-btn-small" aria-label="Close information" onClick={()=>onOpenChange(false)}>×</button></header>
   <ul>{xpInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

export default function Practice(){
 const [backend,setBackend]=useState<XpBackend|null>(null),[connectError,setConnectError]=useState(''),[busy,setBusy]=useState(false)
 const [user,setUser]=useState<XpUser|null>(null),[rec,setRec]=useState<StudentRecord|null>(null),[scene,setScene]=useState<Scene>('signin')
 const [view,setView]=useState(1),[runs,setRuns]=useState<Record<number,Run>>({}),[tab,setTab]=useState<ToolTab>('scratch')
 const [scratch,setScratch]=useState<ScratchStroke[]>([]),[desmos,setDesmos]=useState<unknown>(null),[stamp,setStamp]=useState(''),[toast,setToast]=useState<Toast|null>(null)
 const [save,setSave]=useState<SaveState>('idle'),[infoOpen,setInfoOpen]=useState(false),[finishedAt,setFinishedAt]=useState(0),[pop,setPop]=useState<{n:number;at:number}|null>(null)
 const [calcState,setCalcState]=useState<'loading'|'ready'|'failed'>('loading'),[found,setFound]=useState({left:false,right:false}),[field,setField]=useState<Field>('typed')
 const calcRef=useRef<Calc|null>(null),fieldRefs={typed:useRef<HTMLInputElement>(null),left:useRef<HTMLInputElement>(null),right:useRef<HTMLInputElement>(null)}
 const sessionId=useRef<string|null>(null),caret=useRef<{s:number;e:number}|null>(null),top=useRef<HTMLDivElement>(null),lastTouch=useRef(0)

 const guestChosen=useRef(false)
 const [history,setHistory]=useState<History>({}),[reviewing,setReviewing]=useState<number|null>(null),[calcGen,setCalcGen]=useState(0)
 /** Teacher accounts (extraPracticeTeachers in Firebase) can open every type to review it. */
 const [teacher,setTeacher]=useState(false)
 const isGuest=user?.uid===guestUser.uid
 const cloud=!!user?.district
 const open=teacher?typeCount:rec?firstOpen(rec):1,passed=passedCount(rec),allDone=passed===typeCount
 const stat:TypeStat=rec?.types[view]??freshStat(),run=runs[view]??freshRun(stat.tries)
 const q=scene==='practice'&&rec?xpQuestion(view,rec.seed,run.version):null
 const pasts=history[view]??[],past=reviewing!==null?pasts[pasts.length-1-reviewing]:undefined,pastQ=past&&rec?xpQuestion(view,rec.seed,past.version):null

 // Connect on load; a Google sign-in from earlier in this tab is picked up.
 useEffect(()=>{let live=true;connectXp().then(b=>{if(!live)return;setBackend(b);const u=b.user();if(u&&!guestChosen.current)void enter(b,u)}).catch(()=>live&&setConnectError('The sign-in service could not load. Check the internet connection and reload the page.'));return()=>{live=false}
 },[])
 const equation=q?.equationGraph??q?.check
 const leftGraph=equation?.lhsTex,rightGraph=equation?.rhsTex
 const xGraphRange=Math.max(10,...(equation?.intersections.map(p=>Math.ceil(Math.abs(p.x))+2)??[]))
 const yGraphRange=Math.max(10,...(equation?.intersections.map(p=>Math.ceil(Math.abs(p.y))+3)??[]))
 /** Equation types fade the help across the 3 in a row: problem 1 solves, then graphs, taps and names the x-coordinate;
  *  problem 2 solves by graphing and tapping the intersection first; problem 3 just solves by graphing. */
 const liveLevel=equation?(typeof stat.passedAt==='number'?2:Math.min(stat.run,2)):0,level=run.level??liveLevel
 const graphFirst=!!equation&&level>=1,graphPhase=graphFirst&&!run.graphDone&&!run.checked
 const checkingGraph=!!equation&&!run.checked&&(run.stage==='desmos'||graphPhase),canTap=checkingGraph&&level<=1
 useEffect(()=>{
  if(!checkingGraph||leftGraph===undefined||rightGraph===undefined||calcState!=='ready')return
  const calc=calcRef.current
  if(!calc)return
  calc.setMathBounds({left:-xGraphRange,right:xGraphRange,bottom:-yGraphRange,top:yGraphRange})
  const checkGraphs=()=>{
   const found=equationGraphsFound({lhsTex:leftGraph,rhsTex:rightGraph},calc.getExpressions())
   setFound(previous=>previous.left===found.left&&previous.right===found.right?previous:found)
  }
  checkGraphs()
  const timer=setInterval(checkGraphs,250)
  return()=>clearInterval(timer)
 },[checkingGraph,leftGraph,rightGraph,xGraphRange,yGraphRange,calcState,calcGen])
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(null),toast.kind==='pass'?3200:1900);return()=>clearTimeout(t)},[toast])

 // Sign-in times: one session per sign-in, its "last" time refreshed every minute while the page is visible and on each answer.
 const touch=useCallback((end=false)=>{const b=backend,u=user,id=sessionId.current;if(!b||!u?.district||!id)return;lastTouch.current=Date.now();b.touchSession(u.uid,id,end).catch(()=>{})},[backend,user])
 useEffect(()=>{
  if(!cloud||scene==='signin')return
  const tick=setInterval(()=>{if(!document.hidden)touch()},HEARTBEAT)
  const vis=()=>{if(!document.hidden&&Date.now()-lastTouch.current>HEARTBEAT/2)touch()},hide=()=>touch(true)
  document.addEventListener('visibilitychange',vis);window.addEventListener('pagehide',hide)
  return()=>{clearInterval(tick);document.removeEventListener('visibilitychange',vis);window.removeEventListener('pagehide',hide)}
 },[cloud,scene,touch])

 async function enter(b:XpBackend,u:XpUser){
  setBusy(true);setConnectError('')
  try{
   let r:StudentRecord|null
   if(u.district){r=await b.load(u.uid);sessionId.current=await b.startSession(u.uid);lastTouch.current=Date.now()}
   else r=loadProgress<StudentRecord>(localKey(u.uid))?.data??null
   const fresh=r??newRecord(u,b.now());fresh.types??={}
   setTeacher(u.district?await b.isTeacher(u.uid):false)
   setHistory(loadProgress<History>(historyKey(u.uid))?.data??{});setReviewing(null)
   setUser(u);setRec(fresh);setView(Math.min(firstOpen(fresh),typeCount));setRuns({});setSave(u.district?'saved':'device');setScene('practice')
  }catch{setConnectError('Your saved work could not be loaded. Check the internet connection and try again.')}
  finally{setBusy(false)}
 }
 function practiceAsGuest(){
  if(busy)return
  guestChosen.current=true
  const record=loadProgress<StudentRecord>(localKey(guestUser.uid))?.data??newRecord(guestUser,Date.now())
  setHistory(loadProgress<History>(historyKey(guestUser.uid))?.data??{});setReviewing(null)
  setTeacher(false);setUser(guestUser);setRec(record);setView(Math.min(firstOpen(record),typeCount));setRuns({});setSave('device');setScene('practice')
 }
 async function signIn(){
  if(!backend||busy)return
  setBusy(true);setConnectError('')
  try{const u=await backend.signIn();setBusy(false);await enter(backend,u)}
  catch(e){setBusy(false);const code=(e as {code?:string})?.code??'';setConnectError(code.includes('popup-closed')||code.includes('cancelled')?'Sign-in was closed before it finished. Try again.':code.includes('popup-blocked')?'The browser blocked the sign-in window. Allow pop-ups for this site, then try again.':'Google sign-in did not work. If your school account is blocked, tell your teacher.')}
 }
 async function signOut(){touch(true);sessionId.current=null;try{if(!isGuest)await backend?.signOut()}catch{}setUser(null);setTeacher(false);setRec(null);setRuns({});setScene('signin')}

 function persist(next:StudentRecord,passedType?:number){
  if(!user)return
  if(!user.district){setSave(saveProgress(localKey(user.uid),next)?'device':'error');return}
  setSave('saving');backend?.save(user.uid,next,passedType).then(()=>setSave('saved')).catch(()=>setSave('error'))
 }
 function go(n:number){if(n===view||n>open)return;caret.current=null;setReviewing(null);setView(n);setScratch([]);setStamp('');if(rec){const next={...rec,current:n};setRec(next)}top.current?.scrollIntoView({block:'start',behavior:reducedMotion()?'auto':'smooth'})}
 function setRun(change:Partial<Run>){setRuns(r=>({...r,[view]:{...(r[view]??freshRun(stat.tries)),...change}}))}
 function another(){setReviewing(null);setFound({left:false,right:false});setField('typed');caret.current=null;setRuns(r=>({...r,[view]:freshRun(stat.tries)}));setScratch([]);setStamp('')}
 const hasProve=!!(q?.prove||q?.proveLine&&!equation),proving=run.stage==='prove'||run.checked
 const grid=q?.plot??(q?.prove&&proving?q.prove:undefined),nlOn=!!q?.proveLine&&!equation&&proving
 const answered=!!q&&(q.typed?!!run.typed.trim():run.selected>=0)
 const ready=!!q&&!run.checked&&run.stage!=='desmos'&&(hasProve&&run.stage!=='prove'?false:q.plot?run.pts.length===q.plot.need:run.stage==='prove'?(q.prove?run.pts.length===q.prove.need:(run.nl?.points.length??0)>0):answered)
 const firstStep=hasProve&&run.stage!=='prove'
 const graphsReady=found.left&&found.right
 const selectedCrossings=run.crossings??[]
 const namedXs=[run.left,run.right2].slice(0,selectedCrossings.length)
 const checkReady=checkingGraph&&(graphPhase
  ?calcState==='failed'||graphsReady&&(level>=2||!!run.noCrossings||selectedCrossings.length>0)
  :calcState==='failed'
  ?run.noCrossings||!!run.left?.trim()
  :graphsReady&&(run.noCrossings||selectedCrossings.length>0&&namedXs.every(v=>!!v?.trim())))
 function tapCrossing(calc:Calc,p:Pt){
  if(!equation||!canTap)return
  const current=equationGraphsFound(equation,calc.getExpressions())
  if(!current.left||!current.right)return
  const distances=equation.intersections.map(point=>{
   const pixel=calc.mathToPixels(point)
   return Math.hypot(pixel.x-p.x,pixel.y-p.y)
  })
  const nearest=Math.min(...distances)
  if(nearest>18){
   setRun({note:'Tap where the two graphs meet. If they never meet, choose No intersection.'})
   return
  }
  const index=distances.indexOf(nearest)
  if(selectedCrossings.includes(index)){
   setRun({note:'That intersection is already marked.'})
   return
  }
  setRun({crossings:[...selectedCrossings,index],noCrossings:false,note:''})
  if(!graphPhase){setField(selectedCrossings.length?'right':'left');setTab('keypad')}
 }
 function startCheck(){
  if(!equation||!ready)return
  if(q?.typed&&parseTyped(run.typed)===null){setRun({note:'Type your answer as a number, like -3 or 5/2.'});return}
  setFound({left:false,right:false})
  setRun({stage:'desmos',crossings:[],noCrossings:false,left:'',right2:'',note:''})
  setTab('desmos');setField('left')
 }
 function finishCheck(){
  if(!equation||!checkReady)return
  if(calcState!=='failed'){
   const calc=calcRef.current
   const current=calc&&equationGraphsFound(equation,calc.getExpressions())
   if(!current?.left||!current.right)return
  }
  const values=[run.left,run.right2].filter((v):v is string=>!!v?.trim()).map(parseTyped)
  const expected=equation.intersections
  const proved=run.noCrossings?expected.length===0:calcState==='failed'
   ?values.length===expected.length&&expected.every(p=>values.some(v=>v!==null&&Math.abs(v-p.x)<1e-5))
   :selectedCrossings.length===expected.length
  if(!proved){setRun({note:'Check again. Identify every x-value where the two sides have the same y-value.'});return}
  if(calcState!=='failed'&&!run.noCrossings){
   const named=namedXs.map(v=>parseTyped(v??''))
   if(named.some((v,i)=>v===null||Math.abs(v-expected[selectedCrossings[i]].x)>1e-5)){setRun({note:'Not quite. In a point (x, y), the x-coordinate is the first number.'});return}
  }
  grade()
 }
 /** Problems 2 and 3: graphing comes first, then the answer. */
 function finishGraph(){
  if(!equation||!checkReady)return
  if(calcState!=='failed'){
   const calc=calcRef.current,current=calc&&equationGraphsFound(equation,calc.getExpressions())
   if(!current?.left||!current.right)return
   if(level===1&&(run.noCrossings?equation.intersections.length>0:selectedCrossings.length!==equation.intersections.length)){setRun({note:'Check again. Tap every point where the two graphs meet. If they never meet, choose No intersection.'});return}
  }
  setRun({graphDone:true,note:''});setField('typed');setTab(q?.typed?'keypad':'scratch')
 }

 function check(){
  if(firstStep&&!run.checked){if(answered){if(q?.typed&&parseTyped(run.typed)===null){setRun({note:'Type your answer as a number, like -3 or 5/2.'});return}setRun({stage:'prove',pts:[],nl:blankLine(),note:''});setTab('scratch')}return}
  if(equation){if(graphPhase)finishGraph();else if(graphFirst)grade();else if(run.stage==='desmos')finishCheck();else startCheck();return}
  grade()
 }
 function grade(){
  if(!q||!rec||(!ready&&!equation))return
  const base=q.plot?plotCorrect(q.plot,run.pts):q.typed?typedCorrect(q,run.typed)
   :run.selected===q.answer
  const proved=(!q.prove||plotCorrect(q.prove,run.pts))&&(!q.proveLine||!!equation||lineCorrect(q.proveLine.answer,run.nl??blankLine()))
  const right=base&&proved
  const helped=run.hints+run.dhints>0,own=right&&!helped,already=typeof stat.passedAt==='number',nextRun=own?stat.run+1:0,nowPass=!already&&nextRun>=passRun
  const now=cloud?(backend?.now()??Date.now()):Date.now()
  const next:TypeStat={...stat,tries:stat.tries+1,correct:stat.correct+(own?1:0),helped:stat.helped+(right&&helped?1:0),missed:stat.missed+(right?0:1),hints:stat.hints+run.hints,dhints:stat.dhints+run.dhints,run:nextRun,best:Math.max(stat.best,nextRun),...(nowPass?{passedAt:now,triesToPass:stat.tries+1}:{})}
  const types={...rec.types,[view]:next},nextOpen=firstOpen({types}),record:StudentRecord={...rec,types,current:nowPass?Math.min(nextOpen,typeCount):view,updatedAt:now}
  setRec(record);setRun({checked:true,right,level});persist(record,nowPass?view:undefined);touch()
  if(user){const kept:History={...history,[view]:[...(history[view]??[]),{version:run.version,typed:run.typed,selected:run.selected,right,helped,level,desmos,scratch,at:now}].slice(-KEEP_PAST)}
   setHistory(kept);saveProgress(historyKey(user.uid),kept)}
  if(right)setStamp(`${view}-${run.version}`)
  if(own)setPop({n:view,at:Date.now()})
  if(nowPass){
   const n=view,done=nextOpen>typeCount
   window.setTimeout(()=>geometricBurst(document.getElementById(`xp-nav-${Math.min(n+1,typeCount)}`)??document.getElementById(`xp-nav-${n}`),done?60:30),80)
   setToast({kind:'pass',at:Date.now(),text:done?'🎉 All 30 types passed! Get your completion record.':`🔓 Type ${n} passed! Type ${n+1} is open.`})
  }else if(own&&!already)setToast({kind:'key',at:Date.now(),text:`🔑 ${nextRun} of 3. Same kind again!`})
  else if(right&&helped&&!already)setToast({kind:'help',at:Date.now(),text:'Correct with help. Keys start at 0: same kind again.'})
  else if(!right&&!already)setToast({kind:'miss',at:Date.now(),text:stat.run>0?'Keys reset. Same kind, new numbers.':'Not yet. Same kind, new numbers.'})
 }
 function keyIn(k:string){
  if(run.checked||graphPhase)return
  const f:Field=run.stage==='desmos'&&!graphPhase?(field==='typed'?'left':field):'typed',key=f==='typed'?'typed':f==='left'?'left':'right2'
  const el=fieldRefs[f].current,v=(run[key] as string|undefined)??'',focused=!!el&&document.activeElement===el
  const s0=focused?el.selectionStart??v.length:caret.current?.s??v.length,e0=focused?el.selectionEnd??v.length:caret.current?.e??v.length
  let next=v,at=s0
  if(k==='⌫'){if(s0!==e0)next=v.slice(0,s0)+v.slice(e0);else if(s0>0){next=v.slice(0,s0-1)+v.slice(s0);at=s0-1}}
  else if(k==='←')at=Math.max(0,s0-1)
  else if(k==='→')at=Math.min(v.length,e0+1)
  else if(k==='clear'){next='';at=0}
  else{const ch=k==='−'?'-':k;next=(v.slice(0,s0)+ch+v.slice(e0)).slice(0,20);at=Math.min(next.length,s0+ch.length)}
  caret.current={s:at,e:at};if(next!==v)setRun({[key]:next,...(run.stage==='desmos'?{noCrossings:false}:{})})
  requestAnimationFrame(()=>{const box=fieldRefs[f].current;if(!box)return;box.focus({preventScroll:true});box.setSelectionRange(at,at)})
 }
 /** Teacher demo: put one type back to a fresh start (0 keys, not passed) so it plays exactly like a student's first visit. */
 function resetType(){
  if(!teacher||!rec||!user)return
  const types={...rec.types};delete types[view]
  const record={...rec,types,updatedAt:Date.now()};setRec(record);persist(record)
  const kept={...history};delete kept[view];setHistory(kept);saveProgress(historyKey(user.uid),kept)
  setReviewing(null);setFound({left:false,right:false});setField('typed');caret.current=null;setRuns(r=>({...r,[view]:freshRun(0)}));setScratch([]);setStamp('')
  setToast({kind:'help',at:Date.now(),text:`Type ${view} reset. It now plays like a student's first try.`})
 }
 function report(){setFinishedAt(Date.now());setScene('report')}

 const header=<header className="eoc-header">
  <div><Link href="/apps/beta" className="eoc-back">← Beta apps</Link><p className="eoc-eyebrow">ALGEBRA 2 · SEMESTER 1 · DUE {dueLabel.toUpperCase()}</p><div className="eoc-title-row"><h1>{xpTitle}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>
  {user&&scene!=='signin'&&<div className="eoc-identity"><strong data-no-translate>{user.name}</strong><span data-no-translate>{user.email}</span>{teacher&&<span className="xp-teacher-note">Teacher: all types unlocked</span>}
   <span className={`xp-save xp-save-${save}`} role="status">{save==='saving'?'Saving…':save==='saved'?'Saved to your teacher ✓':save==='error'?'Not saved. Check the internet; it will try again on your next answer.':save==='device'?'Saved on this device only':''}</span></div>}
 </header>

 if(scene==='report'&&rec&&user){
  const all=Object.values(rec.types)
  const stats=[{label:'Types passed',value:`${passed}/${typeCount}`},{label:'Problems answered',value:all.reduce((n,s)=>n+s.tries,0)},{label:'Correct on my own',value:all.reduce((n,s)=>n+s.correct,0)},{label:'Hints used',value:all.reduce((n,s)=>n+s.hints,0)},{label:'Desmos hints used',value:all.reduce((n,s)=>n+s.dhints,0)}]
  const results={title:'Results by type',legend:'★ = passed (3 correct in a row, no help) · tries = problems answered to pass · red ! = more than 7 tries',
   cells:types.map((t,i)=>{const s=rec.types[i+1]??freshStat(),ok=typeof s.passedAt==='number',tries=ok?s.triesToPass??s.tries:s.tries;return {n:i+1,label:t.title,practiced:s.tries>0,gold:ok,blue:Math.min(s.run,passRun),tries,flag:tries>7}})}
  return <div className="eoc-report"><CompletionFlow key={finishedAt} timing={{startedAt:rec.startedAt,endedAt:finishedAt}} slug={xpSlug} name={user.name} hour="" completedAt={finishedAt} score={`${passed}/${typeCount} types passed`} stats={stats} results={results} reflectionsSideBySide
   details={[xpDescription,cloud?'Your results are saved to your teacher’s secure database under your school Google account.':'Your progress is saved on this device only. No results were sent to your teacher.']}
   beforeRecord={async r=>{const done={...rec,finishedAt:allDone?(rec.finishedAt??backend?.now()??Date.now()):rec.finishedAt,reflections:{confidence:r.confidence,difficulty:r.difficulty}};setRec(done);persist(done);return []}}
   onReturn={()=>setScene('practice')} onImageSaved={()=>{if(!cloud&&allDone)clearProgress(localKey(user.uid))}}/></div>
 }

 const stampOn=!!q&&run.checked&&run.right&&stamp===`${view}-${run.version}`
 const passedHere=typeof stat.passedAt==='number'
 return <main className="eoc-app xp-app">
  {header}
  {scene==='signin'||!rec||!q?<SkillWelcome catchphrase="Finish strong. Earn your passing grade." subtitle={`30 problem types · due ${dueLabel}`} skill="The fundamentals of every first semester topic, one type at a time."
    visual={<PlaneGraph spec={{kind:'plane',range:6,curves:[{kind:'abs',a:1,h:-1,k:-2,tone:'blue'},{kind:'line',m:0.5,b:2,tone:'red'}],points:[{x:-1,y:-2,label:'Vertex'}]}} label="An absolute value graph with vertex (−1, −2) and the line y = one half x plus 2."/>}
    goal={<><p className="xp-goal-line"><span className="xp-keys"><Keyhole filled/><Keyhole filled/><Keyhole filled/></span> 3 in a row <span aria-hidden="true">→</span> <span className="xp-goal-open">🔓 next type</span></p><p>Pass all <strong>30</strong> types</p></>}
    scoreNote="A hint or a Desmos hint means that problem does not count toward the 3 in a row. Types open in order.">
   <div className="xp-signin">
    <p className="xp-purpose">{xpDescription}</p>
    <button type="button" className="xp-google" onClick={signIn} disabled={!backend||busy}><GoogleMark/><span>{busy?'Signing in…':backend?'Sign in with Google':'Loading sign-in…'}</span></button>
    <button type="button" className="eoc-btn" onClick={practiceAsGuest} disabled={busy}>Practice as guest</button>
    <p className="eoc-muted">Guest progress stays in this browser. It does not appear in the teacher report.</p>
    {connectError&&<p role="alert" className="eoc-error">{connectError}</p>}
    <p className="eoc-muted">Use your school Google account (@dps61.net or @dps61.org) so your work is saved for your teacher and you can continue on any device. Other Google accounts work too, but save only on this device and send nothing to your teacher.</p>
   </div>
  </SkillWelcome>
  :<>
   <div ref={top} className="eoc-progress xp-progress">
    <p className="eoc-goal"><span className="xp-keys" aria-hidden="true"><Keyhole filled/><Keyhole filled/><Keyhole filled/></span> <span>3 correct in a row, no help, opens the next type.</span></p>
    <div className="eoc-stat eoc-stat-gold"><span>Types passed</span><strong data-no-translate>{passed}<small>/{typeCount}</small></strong></div>
    {allDone&&<button type="button" className="eoc-btn eoc-btn-go" onClick={report}>Get completion record</button>}
   </div>
   {units.map(unit=><section key={unit.title} className="xp-unit" aria-label={unit.title}><h2 className="xp-unit-title">{unit.title}</h2>
    <nav className="eoc-nav xp-nav" aria-label={`${unit.title} problem types`}>{types.slice(unit.from-1,unit.to).map((t,i)=>{const n=unit.from+i,s=rec.types[n]??freshStat(),ok=typeof s.passedAt==='number',locked=n>open,popping=pop?.n===n
     return <button key={n} id={`xp-nav-${n}`} type="button" disabled={locked} aria-current={n===view?'step':undefined} className={`eoc-nav-btn xp-nav-btn ${ok?'xp-nav-passed':''} ${locked?'xp-nav-locked':''}`} title={t.title}
      aria-label={`Type ${n}: ${t.title}. ${ok?'Passed.':locked?'Locked until the type before it is passed.':`${Math.min(s.run,passRun)} of 3 in a row.`}`} onClick={()=>go(n)}>
      <b data-no-translate>{n}</b>{ok?<span className="xp-passed-mark" aria-hidden="true">✓</span>:locked?<Padlock/>:<span className="xp-keys">{[0,1,2].map(k=><Keyhole key={k} filled={s.run>k} pop={popping&&k===s.run-1}/>)}</span>}
     </button>})}</nav></section>)}
   {toast&&<div key={toast.at} className={`xp-toast xp-toast-${toast.kind}`} role="status">{toast.text}</div>}
   <div className="eoc-workspace">
    {past&&pastQ&&reviewing!==null?<section className="eoc-paper eoc-problem xp-review" aria-labelledby="xp-review-title">
     <div className="eoc-problem-head"><span className="eoc-qnum" data-no-translate>{view}</span><span className="eoc-chip">Earlier problem</span><span className="xp-review-count">{`${pasts.length-reviewing} of ${pasts.length}`}</span></div>
     <h2 id="xp-review-title">{((pastQ.equationGraph??pastQ.check)&&past.level>=1?pastQ.prompt.replace(/^Solve:/,past.level===1?'Solve by graphing and finding the point of intersection:':'Solve by graphing:'):pastQ.prompt).split('\n').map((line,i)=><span key={i} className="eoc-line"><RichText text={line}/></span>)}</h2>
     {pastQ.graph&&<div className="eoc-figure"><Graph spec={pastQ.graph}/></div>}
     {pastQ.table&&<div className="eoc-table-wrap"><table className="eoc-table"><tbody>{pastQ.table.rowLabels.map((label,r)=><tr key={label}><th scope="row">{label}</th>{pastQ.table!.columns[r].map((v,c)=><td key={c} data-no-translate>{v}</td>)}</tr>)}</tbody></table></div>}
     <div className={`eoc-feedback ${past.right?'eoc-feedback-right':'eoc-feedback-miss'}`}>
      <strong>{past.right?(past.helped?'You got it right, with help.':'You got it right.'):'This one was not right.'}</strong>
      {pastQ.typed?<p>Your answer: <b data-no-translate>{past.typed||'—'}</b>{!past.right&&<> · Correct answer: <b data-no-translate>{Number.isInteger(pastQ.typed.value)?pastQ.typed.value:Number(pastQ.typed.value.toFixed(4))}</b></>}</p>
       :pastQ.choices.length>0&&past.selected>=0?<p>Your choice: <b>{`(${'ABCD'[past.selected]})`}</b> {pastQ.choices[past.selected]?.text&&<RichText text={pastQ.choices[past.selected].text??''}/>}{!past.right&&<> · Correct choice: <b>{`(${'ABCD'[pastQ.answer]})`}</b></>}</p>:null}
     </div>
     <p className="eoc-muted">Your Desmos graph and scratch work from this problem are in the tools. Look, but you cannot change them.</p>
     <details className="eoc-solution" open><summary>Worked solution</summary>{pastQ.solution.map((t,i)=><p key={i}><RichText text={t}/></p>)}</details>
     <div className="eoc-next">
      {reviewing<pasts.length-1&&<button type="button" className="eoc-btn" onClick={()=>setReviewing(reviewing+1)}>◀ Earlier</button>}
      {reviewing>0&&<button type="button" className="eoc-btn" onClick={()=>setReviewing(reviewing-1)}>Later ▶</button>}
      <button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" onClick={()=>setReviewing(null)}>Back to my problem →</button>
     </div>
    </section>
    :<section className="eoc-paper eoc-problem" aria-labelledby="xp-prompt">
     <div className="eoc-problem-head"><span className="eoc-qnum" data-no-translate>{view}</span><span className="eoc-chip">{types[view-1].title}</span>
      <span className="eoc-run xp-run" aria-label={passedHere?'Passed':`${Math.min(stat.run,passRun)} of 3 in a row`}>{passedHere?'Passed ✓':<>{[0,1,2].map(k=><Keyhole key={k} filled={stat.run>k}/>)}<small>{`${Math.min(stat.run,passRun)} of 3`}</small></>}</span>
      {pasts.length>0&&<button type="button" className="eoc-btn eoc-btn-small xp-earlier" onClick={()=>{setReviewing(0);setTab('desmos')}}>◀ Earlier problem</button>}
      {teacher&&(stat.tries>0||passedHere)&&<button type="button" className="eoc-btn eoc-btn-small xp-earlier" onClick={resetType} title="Teacher only">↺ Reset this type</button>}</div>
     <h2 id="xp-prompt">{(graphFirst?q.prompt.replace(/^Solve:/,level===1?'Solve by graphing and finding the point of intersection:':'Solve by graphing:'):q.prompt).split('\n').map((line,i)=><span key={i} className="eoc-line"><RichText text={line}/></span>)}</h2>
     {q.graph&&<div className="eoc-figure"><Graph spec={q.graph}/></div>}
     {q.table&&<div className="eoc-table-wrap"><table className="eoc-table"><tbody>{q.table.rowLabels.map((label,r)=><tr key={label}><th scope="row">{label}</th>{q.table!.columns[r].map((v,c)=><td key={c} data-no-translate>{v}</td>)}</tr>)}</tbody></table></div>}
     <div className="eoc-answer-area">
      {q.plot?<><p className="xp-plot-how"><RichText text={q.plot.instructions}/></p><PlotGrid plot={q.plot} points={run.pts} onChange={pts=>setRun({pts})} checked={run.checked} disabled={false}/></>
       :q.typed?<label className="eoc-typed"><span><RichText text={`$${q.typed.label.replace(/=$/,'').trim()}$`}/> =</span>
        <input ref={fieldRefs.typed} value={run.typed} disabled={run.checked||run.stage==='desmos'||run.stage==='prove'||graphPhase} inputMode="none" onFocus={()=>{setTab('keypad');setField('typed')}} onSelect={e=>{caret.current={s:e.currentTarget.selectionStart??0,e:e.currentTarget.selectionEnd??0}}} autoComplete="off" spellCheck={false} maxLength={20} placeholder="Tap here, then use the keypad" aria-label="Your answer"
         className={run.checked?(run.right?'eoc-right':'eoc-wrong'):''} onChange={e=>setRun({typed:e.target.value})} onKeyDown={e=>{if(e.key==='Enter')check()}}/>{q.typed.unit&&<span>{q.typed.unit}</span>}</label>
       :<div className={`eoc-choices ${q.choices.some(c=>c.graph?.kind==='plane')?'eoc-choices-graphs':''}`}>{q.choices.map((c,i)=><button key={`${q.id}-${i}`} type="button" disabled={run.checked||run.stage==='desmos'||graphPhase} aria-pressed={run.selected===i}
         className={`eoc-choice ${run.checked?(i===q.answer?'eoc-right':i===run.selected?'eoc-wrong':'eoc-dim'):run.selected===i?'eoc-picked':''}`} onClick={()=>{if(run.stage!=='prove')setRun({selected:i})}}>
         <b className="eoc-letter" aria-hidden="true">{'ABCD'[i]}</b><span className="eoc-choice-body">{c.graph?<Graph spec={c.graph} small/>:<RichText text={c.text??''}/>}</span></button>)}</div>}
      {stampOn&&<CorrectStamp key={stamp}/>}
     </div>
     {q.prove&&grid&&<div className="xp-prove"><p className="xp-plot-how"><RichText text={q.prove.instructions}/></p><PlotGrid plot={q.prove} points={run.pts} onChange={pts=>setRun({pts})} checked={run.checked} disabled={false}/>{!run.checked&&<button type="button" className="eoc-btn eoc-btn-small" onClick={()=>setRun({stage:undefined,pts:[]})}>Change my answer</button>}</div>}
     {q.proveLine&&nlOn&&<div className="xp-prove"><p className="xp-plot-how"><RichText text={q.proveLine.instructions}/></p><NumberLineInput value={run.nl??blankLine()} onChange={nl=>setRun({nl})} answer={q.proveLine.answer} checked={run.checked}/>{!run.checked&&<button type="button" className="eoc-btn eoc-btn-small" onClick={()=>setRun({stage:undefined,nl:blankLine()})}>Change my answer</button>}</div>}
     {graphPhase&&equation&&<section className="xp-check" aria-label="Solve by graphing">
      <h3>{level===1?'Solve by graphing. Find the point of intersection.':'Solve by graphing.'}</h3>
      {level===1&&<p>Graph the left side and the right side of the equation, each as its own <i>y</i> = equation. Then tap every point of intersection.</p>}
      <ul className="xp-graph-ticks">
       <li className={found.left?'xp-done':''}>Left side{found.left&&<span className="xp-tick">✓ Graphed</span>}</li>
       <li className={found.right?'xp-done':''}>Right side{found.right&&<span className="xp-tick">✓ Graphed</span>}</li>
      </ul>
      {level===1&&selectedCrossings.length>0&&<p role="status"><strong>Intersections marked:</strong> {selectedCrossings.map(i=>{const p=equation.intersections[i];return `(${Number(p.x.toFixed(3))}, ${Number(p.y.toFixed(3))})`}).join(', ')}</p>}
      {calcState==='failed'&&<p>Desmos could not load. Solve it on scratch paper, then press Done.</p>}
      <div className="eoc-help-buttons">
       <button type="button" className="eoc-btn eoc-btn-small eoc-btn-desmos" onClick={()=>setTab('desmos')}>Open Desmos</button>
       {level===1&&<button type="button" className="eoc-btn eoc-btn-small" disabled={!graphsReady&&calcState!=='failed'} aria-pressed={!!run.noCrossings} onClick={()=>setRun({noCrossings:!run.noCrossings,crossings:[],note:''})}>No intersection</button>}
      </div>
     </section>}
     {checkingGraph&&!graphPhase&&equation&&<section className="xp-check" aria-label="Check your answer in Desmos">
      <h3>Graph both sides. Find where they meet.</h3>
      <ol>
       <li className={found.left?'xp-done':''}><RichText text={`In the **Desmos** tab, type $y = ${equation.lhsTex}$.`}/>{found.left&&<span className="xp-tick">✓ Graphed</span>}</li>
       <li className={found.right?'xp-done':''}><RichText text={`On a new line, type $y = ${equation.rhsTex}$.`}/>{found.right&&<span className="xp-tick">✓ Graphed</span>}</li>
       <li>Tap every intersection. The x-value of each intersection solves the original equation because both sides have the same y-value.</li>
      </ol>
      {selectedCrossings.length>0&&<p role="status"><strong>Intersections marked:</strong> {selectedCrossings.map(i=>{
       const p=equation.intersections[i]
       return `(${Number(p.x.toFixed(3))}, ${Number(p.y.toFixed(3))})`
      }).join(', ')}</p>}
      {selectedCrossings.length>0&&calcState!=='failed'&&<div className="xp-big-idea">
       <p><strong>Big idea:</strong> at a point of intersection, both sides have the <b>same y-value</b>. So the <b>x-coordinate</b> of that point is the number x has to be to make the two sides equal. It is the solution.</p>
       <div className="xp-sides">{selectedCrossings.map((c,i)=>{const side=i===0?'left':'right',key=i===0?'left':'right2',label=selectedCrossings.length>1?`x-coordinate of intersection ${i+1}`:'What is the x-coordinate of the point of intersection?'
        return <label key={c} className="eoc-typed"><span>{label}</span><input ref={fieldRefs[side]} value={run[key]??''} inputMode="none" onFocus={()=>{setTab('keypad');setField(side)}} onChange={e=>setRun({[key]:e.target.value})} onKeyDown={e=>{if(e.key==='Enter')check()}} autoComplete="off" maxLength={20} aria-label={label}/></label>})}</div>
      </div>}
      {calcState==='failed'&&<div>
       <p>Desmos could not load. Use scratch paper to find the x-values that make both sides equal, then enter them here.</p>
       <div className="xp-sides">
        {(['left','right'] as const).map((side,i)=>{
         const key=side==='left'?'left':'right2'
         return <label key={side} className="eoc-typed"><span>{i===0?'Solution x':'Second x, if any'}</span>
          <input ref={fieldRefs[side]} value={run[key]??''} inputMode="none" onFocus={()=>{setTab('keypad');setField(side)}} onChange={e=>setRun({[key]:e.target.value,noCrossings:false})} onKeyDown={e=>{if(e.key==='Enter')check()}} autoComplete="off" maxLength={20} aria-label={i===0?'Solution x':'Second x, if any'}/></label>
        })}
       </div>
      </div>}
      <button type="button" className="eoc-btn eoc-btn-small" disabled={!graphsReady&&calcState!=='failed'} aria-pressed={!!run.noCrossings} onClick={()=>setRun({noCrossings:!run.noCrossings,crossings:[],note:''})}>No intersection</button>
      <button type="button" className="eoc-btn eoc-btn-small" onClick={()=>{setRun({stage:undefined,note:''});setField('typed')}}>Change my answer</button>
     </section>}
     {run.note&&!run.checked&&<p role="alert" className="eoc-error">{run.note}</p>}
     {!run.checked&&<div className="eoc-actions"><button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" disabled={equation&&(graphPhase||run.stage==='desmos')?!checkReady:firstStep?!answered:!ready} onClick={check}>{equation?(graphPhase?(level===1?'Done: I found the intersection →':'Done graphing →'):graphFirst?'Check answer':run.stage==='desmos'?'Finish check':'Check it in Desmos →'):firstStep?'Next: prove it on the graph →':'Check answer'}</button></div>}
     {!run.checked&&<section className="eoc-help" aria-label="Help">
      {q.hints.slice(0,run.hints).map((h,i)=><p key={i}><b>{`Hint ${i+1}.`}</b> <RichText text={h}/></p>)}
      {(q.desmosHints??[]).slice(0,run.dhints).map((h,i)=><p key={`d${i}`} className="eoc-desmos-hint"><b>{`Desmos hint ${i+1}.`}</b> <RichText text={h}/></p>)}
      <div className="eoc-help-buttons">
       {run.hints<q.hints.length&&<button type="button" className="eoc-btn eoc-btn-small" onClick={()=>setRun({hints:run.hints+1})}>{run.hints?'Another hint':'I need a hint'}</button>}
       {q.desmosHints?.length?run.dhints<q.desmosHints.length&&<button type="button" className="eoc-btn eoc-btn-small eoc-btn-desmos" onClick={()=>{setRun({dhints:run.dhints+1});setTab('desmos')}}>{run.dhints?'Next Desmos hint':'Desmos hint'}</button>
        :<button type="button" className="eoc-btn eoc-btn-small eoc-btn-desmos eoc-btn-nodesmos" disabled aria-label="No Desmos hint for this type"><span>Desmos hint</span></button>}
      </div>
      <p className="eoc-muted">{run.hints+run.dhints?'You used help on this problem, so it will not count toward your 3 in a row. The next one can.':'Hints and Desmos hints are always there, but a problem only counts toward your 3 in a row if you solve it with no help.'}</p>
     </section>}
     {run.checked&&<div className={`eoc-feedback ${run.right?'eoc-feedback-right':'eoc-feedback-miss'}`} role="status">
      <strong>{run.right?(run.hints+run.dhints?'Correct, with help.':'Correct!'):'Not this time.'}</strong>
      {run.right&&!(run.hints+run.dhints)&&!passedHere&&<p>{`Key ${Math.min(stat.run,passRun)} of 3.`}</p>}
      {passedHere&&stat.triesToPass===stat.tries&&<p>{`Type ${view} passed!${view<typeCount?` Type ${view+1} is open.`:''}`}</p>}
      {!run.right&&<p>{hasProve?((q.typed?typedCorrect(q,run.typed):run.selected===q.answer)?'Your answer was right, but the graph was not. The blue graph shows the correct one.':q.typed?`The correct answer is ${Number.isInteger(q.typed.value)?q.typed.value:`${q.typed.value.toFixed(4).replace(/0+$/,'')}…`}. The blue graph shows it.`:`The correct choice is (${'ABCD'[q.answer]}). The blue graph shows it.`):q.plot?'The blue graph shows the correct answer: green points are on it, red points are not.':q.typed?<>Correct answer: <b data-no-translate>{Number.isInteger(q.typed.value)?q.typed.value:`${q.typed.value.toFixed(4).replace(/0+$/,'')}…`}</b></>:<>Correct answer: <b>{`(${'ABCD'[q.answer]})`}</b></>}{' '}{passedHere?'':'Your keys start over.'}</p>}
      {q.check&&run.checked&&(()=>{const v=parseTyped(run.typed);if(v===null)return null;const L=q.check.lhs(v),R=q.check.rhs(v);return <p>{`With x = ${v}: left side = ${L}, right side = ${R}. `}{L===R?'They match, so your answer checks.':'They do not match, so this x is not a solution.'}</p>})()}
      <details className="eoc-solution" open={!run.right}><summary>Worked solution</summary>{q.solution.map((s,i)=><p key={i}><RichText text={s}/></p>)}</details>
     </div>}
     {run.checked&&<div className="eoc-next">
      {passedHere&&view<typeCount&&view+1<=open?<><button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" onClick={()=>go(view+1)}>{`Go to type ${view+1} →`}</button><button type="button" className="eoc-btn" onClick={another}>Practice this type more</button></>
       :passedHere&&allDone?<><button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" onClick={report}>Get completion record →</button><button type="button" className="eoc-btn" onClick={another}>Practice this type more</button></>
       :<button type="button" className="eoc-btn eoc-btn-go eoc-btn-big xp-next-same" onClick={another}><span>Next problem</span><small>{`same type · key ${Math.min(stat.run,passRun)+1} of 3`}</small></button>}
     </div>}
    </section>}
    <Tools tab={tab} onTab={setTab} readOnly={!!past} revision={0} desmos={past?past.desmos:desmos} onDesmos={past?()=>{}:setDesmos} problemLatex={undefined}
     scratch={past?past.scratch:scratch} onScratch={past?()=>{}:setScratch} scratchKey={past?`past-${view}-${past.version}`:`${view}-${run.version}`} typedLabel={q.typed?.label} answerLocked={run.checked} onDesmosCalc={c=>{calcRef.current=c;setCalcState(c?'ready':'failed');setCalcGen(n=>n+1)}}
     onDesmosGraphTap={canTap&&reviewing===null?tapCrossing:undefined} onAnswerKey={keyIn} onCheck={check} canCheck={equation&&(graphPhase||run.stage==='desmos')?checkReady:firstStep?answered:ready} rule={types[view-1].rule} keypadOffNote={grid||nlOn?'This problem is graphed: tap points on the grid. Need to calculate? Use the Desmos tab.':undefined}
     save={<div className="eoc-save"><h3>Your progress</h3><p className="eoc-save-name" data-no-translate>{user?.name}</p><p data-no-translate>{user?.email}</p>
      <dl><div><dt>Types passed</dt><dd>{`${passed}/${typeCount}`}</dd></div><div><dt>Due</dt><dd>{dueLabel}</dd></div></dl>
      <p className="eoc-muted">{cloud?'Every answer is saved to your teacher’s secure database. Sign in with the same school account on any device to continue.':'Your work is saved only on this device for 7 days and is not sent to your teacher.'}</p>
      <button type="button" className="eoc-btn" onClick={signOut}>{isGuest?'Exit guest practice':'Sign out'}</button>
      {allDone&&<button type="button" className="eoc-btn eoc-btn-go" onClick={report}>Get my completion record</button>}</div>}/>
   </div>
  </>}
 </main>
}
