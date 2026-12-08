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
import {awayCounts,choiceLabel,quizClock,quizMathBoardMetadata} from '@/lib/a2-quiz-report'
import {confidenceLabels,difficultyLabels} from '@/components/practice/PracticeReflection'
import {heartbeatMathBoard,HEARTBEAT_MS,loginToMathBoard,releaseMathBoardSession,saveMathBoardProgress,submitMathBoardScore,withTimeout,type MathBoardSession} from '@/lib/mathboard/browser-report'
import {ChoiceButtons,Information,QuestionStage,backHref} from './ReviewParts'

/** A2 Transformations Quiz: 20 questions, no feedback until submitted. A web page cannot lock the browser, so the quiz asks
 *  for full screen and records every time the student leaves: tab hidden, app switch (window blur), full-screen exit, and
 *  reopening the quiz after a reload. The record stays on this device and appears on the completion image.
 *  Optional Macintodd ID (December 8, 2026): progress (no names) saves to MathBoard's cloud and the finished record
 *  (score, every answer, the away log and both reflections; no name or class hour) is sent once when the completion
 *  record is made. Without an ID, or when MathBoard is not open, the quiz works on this device only, as before. */
export type AwayEvent={kind:'left'|'fullscreen'|'reopened';at:number;seconds:number}
type Work={seed:number;answers:Record<string,string>;current:number;events:AwayEvent[];startedAt:number;submittedAt:number|null}
type Saved=Work&{identity:{first:string;last:string;hour:string};macintoddId?:string}
/** Cloud copy: never the name or class hour. reported = this attempt's record was already sent. */
type CloudWork=Work&{reported?:boolean}
const slug=a2ReviewSlugs.quiz,WIDGET_ID='a2-transformations-quiz'
export const awaySummary=awayCounts
const clock=quizClock
/** Right so far and answered so far (right or wrong), for MathBoard's live view. */
const counts=(questions:ReviewQuestion[],answers:Record<string,string>)=>({currentScore:questions.filter(q=>answers[q.id]===q.answer).length,questionsAnswered:questions.filter(q=>answers[q.id]).length})
const notSent='Not sent to MathBoard. Turn in this completion record as usual.'
const eventText=(e:AwayEvent)=>`${new Date(e.at).toLocaleTimeString()} · ${e.kind==='left'?`Left the quiz for ${Math.max(1,Math.round(e.seconds))} s`:e.kind==='fullscreen'?'Exited full screen':'Reopened the quiz (page reload or return)'}`

