'use client'
import Link from 'next/link'
import {Fragment,useEffect,useId,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {freshGraphFamilyState} from '@/lib/function-family-graphs'
import type {FamilyStarState} from '@/lib/function-family-stars'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {questionCount,questionSkills,testReviewQuestion,testReviewTitle} from '@/lib/rational-test-review'
import {testReviewInfo} from '@/lib/rational-test-review-info'
import StreakStars,{PencilStar} from '../function-family-graphs/StreakStars'
import StarRewards from '../function-family-graphs/StarRewards'
import ScratchPad from '../../graph-linear/ScratchPad'
import RationalSketchGraph from './RationalSketchGraph'

/** Rational Functions Test Review: practice problems shaped like test questions 1–17.
 *  Help is free; a problem answered with help simply cannot earn that question's star.
 *  Star = one correct answer with no help. Safe = 3 in a row with no help. Navigation is always open.
 *  Score = stars earned out of 17. Names and work stay on this device (local-progress, 7 days). */
export const testReviewSlug='beta/rational-test-review'
type Stat={tries:number;own:number;helped:number;missed:number;streak:number;best:number;runs:number[];next:number}
const fresh=():Stat=>({tries:0,own:0,helped:0,missed:0,streak:0,best:0,runs:[],next:0})
type Runtime={selected:number;checked:boolean;hints:number}
type Saved={identity:{first:string;last:string;hour:string};startedAt:number|null;seed:number;current:number;stats:Record<number,Stat>;runtime:Runtime}
const emptyRuntime=():Runtime=>({selected:-1,checked:false,hints:0})
const SAFE=3

/** Plain text with inline $TeX$ and **bold**. */
export function Rich({text}:{text:string}){
 return <>{text.split('$').map((part,i)=>i%2?<Formula key={i}>{part}</Formula>:<Fragment key={i}>{part.split('**').map((t,j)=>j%2?<strong key={j}>{t}</strong>:t)}</Fragment>)}</>
}

function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{testReviewInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

export default function TestReview(){
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'practice'|'report'>('welcome')
 const [seed,setSeed]=useState(0),[current,setCurrent]=useState(1),[stats,setStats]=useState<Record<number,Stat>>({}),[runtime,setRuntime]=useState<Runtime>(emptyRuntime)
 const [startedAt,setStartedAt]=useState<number|null>(null),[finishedAt,setFinishedAt]=useState(0),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false)
 const [saved,setSaved]=useState<{data:Saved;savedAt:number}|null>(null),[storageOff,setStorageOff]=useState(false),[confirm,setConfirm]=useState<'stop'|'resume'|null>(null)
 const [scratch,setScratch]=useState(false),[revision,setRevision]=useState(0),[celebrate,setCelebrate]=useState('')
 const top=useRef<HTMLDivElement>(null)
 const {first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 useEffect(()=>{const s=loadProgress<Saved>(testReviewSlug);if(s)queueMicrotask(()=>setSaved(s))},[])
 useEffect(()=>{if(scene!=='practice')return;if(!saveProgress<Saved>(testReviewSlug,{identity,startedAt,seed,current,stats,runtime}))queueMicrotask(()=>setStorageOff(true))},[scene,identity,startedAt,seed,current,stats,runtime])

 const stat=stats[current]??fresh(),q=scene==='practice'?testReviewQuestion(current,seed,stat.next):null
 const starsEarned=Object.values(stats).filter(s=>s.own>0).length,safeCount=Object.values(stats).filter(s=>s.best>=SAFE).length
 const totalCorrect=Object.values(stats).reduce((n,s)=>n+s.own+s.helped,0)
 const stars:FamilyStarState={...freshGraphFamilyState(),seed,scene:'practice',practice:{index:stat.next,selected:null,attempts:stat.tries,correct:stat.own,streak:stat.streak,best:stat.best},starTrail:{completed:stat.runs,earlierCorrect:Math.max(0,stat.own-stat.streak-stat.runs.reduce((a,b)=>a+b,0))}}

 function begin(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  clearProgress(testReviewSlug);setSaved(null);setSeed(Math.floor(Math.random()*2**31));setStartedAt(Date.now());setStats({});setCurrent(1);setRuntime(emptyRuntime());setEntryError('');setScene('practice');setRevision(v=>v+1)
 }
 function resume(){
  const latest=loadProgress<Saved>(testReviewSlug);setConfirm(null);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}
  const d=latest.data;setIdentity(d.identity);setStartedAt(d.startedAt);setSeed(d.seed);setCurrent(d.current);setStats(d.stats);setRuntime(d.runtime??emptyRuntime());setScene('practice');setRevision(v=>v+1)
 }
 function stop(){setConfirm(null);if(!saveProgress<Saved>(testReviewSlug,{identity,startedAt,seed,current,stats,runtime})){setStorageOff(true);return}setSaved(loadProgress<Saved>(testReviewSlug));setIdentity({first:'',last:'',hour:''});setScene('welcome')}
 function go(n:number){setCurrent(n);setRuntime(emptyRuntime());setScratch(false);setCelebrate('');setRevision(v=>v+1);top.current?.scrollIntoView({block:'start'})}
 function another(){setStats(s=>({...s,[current]:{...(s[current]??fresh()),next:(s[current]??fresh()).next+1}}));setRuntime(emptyRuntime());setScratch(false);setCelebrate('')}
 function check(){
  if(!q||runtime.checked||runtime.selected<0)return
  const right=runtime.selected===q.answer,helped=runtime.hints>0,old=stat
  const own=right&&!helped,streak=own?old.streak+1:0
  const next:Stat={...old,tries:old.tries+1,own:old.own+(own?1:0),helped:old.helped+(right&&helped?1:0),missed:old.missed+(right?0:1),streak,best:Math.max(old.best,streak),runs:!own&&old.streak>0?[...old.runs,old.streak]:old.runs}
  setStats(s=>({...s,[current]:next}));setRuntime(r=>({...r,checked:true}));setScratch(false)
  if(own&&old.own===0&&next.best<SAFE)setCelebrate(`Star earned for question ${current}!`)
  else if(own&&streak===SAFE)setCelebrate(`Safe! ${SAFE} in a row on your own. You are ready for question ${Math.min(questionCount,current+1)}.`)
  else setCelebrate('')
 }
 function report(){setFinishedAt(Date.now());setScene('report')}

 const reportStats=[{label:'Stars earned',value:`${starsEarned}/${questionCount}`},{label:`Safe (${SAFE} in a row on your own)`,value:`${safeCount}/${questionCount}`},{label:'Number correct',value:totalCorrect},
  ...Array.from({length:questionCount},(_,i)=>{const n=i+1,s=stats[n];return {label:`${n}. ${questionSkills[i]}`,value:!s||!s.tries?'Not practiced':`${s.own>0?'★ ':''}${s.best>=SAFE?'Safe · ':''}${s.own} on my own · ${s.helped} with help · ${s.missed} missed · best run ${s.best}`}})]
 if(scene==='report')return <div className="rtr-report"><CompletionFlow key={finishedAt} timing={{startedAt,endedAt:finishedAt}} slug={testReviewSlug} name={name} hour={hour} completedAt={finishedAt} score={`${starsEarned}/${questionCount} stars`} stats={reportStats} details={['A star means one practice problem of that test question answered correctly with no help.',`Safe means ${SAFE} correct in a row with no help. Help is always free; it only means that problem cannot earn the star.`]} onReturn={()=>setScene('practice')} onImageSaved={()=>clearProgress(testReviewSlug)}/></div>

 return <main className={`ffg-app a2r-app rtr-app ${scene==='welcome'?'':'a2r-practicing'}`}>
  <StarRewards state={stars} restoreRevision={revision}/>
  <header className={`ffg-header ${scene!=='welcome'?'a2r-compact-header':''}`}><div><Link href="/apps/beta">← Beta apps</Link><p className="ffg-eyebrow">AP PRECALCULUS · TOPICS 1.7–1.11</p><div className="ffg-title-row"><h1>{testReviewTitle}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase="Practice every test question." subtitle="Seventeen question types, as many tries as you want" skill="Rational functions: asymptotes, holes, zeros, limits and sign charts" visual={<RationalSketchGraph g={{k:2,c:-2,a:1,hole:3}}/>}
    goal={<><p>A star on each question <strong>17</strong></p><p>In a row to be safe <strong>{SAFE}</strong></p></>} scoreNote="Score = stars earned out of 17. A star needs one correct answer with no help. Help is always free.">
   <form onSubmit={e=>{e.preventDefault();begin()}}>
    {saved&&<div className="a2v-saved" role="status"><p><strong>Saved work on this device:</strong> <span data-no-translate>{`${saved.data.identity.first} ${saved.data.identity.last}`}</span>{` · hour ${saved.data.identity.hour} · ${new Date(saved.savedAt).toLocaleString()}`}</p><button type="button" className="ffg-primary" onClick={()=>{setIdentity(saved.data.identity);setConfirm('resume')}}>Continue</button><button type="button" onClick={()=>{clearProgress(testReviewSlug);setSaved(null)}}>Start over</button></div>}
    <SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start Skill Practice<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name and work are saved only on this device, until you finish or for 7 days. Nothing is uploaded.</p></form>
  </SkillWelcome>
  :q&&<>
   <div ref={top} className="ffg-progress"><SketchFrame/><StreakStars state={stars}/><div className="ffg-total-correct"><span>Number correct</span><strong data-no-translate>{totalCorrect}</strong></div><div className="ffg-practice-score"><span>Stars</span><strong data-no-translate>{starsEarned}<small>/{questionCount}</small></strong></div><button type="button" onClick={report}>Get grade report</button></div>
   <nav className="rtr-nav" aria-label="Test questions">{Array.from({length:questionCount},(_,i)=>{const n=i+1,s=stats[n],star=!!s&&s.own>0,safe=!!s&&s.best>=SAFE;return <button key={n} type="button" aria-current={n===current?'step':undefined} className={`${star?'rtr-starred':''} ${safe?'rtr-safe':''}`} aria-label={`Question ${n}${star?', star earned':''}${safe?', safe':''}`} onClick={()=>go(n)}><b data-no-translate>{n}</b>{star?<PencilStar/>:<span className="rtr-empty" aria-hidden="true"/>}{safe&&<em aria-hidden="true">safe</em>}</button>})}</nav>
   <div className="a2v-actions"><button type="button" onClick={()=>setConfirm('stop')}>Stop & resume later</button>{storageOff&&<p role="alert">Saving is unavailable. Keep this tab open; do not close it.</p>}</div>
   <div className="a2r-status"><span className="ffg-chip">{`QUESTION ${current} · ${questionSkills[current-1].toUpperCase()}`}</span><span className="rtr-safe-meter" aria-label={`${Math.min(stat.streak,SAFE)} of ${SAFE} in a row`}>{stat.best>=SAFE?'Safe ✓':`In a row on your own: ${Math.min(stat.streak,SAFE)} of ${SAFE}`}</span></div>
   <section className="a2r-workspace">
    <section className="a2r-paper rtr-problem"><SketchFrame/>
     <p className="rtr-number" data-no-translate>{current}.</p>
     <h2><Rich text={q.prompt}/></h2>
     {q.givens.map(g=><div key={g} className="rtr-given"><Formula display>{g}</Formula></div>)}
     {q.graph&&<RationalSketchGraph g={q.graph} name={current===9?'h':'f'}/>}
     {q.after&&<p className="rtr-after"><Rich text={q.after}/></p>}
    </section>
    <section className="a2r-paper a2r-answers"><SketchFrame/>
     <div className="a2r-tabs" role="tablist" aria-label="Answer choices or scratch paper"><button type="button" role="tab" aria-selected={!scratch} onClick={()=>setScratch(false)}>Answer choices</button><button type="button" role="tab" aria-selected={scratch} onClick={()=>setScratch(true)}>Scratch paper</button></div>
     <div hidden={scratch}>
      <div className="rtr-choices">{q.choices.map((c,i)=><button key={`${q.id}-${i}`} type="button" disabled={runtime.checked} aria-pressed={runtime.selected===i} className={runtime.checked?(i===q.answer?'rtr-correct':i===runtime.selected?'rtr-wrong':''):runtime.selected===i?'rtr-picked':''} onClick={()=>setRuntime(r=>({...r,selected:i}))}><b className="rtr-letter" aria-hidden="true">{'ABCD'[i]}</b><span className="rtr-choice-text"><Rich text={c}/></span></button>)}</div>
      {!runtime.checked&&<button type="button" className="ffg-primary rtr-check" disabled={runtime.selected<0} onClick={check}>Check answer</button>}
     </div>
     <div hidden={!scratch}><ScratchPad key={`${seed}-${q.id}`} height={320}/></div>
     {!runtime.checked&&<section className="a2v-hints rtr-hints" aria-label="Help">
      {q.hints.slice(0,runtime.hints).map((h,i)=><p key={i}><b>{`Hint ${i+1}.`}</b> <Rich text={h}/></p>)}
      {runtime.hints<q.hints.length&&<button type="button" onClick={()=>setRuntime(r=>({...r,hints:r.hints+1}))}>{runtime.hints?'Another hint':'I need help'}</button>}
      <p className="rtr-help-note">{runtime.hints?'Help is free. This problem will not earn the star; try a new one on your own afterward.':'Help is free. A star needs a correct answer with no help.'}</p>
     </section>}
     {runtime.checked&&<div className={`a2r-feedback ${runtime.selected===q.answer?'a2r-right':'a2r-miss'}`} role="status">
      <strong>{runtime.selected===q.answer?(runtime.hints?'Correct, with help':'Correct!'):'Not this time'}</strong>
      {celebrate&&<p className="rtr-celebrate">{celebrate}</p>}
      {runtime.selected===q.answer&&runtime.hints>0&&<p>Now try a new one on your own to earn the star.</p>}
      {runtime.selected!==q.answer&&<p>Correct answer: <b>{`(${'ABCD'[q.answer]})`}</b> <Rich text={q.choices[q.answer]}/></p>}
      <div className="rtr-solution"><p><b>Worked solution</b></p>{q.solution.map((s,i)=><p key={i}><Rich text={s}/></p>)}</div>
     </div>}
     {runtime.checked&&<div className="rtr-next">
      <button type="button" className={stat.best>=SAFE?'':'ffg-primary'} onClick={another}>{`New question ${current} problem`}</button>
      {current<questionCount?<button type="button" className={stat.best>=SAFE?'ffg-primary':''} onClick={()=>go(current+1)}>{`Go to question ${current+1} →`}</button>:<button type="button" className={stat.best>=SAFE?'ffg-primary':''} onClick={report}>Get grade report →</button>}
      <p>{stat.best>=SAFE?'You are safe on this question. Move on, or keep practicing.':`Aim for ${SAFE} in a row on your own to be safe. You can move to any question at any time.`}</p>
     </div>}
    </section>
   </section>
  </>}
  {confirm==='stop'&&<LocalResumeConfirm kind="stop" onYes={stop} onNo={()=>setConfirm(null)}/>}
  {confirm==='resume'&&saved&&<LocalResumeConfirm kind="resume" identity={saved.data.identity} onYes={resume} onNo={()=>{setConfirm(null);setIdentity({first:'',last:'',hour:''})}}/>}
 </main>
}
