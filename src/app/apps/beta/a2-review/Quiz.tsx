'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {quizLength,quizQuestions,reviewSkillInfo,reviewSkills,type ReviewQuestion} from '@/lib/a2-review'
import {a2ReviewSlugs,a2ReviewTitles} from '@/lib/a2-review-info'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {ChoiceButtons,Information,QuestionStage,backHref} from './ReviewParts'

/** A2 Transformations Quiz: 20 questions, no feedback until submitted. A web page cannot lock the browser, so the quiz asks
 *  for full screen and records every time the student leaves: tab hidden, app switch (window blur), full-screen exit, and
 *  reopening the quiz after a reload. The record stays on this device and appears on the completion image. */
export type AwayEvent={kind:'left'|'fullscreen'|'reopened';at:number;seconds:number}
type Saved={identity:{first:string;last:string;hour:string};seed:number;answers:Record<string,string>;current:number;events:AwayEvent[];startedAt:number;submittedAt:number|null}
const slug=a2ReviewSlugs.quiz
export const awaySummary=(events:AwayEvent[])=>({left:events.filter(e=>e.kind==='left').length,seconds:Math.round(events.reduce((n,e)=>n+e.seconds,0)),fullscreen:events.filter(e=>e.kind==='fullscreen').length,reopened:events.filter(e=>e.kind==='reopened').length})
const clock=(ms:number)=>{const s=Math.max(0,Math.round(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
const eventText=(e:AwayEvent)=>`${new Date(e.at).toLocaleTimeString()} · ${e.kind==='left'?`Left the quiz for ${Math.max(1,Math.round(e.seconds))} s`:e.kind==='fullscreen'?'Exited full screen':'Reopened the quiz (page reload or return)'}`

export default function Quiz(){
 const title=a2ReviewTitles.quiz
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'quiz'|'results'|'report'>('welcome'),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false)
 const [seed,setSeed]=useState(0),[questions,setQuestions]=useState<ReviewQuestion[]>([]),[answers,setAnswers]=useState<Record<string,string>>({}),[current,setCurrent]=useState(0),[events,setEvents]=useState<AwayEvent[]>([]),[startedAt,setStartedAt]=useState(0),[submittedAt,setSubmittedAt]=useState(0)
 const [warning,setWarning]=useState(''),[confirm,setConfirm]=useState(false),[fullscreen,setFullscreen]=useState(false),[saved,setSaved]=useState<{data:Saved;savedAt:number}|null>(null),[finishedAt,setFinishedAt]=useState(0),[now,setNow]=useState(0)
 const [paused,setPaused]=useState(false),[confirmResume,setConfirmResume]=useState(false)
 const away=useRef<number|null>(null),recorded=useRef(false),{first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 useEffect(()=>{const s=loadProgress<Saved>(slug);if(s)queueMicrotask(()=>setSaved(s))},[])
 // Keep the save current (answers, position and the away record) whenever the quiz changes
 useEffect(()=>{if(scene!=='quiz'&&scene!=='results'||recorded.current)return;saveProgress<Saved>(slug,{identity,seed,answers,current,events,startedAt,submittedAt:submittedAt||null})},[scene,identity,seed,answers,current,events,startedAt,submittedAt])
 // Leaving: tab hidden or window blur starts the clock; coming back records one event
 useEffect(()=>{
  if(scene!=='quiz')return
  const leave=()=>{if(away.current===null)away.current=Date.now()}
  const back=()=>{if(away.current===null||document.visibilityState==='hidden')return;const at=away.current,seconds=(Date.now()-at)/1000;away.current=null;setEvents(e=>[...e,{kind:'left',at,seconds}]);{const n=Math.max(1,Math.round(seconds));setWarning(`You left the quiz for ${n} ${n===1?'second':'seconds'}. This is recorded on your quiz record.`)}}
  const visibility=()=>document.visibilityState==='hidden'?leave():back()
  const fs=()=>{const on=!!document.fullscreenElement;setFullscreen(on);if(!on){setEvents(e=>[...e,{kind:'fullscreen',at:Date.now(),seconds:0}]);setWarning('You exited full screen. This is recorded on your quiz record.')}}
  document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',leave);window.addEventListener('focus',back);document.addEventListener('fullscreenchange',fs)
  const timer=setInterval(()=>setNow(Date.now()),1000)
  return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',leave);window.removeEventListener('focus',back);document.removeEventListener('fullscreenchange',fs);clearInterval(timer)}
 },[scene])
 function goFullscreen(){const el=document.documentElement;try{const p=el.requestFullscreen?.();if(p)p.then(()=>setFullscreen(true)).catch(()=>{})}catch{}}
 function begin(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  const s=Math.floor(Math.random()*2**31),t=Date.now();recorded.current=false;clearProgress(slug);setSaved(null)
  setSeed(s);setQuestions(quizQuestions(s));setAnswers({});setCurrent(0);setEvents([]);setStartedAt(t);setNow(t);setSubmittedAt(0);setWarning('');setEntryError('');setScene('quiz');goFullscreen()
 }
 function requestResume(){const latest=loadProgress<Saved>(slug);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}setSaved(latest);setIdentity(latest.data.identity);setEntryError('');setConfirmResume(true)}
 function stop(){setPaused(false);if(!saveProgress<Saved>(slug,{identity,seed,answers,current,events,startedAt,submittedAt:submittedAt||null})){setWarning('This browser could not save progress. Keep this page open until you finish.');return}away.current=null;setSaved(loadProgress<Saved>(slug));setIdentity({first:'',last:'',hour:''});setScene('welcome')}
 function resume(){
  const latest=loadProgress<Saved>(slug);setConfirmResume(false);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}const d=latest.data,t=Date.now()
  setIdentity(d.identity);setSeed(d.seed);setQuestions(quizQuestions(d.seed));setAnswers(d.answers);setCurrent(d.current);setStartedAt(d.startedAt);setNow(t)
  if(d.submittedAt){setEvents(d.events);setSubmittedAt(d.submittedAt);setScene('results');return}
  setEvents([...d.events,{kind:'reopened',at:t,seconds:0}]);setWarning('You reopened the quiz. This is recorded on your quiz record.');setScene('quiz');goFullscreen()
 }
 function submit(){setConfirm(false);setSubmittedAt(Date.now());setScene('results');if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}
 const q=questions[current],answeredCount=questions.filter(x=>answers[x.id]).length,correct=questions.filter(x=>answers[x.id]===x.answer).length,sum=awaySummary(events)
 const bySkill=reviewSkills.map(skill=>{const items=questions.filter(x=>x.skill===skill);return {skill,total:items.length,right:items.filter(x=>answers[x.id]===x.answer).length}}).filter(r=>r.total)
 const awayLine=`Left the quiz ${sum.left} ${sum.left===1?'time':'times'} (${sum.seconds} s away) · full-screen exits ${sum.fullscreen} · reopened ${sum.reopened}`
 if(scene==='report')return <div className="a2r-report"><CompletionFlow key={finishedAt} timing={{startedAt:startedAt||null,endedAt:submittedAt}} slug={slug} name={name} hour={hour} completedAt={submittedAt} score={`${correct}/${quizLength}`}
  stats={[{label:'Correct',value:`${correct}/${quizLength}`},...bySkill.map(r=>({label:reviewSkillInfo[r.skill].title,value:`${r.right}/${r.total}`})),{label:'Time used',value:clock(submittedAt-startedAt)},{label:'Times left the quiz',value:sum.left},{label:'Time away',value:`${sum.seconds} s`},{label:'Full-screen exits',value:sum.fullscreen},{label:'Reopened',value:sum.reopened}]}
  details={[`Quiz record: ${awayLine}.`,...events.slice(0,12).map(eventText),...(events.length>12?[`…and ${events.length-12} more`]:[])]} onReturn={()=>setScene('results')} onImageSaved={()=>{recorded.current=true;clearProgress(slug)}}/></div>
 return <main className={`ffg-app a2r-app a2v-app a2v-quiz ${scene==='welcome'?'':'a2r-practicing'}`}>
  <header className={`ffg-header ${scene!=='welcome'?'a2r-compact-header':''}`}><div>{scene==='quiz'?<span className="a2v-locked-link">Quiz in progress</span>:<Link href={backHref}>← A2 Transformations</Link>}<p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{title}</h1><Information widget="quiz" open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase="Show what you know." subtitle="20 questions · no hints" skill="Identify function families, parent functions and transformations"
   visual={<div className="a2v-welcome-list">{reviewSkills.map((s,i)=><p key={s}><span aria-hidden="true">{i+1}</span>{reviewSkillInfo[s].title}</p>)}</div>}
   goal={<><p>Answer all <strong>20</strong></p><p>Stay on this tab</p></>} scoreNote="Score = number correct out of 20. You see your results after you submit.">
   <form onSubmit={e=>{e.preventDefault();begin()}}>
    {saved&&<div className="a2v-saved" role="status"><p><strong>{saved.data.submittedAt?'A submitted quiz is saved on this device:':'A quiz in progress is saved on this device:'}</strong> <span data-no-translate>{`${saved.data.identity.first} ${saved.data.identity.last}`}</span>{` · hour ${saved.data.identity.hour}`}</p><button type="button" className="ffg-primary" onClick={requestResume}>{saved.data.submittedAt?'See results':'Resume quiz'}</button></div>}
    <SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/>
    <ul className="a2v-rules"><li>The quiz opens in full screen. Stay on this tab until you submit.</li><li>Leaving the tab, switching apps, exiting full screen or reloading the page is recorded on your quiz record with the time.</li><li>You can move between questions and change answers until you submit.</li></ul>
    <button className="skill-welcome-start" type="submit">{saved&&!saved.data.submittedAt?'Start a new quiz':'Start the quiz'}<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name, answers and quiz record are saved only on this device. Nothing is uploaded.</p></form>
  </SkillWelcome>
  :scene==='quiz'&&q?<>
   <div className="ffg-progress a2v-quiz-bar"><SketchFrame/><div className="ffg-total-correct"><span>Answered</span><strong data-no-translate>{`${answeredCount}/${quizLength}`}</strong></div><div className="ffg-total-correct"><span>Time used</span><strong data-no-translate>{clock(now-startedAt)}</strong></div><div className={`ffg-total-correct ${sum.left+sum.fullscreen+sum.reopened?'a2v-flagged':''}`}><span>Left the quiz</span><strong data-no-translate>{sum.left+sum.fullscreen+sum.reopened}</strong></div><button type="button" onClick={()=>setPaused(true)}>Stop & resume later</button><button type="button" className="ffg-primary" onClick={()=>setConfirm(true)}>Submit quiz</button></div>
   {warning&&<p className="a2v-warning" role="alert">{warning} <button type="button" onClick={()=>setWarning('')}>OK</button></p>}
   {!fullscreen&&<p className="a2v-fs-note"><button type="button" onClick={goFullscreen}>Return to full screen</button></p>}
   <nav className="a2v-dots" aria-label="Questions">{questions.map((x,i)=><button key={x.id} type="button" aria-current={i===current?'step':undefined} className={answers[x.id]?'a2v-done':''} onClick={()=>setCurrent(i)} aria-label={`Question ${i+1}${answers[x.id]?' (answered)':''}`}>{i+1}</button>)}</nav>
   <section className="a2r-workspace">
    <section className="a2r-paper a2r-problem"><SketchFrame/><p className="ffg-chip">{`QUESTION ${current+1} OF ${quizLength}`}</p><QuestionStage key={q.id} q={q} answered={false} right={null}/></section>
    <section className="a2r-paper a2r-answers"><SketchFrame/><h2>Choose your answer.</h2><ChoiceButtons q={q} selected={answers[q.id]??''} answered={false} revealAnswer={false} onChoose={id=>setAnswers(a=>({...a,[q.id]:id}))}/>
     <div className="a2v-actions"><button type="button" disabled={current===0} onClick={()=>setCurrent(c=>c-1)}>← Previous</button>{current<quizLength-1?<button type="button" className="ffg-primary" onClick={()=>setCurrent(c=>c+1)}>Next →</button>:<button type="button" className="ffg-primary" onClick={()=>setConfirm(true)}>Submit quiz</button>}</div>
    </section>
   </section>
   {confirm&&<div className="a2v-confirm" role="dialog" aria-modal="true" aria-labelledby="a2v-confirm-title"><div className="a2r-paper"><SketchFrame/><h2 id="a2v-confirm-title">Submit your quiz?</h2><p>{answeredCount<quizLength?`You have ${quizLength-answeredCount} unanswered ${quizLength-answeredCount===1?'question':'questions'}. Unanswered questions are marked wrong.`:'All 20 questions are answered. You cannot change answers after you submit.'}</p><div className="a2v-actions"><button type="button" onClick={()=>setConfirm(false)}>Keep working</button><button type="button" className="ffg-primary" onClick={submit}>Submit</button></div></div></div>}
  </>
  :scene==='results'?<section className="a2v-results">
   <div className="a2r-paper a2v-card"><SketchFrame/><h2>Quiz submitted</h2><p className="a2v-score" data-no-translate>{`${correct}/${quizLength}`}</p>
    <ul className="a2v-skill-results">{bySkill.map(r=><li key={r.skill}><span>{reviewSkillInfo[r.skill].title}</span><b data-no-translate>{`${r.right}/${r.total}`}</b></li>)}</ul>
    <p className={sum.left+sum.fullscreen+sum.reopened?'a2v-flag-line':''}>{awayLine}</p>
    <button className="ffg-primary" type="button" onClick={()=>{setFinishedAt(Date.now());setScene('report')}}>Get completion record →</button></div>
   <h2>Check your answers</h2>
   <ol className="a2v-review-list">{questions.map((x,i)=>{const mine=answers[x.id],ok=mine===x.answer,label=(id?:string)=>{const c=x.choices.find(c=>c.id===id);return c?(c.text??(c.graph?`Graph ${String.fromCharCode(65+x.choices.indexOf(c))}`:id)):'(no answer)'};return <li key={x.id} className={ok?'a2v-ok':'a2v-miss'}><strong>{`${i+1}. ${ok?'✓':'✗'} ${x.prompt}`}</strong>{x.display.kind==='tex'&&<Formula>{x.display.lines[x.display.lines.length-1]}</Formula>}<p>{`Your answer: ${label(mine)}`}</p>{!ok&&<p>{`Correct answer: ${label(x.answer)}`}</p>}{x.answerTex&&<Formula>{x.answerTex}</Formula>}</li>})}</ol>
  </section>:null}
  {paused&&<LocalResumeConfirm kind="stop" onYes={stop} onNo={()=>setPaused(false)}/>}
  {confirmResume&&saved&&<LocalResumeConfirm kind="resume" identity={saved.data.identity} onYes={resume} onNo={()=>{setConfirmResume(false);setIdentity({first:'',last:'',hour:''})}}/>}
 </main>
}