export default function Quiz(){
 const title=a2ReviewTitles.quiz
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'quiz'|'results'|'report'>('welcome'),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false)
 const [seed,setSeed]=useState(0),[questions,setQuestions]=useState<ReviewQuestion[]>([]),[answers,setAnswers]=useState<Record<string,string>>({}),[current,setCurrent]=useState(0),[events,setEvents]=useState<AwayEvent[]>([]),[startedAt,setStartedAt]=useState(0),[submittedAt,setSubmittedAt]=useState(0)
 const [warning,setWarning]=useState(''),[confirm,setConfirm]=useState(false),[fullscreen,setFullscreen]=useState(false),[saved,setSaved]=useState<{data:Saved;savedAt:number}|null>(null),[finishedAt,setFinishedAt]=useState(0)
 const [paused,setPaused]=useState(false),[confirmResume,setConfirmResume]=useState(false)
 const [macId,setMacId]=useState(''),[mb,setMb]=useState<MathBoardSession|null>(null),[connecting,setConnecting]=useState(false),[loginFail,setLoginFail]=useState(''),[mbNote,setMbNote]=useState(''),[cloudOffer,setCloudOffer]=useState<{data:CloudWork;savedMs:number|null}|null>(null)
 const sending=useRef<Promise<string>|null>(null),reported=useRef(false),cloudWarned=useRef(false)
 const away=useRef<number|null>(null),recorded=useRef(false),{first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 useEffect(()=>{const s=loadProgress<Saved>(slug);if(s)queueMicrotask(()=>setSaved(s))},[])
 // Keep the save current (answers, position and the away record) whenever the quiz changes
 useEffect(()=>{if(scene!=='quiz'&&scene!=='results'||recorded.current)return;saveProgress<Saved>(slug,{identity,macintoddId:mb?macId.trim():undefined,seed,answers,current,events,startedAt,submittedAt:submittedAt||null})},[scene,identity,mb,macId,seed,answers,current,events,startedAt,submittedAt])
 // Cloud copy for MathBoard (no names), shortly after each change
 useEffect(()=>{
  if(!mb||scene!=='quiz'&&scene!=='results'||reported.current)return
  const id=setTimeout(()=>{saveMathBoardProgress(mb,{seed,answers,current,events,startedAt,submittedAt:submittedAt||null} satisfies CloudWork,counts(questions,answers)).catch(()=>{if(!cloudWarned.current){cloudWarned.current=true;setMbNote('MathBoard is not saving right now (offline or the assignment was closed). Your work is still saved on this device.')}})},1200)
  return()=>clearTimeout(id)
 },[mb,scene,questions,seed,answers,current,events,startedAt,submittedAt])
 // Heartbeat keeps this device's MathBoard session active until the record is sent
 useEffect(()=>{if(!mb||scene==='welcome')return;const id=setInterval(()=>{if(!reported.current)heartbeatMathBoard(mb).catch(()=>{})},HEARTBEAT_MS);return()=>clearInterval(id)},[mb,scene])
 // Leaving: tab hidden or window blur starts the clock; coming back records one event
 useEffect(()=>{
  if(scene!=='quiz')return
  const leave=()=>{if(away.current===null)away.current=Date.now()}
  const back=()=>{if(away.current===null||document.visibilityState==='hidden')return;const at=away.current,seconds=(Date.now()-at)/1000;away.current=null;setEvents(e=>[...e,{kind:'left',at,seconds}]);{const n=Math.max(1,Math.round(seconds));setWarning(`You left the quiz for ${n} ${n===1?'second':'seconds'}. This is recorded on your quiz record.`)}}
  const visibility=()=>document.visibilityState==='hidden'?leave():back()
  const fs=()=>{const on=!!document.fullscreenElement;setFullscreen(on);if(!on){setEvents(e=>[...e,{kind:'fullscreen',at:Date.now(),seconds:0}]);setWarning('You exited full screen. This is recorded on your quiz record.')}}
  document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',leave);window.addEventListener('focus',back);document.addEventListener('fullscreenchange',fs)
  return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',leave);window.removeEventListener('focus',back);document.removeEventListener('fullscreenchange',fs)}
 },[scene])
 function goFullscreen(){const el=document.documentElement;try{const p=el.requestFullscreen?.();if(p)p.then(()=>setFullscreen(true)).catch(()=>{})}catch{}}
 async function begin(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  setEntryError('');setLoginFail('')
  if(!macId.trim()){setMb(null);startFresh();return}
  goFullscreen();setConnecting(true)
  const r=await loginToMathBoard<CloudWork>(WIDGET_ID,macId);setConnecting(false)
  if(!r.ok){setMb(null);setLoginFail(r.message);return}
  setMb(r.session);setMbNote('')
  const p=r.progress?.data
  if(p&&!p.reported&&typeof p.seed==='number'&&p.startedAt)setCloudOffer({data:p,savedMs:r.progress!.savedMs});else startFresh()
 }
 function freshAttempt(){recorded.current=false;reported.current=false;sending.current=null;cloudWarned.current=false}
 function startFresh(){
  const s=Math.floor(Math.random()*2**31),t=Date.now();freshAttempt();clearProgress(slug);setSaved(null);setCloudOffer(null);setLoginFail('')
  setSeed(s);setQuestions(quizQuestions(s));setAnswers({});setCurrent(0);setEvents([]);setStartedAt(t);setSubmittedAt(0);setWarning('');setEntryError('');setScene('quiz');goFullscreen()
 }
 function restore(d:Work,t=Date.now()){
  setSeed(d.seed);setQuestions(quizQuestions(d.seed));setAnswers(d.answers??{});setCurrent(d.current??0);setStartedAt(d.startedAt)
  if(d.submittedAt){setEvents(d.events??[]);setSubmittedAt(d.submittedAt);setScene('results');return}
  setEvents([...(d.events??[]),{kind:'reopened',at:t,seconds:0}]);setWarning('You reopened the quiz. This is recorded on your quiz record.');setScene('quiz');goFullscreen()
 }
 function resumeCloud(){const offer=cloudOffer;if(!offer)return;freshAttempt();clearProgress(slug);setSaved(null);setCloudOffer(null);restore(offer.data)}
 function requestResume(){const latest=loadProgress<Saved>(slug);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}setSaved(latest);setIdentity(latest.data.identity);setEntryError('');setConfirmResume(true)}
 function stop(){
  setPaused(false)
  const work:Work={seed,answers,current,events,startedAt,submittedAt:submittedAt||null},local=saveProgress<Saved>(slug,{...work,identity,macintoddId:mb?macId.trim():undefined})
  if(!local&&!mb){setWarning('This browser could not save progress. Keep this page open until you finish.');return}
  // Save the cloud copy now and release the 15-minute lock so the student can continue on another device right away
  if(mb){const session=mb;saveMathBoardProgress(session,work satisfies CloudWork,counts(questions,answers)).then(()=>releaseMathBoardSession(session)).catch(()=>{})}
  away.current=null;setSaved(loadProgress<Saved>(slug));setIdentity({first:'',last:'',hour:''});setMacId('');setMb(null);setMbNote('');setScene('welcome')
 }
 function resume(){
  const latest=loadProgress<Saved>(slug);setConfirmResume(false);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}const d=latest.data
  freshAttempt();setIdentity(d.identity);restore(d)
  // Reconnect to MathBoard with the ID saved on this device (the work itself comes from this device)
  setMb(null);setMacId(d.macintoddId??'')
  if(d.macintoddId)loginToMathBoard<CloudWork>(WIDGET_ID,d.macintoddId).then(r=>{if(r.ok)setMb(r.session);else setMbNote(`Not connected to MathBoard: ${r.message} Your work is still saved on this device.`)})
 }
 /** Runs when the student asks for the completion record (both ratings given): send the full record once, then print its status. */
 function sendToMathBoard(r:{confidence:number;difficulty:number;question:string}){
  if(!mb)return Promise.resolve([macId.trim()?notSent:'No Macintodd ID entered. Turn in this completion record as usual.'])
  if(!sending.current){
   const session=mb,{score,possible,metadata}=quizMathBoardMetadata({questions,answers,events,startedAt,submittedAt,seed,reflection:{question:r.question,confidence:r.confidence,confidenceLabel:confidenceLabels[r.confidence-1],difficulty:r.difficulty,difficultyLabel:difficultyLabels[r.difficulty-1]}})
   const p=submitMathBoardScore(session,score,possible,metadata).then(()=>{reported.current=true;saveMathBoardProgress(session,{seed,answers,current,events,startedAt,submittedAt,reported:true} satisfies CloudWork,counts(questions,answers)).catch(()=>{});return 'Sent to MathBoard ✓'})
   p.catch(()=>{if(sending.current===p)sending.current=null})
   sending.current=p
  }
  return withTimeout(sending.current,12000).then(line=>[line],()=>[notSent])
 }
 function submit(){setConfirm(false);setSubmittedAt(Date.now());setScene('results');if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}
 const q=questions[current],answeredCount=questions.filter(x=>answers[x.id]).length,correct=questions.filter(x=>answers[x.id]===x.answer).length,sum=awaySummary(events)
 const bySkill=reviewSkills.map(skill=>{const items=questions.filter(x=>x.skill===skill);return {skill,total:items.length,right:items.filter(x=>answers[x.id]===x.answer).length}}).filter(r=>r.total)
 const awayLine=`Left the quiz ${sum.left} ${sum.left===1?'time':'times'} (${sum.seconds} s away) · full-screen exits ${sum.fullscreen} · reopened ${sum.reopened}`
 if(scene==='report')return <div className="a2r-report"><CompletionFlow key={finishedAt} timing={{startedAt:startedAt||null,endedAt:submittedAt}} slug={slug} name={name} hour={hour} completedAt={submittedAt} score={`${correct}/${quizLength}`}
  stats={[{label:'Correct',value:`${correct}/${quizLength}`},...bySkill.map(r=>({label:reviewSkillInfo[r.skill].title,value:`${r.right}/${r.total}`})),{label:'Time used',value:clock(submittedAt-startedAt)},{label:'Times left the quiz',value:sum.left},{label:'Time away',value:`${sum.seconds} s`},{label:'Full-screen exits',value:sum.fullscreen},{label:'Reopened',value:sum.reopened}]}
  details={[`Quiz record: ${awayLine}.`,...events.slice(0,12).map(eventText),...(events.length>12?[`…and ${events.length-12} more`]:[])]} beforeRecord={sendToMathBoard} onReturn={()=>setScene('results')} onImageSaved={()=>{recorded.current=true;clearProgress(slug)}}/></div>
 return <main className={`ffg-app a2r-app a2v-app a2v-quiz ${scene==='welcome'?'':'a2r-practicing'}`}>
  <header className={`ffg-header ${scene!=='welcome'?'a2r-compact-header':''}`}><div>{scene==='quiz'?<span className="a2v-locked-link">Quiz in progress</span>:<Link href={backHref}>← A2 Transformations</Link>}<p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{title}</h1><Information widget="quiz" open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase="Show what you know." subtitle="20 questions · no hints" skill="Identify function families, parent functions and transformations"
   visual={<div className="a2v-welcome-list">{reviewSkills.map((s,i)=><p key={s}><span aria-hidden="true">{i+1}</span>{reviewSkillInfo[s].title}</p>)}</div>}
   goal={<><p>Answer all <strong>20</strong></p><p>Stay on this tab</p></>} scoreNote="Score = number correct out of 20. You see your results after you submit.">
   <form onSubmit={e=>{e.preventDefault();begin()}}>
    {saved&&<div className="a2v-saved" role="status"><p><strong>{saved.data.submittedAt?'A submitted quiz is saved on this device:':'A quiz in progress is saved on this device:'}</strong> <span data-no-translate>{`${saved.data.identity.first} ${saved.data.identity.last}`}</span>{` · hour ${saved.data.identity.hour}`}</p><button type="button" className="ffg-primary" onClick={requestResume}>{saved.data.submittedAt?'See results':'Resume quiz'}</button></div>}
    <SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/>
    <div className="a2v-mbid"><label htmlFor="a2v-mbid-input">Macintodd ID</label><input id="a2v-mbid-input" value={macId} onChange={e=>{setMacId(e.target.value);setLoginFail('')}} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="a2v-mbid-hint" data-no-translate/><p id="a2v-mbid-hint">Optional. Enter it to send your quiz to MathBoard and to continue on another device.</p></div>
    {loginFail&&<div className="a2v-saved a2v-mbfail" role="alert"><p><strong>{loginFail}</strong></p><p>You can fix your ID and press Start again, or take the quiz without MathBoard. You will still get your completion record.</p><button type="button" onClick={()=>{setMb(null);startFresh()}}>Start without MathBoard</button></div>}
    <ul className="a2v-rules"><li>The quiz opens in full screen. Stay on this tab until you submit.</li><li>Leaving the tab, switching apps, exiting full screen or reloading the page is recorded on your quiz record with the time.</li><li>You can move between questions and change answers until you submit.</li></ul>
    <button className="skill-welcome-start" type="submit" disabled={connecting}>{connecting?'Connecting to MathBoard…':saved&&!saved.data.submittedAt?'Start a new quiz':'Start the quiz'}<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name and class hour stay on this device. With a Macintodd ID, your answers, quiz record, score and reflections (no name) go to MathBoard.</p></form>
  </SkillWelcome>
  :scene==='quiz'&&q?<>
   <div className="ffg-progress a2v-quiz-bar"><SketchFrame/><div className="ffg-total-correct"><span>Answered</span><strong data-no-translate>{`${answeredCount}/${quizLength}`}</strong></div><div className={`ffg-total-correct ${sum.left+sum.fullscreen+sum.reopened?'a2v-flagged':''}`}><span>Left the quiz</span><strong data-no-translate>{sum.left+sum.fullscreen+sum.reopened}</strong></div><button type="button" onClick={()=>setPaused(true)}>Stop & resume later</button><button type="button" className="ffg-primary" onClick={()=>setConfirm(true)}>Submit quiz</button></div>
   {warning&&<p className="a2v-warning" role="alert">{warning} <button type="button" onClick={()=>setWarning('')}>OK</button></p>}
   {mbNote&&<p className="a2v-warning a2v-mbnote" role="status">{mbNote} <button type="button" onClick={()=>setMbNote('')}>OK</button></p>}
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
    {mb&&<p className="a2v-mbstatus">Connected to MathBoard. Your quiz is sent when you get your completion record.</p>}{!mb&&mbNote&&<p className="a2v-mbstatus">{mbNote}</p>}
    <button className="ffg-primary" type="button" onClick={()=>{setFinishedAt(Date.now());setScene('report')}}>Get completion record →</button></div>
   <h2>Check your answers</h2>
   <ol className="a2v-review-list">{questions.map((x,i)=>{const mine=answers[x.id],ok=mine===x.answer,label=(id?:string)=>choiceLabel(x,id);return <li key={x.id} className={ok?'a2v-ok':'a2v-miss'}><strong>{`${i+1}. ${ok?'✓':'✗'} ${x.prompt}`}</strong>{x.display.kind==='tex'&&<Formula>{x.display.lines[x.display.lines.length-1]}</Formula>}<p>{`Your answer: ${label(mine)}`}</p>{!ok&&<p>{`Correct answer: ${label(x.answer)}`}</p>}{x.answerTex&&<Formula>{x.answerTex}</Formula>}</li>})}</ol>
  </section>:null}
  {paused&&<LocalResumeConfirm kind="stop" message={mb?'Your work is saved to your Macintodd ID. You can resume on any device by entering the same ID while the quiz is open in MathBoard. It is also saved on this iPad for 7 days.':undefined} onYes={stop} onNo={()=>setPaused(false)}/>}
  {cloudOffer&&<div className="a2v-confirm" role="dialog" aria-modal="true" aria-labelledby="a2v-cloud-title"><div className="a2r-paper"><SketchFrame/><h2 id="a2v-cloud-title">{cloudOffer.data.submittedAt?'Your submitted quiz is saved in MathBoard':'Your quiz is saved in MathBoard'}</h2><p>{`Saved ${cloudOffer.savedMs?new Date(cloudOffer.savedMs).toLocaleString():'earlier'}.`}</p><div className="a2v-actions"><button type="button" onClick={startFresh}>Start over</button><button type="button" className="ffg-primary" onClick={resumeCloud}>Resume from where you left off</button></div></div></div>}
  {confirmResume&&saved&&<LocalResumeConfirm kind="resume" identity={saved.data.identity} onYes={resume} onNo={()=>{setConfirmResume(false);setIdentity({first:'',last:'',hour:''})}}/>}
 </main>
}
