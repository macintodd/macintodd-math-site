'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import type {ReviewQuestion} from '@/lib/a2-review'
import {speedKindNames,speedQuestion,type SpeedKind} from '@/lib/speed-review'
import {a2ReviewSlugs,a2ReviewTitles} from '@/lib/a2-review-info'
import {connectBoard,randomBadge,LIVE_STALE_MS,DONE_SHOWN_MS,type Badge,type BoardBackend,type BoardEntry} from '@/lib/a2-lesson-board'
import {checkGoWord,localDateKey} from '@/lib/a2-go-word'
import {lessonBoardPath} from '@/lib/a2-lesson'
import BadgeMark from '../a2-transformations-lesson/BadgeMark'
import {ChoiceButtons,Information,QuestionStage,backHref} from './ReviewParts'

/** Speed Review (teacher request, December 11, 2026): 60 seconds of mixed multiple-choice questions over everything on the
 *  Unit 1B test except systems: parent functions and families, transformations from graphs and equations, and writing g(x).
 *  Ranked rounds wait for go word widget 6 and post an anonymous badge to the Transformations leaderboard (section v).
 *  Pause stops the clock so the teacher can discuss a question. A paused round still runs and stays on the board while it
 *  is played, but it never counts as a record: when it ends its leaderboard entry is removed. Names never leave the device. */
export const speedSection='v',speedGoWidget=6
const ROUND_MS=60_000
const pts=(n:number)=>`${n} ${n===1?'point':'points'}`
type Round={ranked:boolean;paused:boolean;pauses:number;points:number;answered:number;streak:number;best:number}
type Phase='welcome'|'badge'|'lobby'|'gate'|'timed'|'done'|'report'
const freshRound=(ranked:boolean):Round=>({ranked,paused:false,pauses:0,points:0,answered:0,streak:0,best:0})
/** A round counts as a leaderboard record only if it was a go-word round and was never paused. */
export const roundCounts=(r:Pick<Round,'ranked'|'pauses'>)=>r.ranked&&r.pauses===0

export default function SpeedReview(){
 const slug=a2ReviewSlugs.speed,title=a2ReviewTitles.speed
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[phase,setPhase]=useState<Phase>('welcome'),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false)
 const [badge,setBadge]=useState<Badge>(()=>randomBadge(()=>.5)),[badgeBusy,setBadgeBusy]=useState(false),[goOpen,setGoOpen]=useState(false),[word,setWord]=useState(''),[wrongWord,setWrongWord]=useState(false)
 const [round,setRound]=useState<Round>(freshRound(false)),[q,setQ]=useState<(ReviewQuestion&{kind:SpeedKind})|null>(null),[selected,setSelected]=useState(''),[qNumber,setQNumber]=useState(0)
 const [left,setLeft]=useState(ROUND_MS),[roundNo,setRoundNo]=useState(0),[history,setHistory]=useState<Round[]>([]),[boardNote,setBoardNote]=useState(''),[finishedAt,setFinishedAt]=useState(0)
 const board=useRef<{backend:BoardBackend;id:string;startedAt:number}|null>(null),seed=useRef(1),index=useRef(0),roundRef=useRef(round),lock=useRef(false)
 // The clock: endsAt while running; while paused, remaining holds the time left and endsAt is 0
 const clock=useRef({endsAt:0,remaining:ROUND_MS}),advance=useRef<ReturnType<typeof setTimeout>|null>(null),pendingNext=useRef(false)
 const {first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 useEffect(()=>{roundRef.current=round})
 function entry(status:'live'|'done',r:Round,t:number,b:NonNullable<typeof board.current>):BoardEntry{return {uid:b.backend.uid,color:badge.color,icon:badge.icon,hour,section:speedSection,points:r.points,best:r.best,status,startedAt:b.startedAt,updatedAt:t,...(status==='done'?{finishedAt:t}:{})}}
 function post(status:'live'|'done',r:Round){
  const b=board.current;if(!b||!r.ranked)return
  const t=b.backend.now(),offline=()=>setBoardNote('The leaderboard is offline. Your score still counts here.')
  if(status==='done'&&r.pauses>0){
   // Paused rounds leave the board when they end. If deleting is refused (older rules), hide the row instead: 0 points and already past the 20-minute display window.
   const hide=()=>b.backend.save(b.id,{...entry('done',{...r,points:0,best:0},t,b),finishedAt:t-DONE_SHOWN_MS-LIVE_STALE_MS}).catch(offline)
   ;(b.backend.remove?b.backend.remove(b.id):Promise.reject()).catch(hide)
   return
  }
  b.backend.save(b.id,entry(status,r,t,b)).catch(offline)
 }
 function finish(){const r=roundRef.current;clock.current={endsAt:0,remaining:0};if(advance.current)clearTimeout(advance.current);setLeft(0);setPhase('done');setHistory(h=>[...h,r]);post('done',r)}
 // Tick only while running; the round ends on time even mid-answer
 useEffect(()=>{if(phase!=='timed'||round.paused)return;const timer=setInterval(()=>{const c=clock.current;if(!c.endsAt)return;const l=Math.max(0,c.endsAt-Date.now());setLeft(l);if(l<=0){clearInterval(timer);finish()}},200);return()=>clearInterval(timer)})
 // A live board row goes stale after 2 minutes without an update, so a long pause keeps it fresh
 useEffect(()=>{if(phase!=='timed'||!round.paused||!round.ranked)return;const timer=setInterval(()=>post('live',roundRef.current),45_000);return()=>clearInterval(timer)})
 function enter(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  setEntryError('');setPhase('badge');setBadge(randomBadge());setBadgeBusy(true)
  // One badge per student per class period (shared with the Transformations Lesson and Sprint); random badge after 8 s
  let settled=false;const settle=(b?:Badge)=>{if(settled)return;settled=true;if(b)setBadge(b);setBadgeBusy(false)}
  setTimeout(()=>settle(),8000)
  connectBoard().then(b=>b.reserveBadge?b.reserveBadge(localDateKey(new Date()),hour):Promise.reject()).then(b=>settle(b),()=>settle())
 }
 function nextQuestion(){const i=index.current++;setQ(speedQuestion(seed.current,i));setQNumber(i+1);setSelected('');lock.current=false;pendingNext.current=false}
 function start(ranked:boolean){
  const t=Date.now(),r=freshRound(ranked);setRound(r);roundRef.current=r;clock.current={endsAt:t+ROUND_MS,remaining:ROUND_MS};setLeft(ROUND_MS);setBoardNote('')
  seed.current=Math.floor(Math.random()*2**31);index.current=0;setRoundNo(n=>n+1);nextQuestion();setPhase('timed')
  board.current=null
  if(ranked)connectBoard().then(backend=>{board.current={backend,id:`${backend.uid.slice(0,12)}-${t.toString(36)}`,startedAt:backend.now()};post('live',roundRef.current)}).catch(()=>setBoardNote('The leaderboard is offline. Your score still counts here.'))
 }
 function pause(){
  const r=roundRef.current,c=clock.current;if(phase!=='timed'||r.paused||!c.endsAt)return
  const remaining=Math.max(0,c.endsAt-Date.now());clock.current={endsAt:0,remaining};setLeft(remaining)
  // Keep the answered question (and its correct answer) on screen for the discussion
  if(advance.current){clearTimeout(advance.current);advance.current=null;pendingNext.current=true}
  const next={...r,paused:true,pauses:r.pauses+1};setRound(next);roundRef.current=next
 }
 function resume(){
  const r=roundRef.current,c=clock.current;if(!r.paused)return
  clock.current={endsAt:Date.now()+c.remaining,remaining:c.remaining}
  const next={...r,paused:false};setRound(next);roundRef.current=next
  if(pendingNext.current)nextQuestion()
 }
 function choose(id:string){
  const r=roundRef.current,c=clock.current
  if(!q||lock.current||phase!=='timed'||r.paused||!c.endsAt||Date.now()>=c.endsAt)return
  lock.current=true;const correct=id===q.answer,streak=correct?r.streak+1:0,next={...r,points:r.points+(correct?1:0),answered:r.answered+1,streak,best:Math.max(r.best,streak)}
  setSelected(id);setRound(next);roundRef.current=next;post('live',next)
  advance.current=setTimeout(()=>{advance.current=null;const e=clock.current.endsAt;if(e&&Date.now()<e)nextQuestion()},correct?350:1400)
 }
 useEffect(()=>()=>{if(advance.current)clearTimeout(advance.current)},[])
 const counted=history.filter(roundCounts),bestRanked=counted.reduce((n,r)=>Math.max(n,r.points),0),bestAny=history.reduce((n,r)=>Math.max(n,r.points),0)
 const roundKind=(r:Round)=>roundCounts(r)?'leaderboard':r.ranked?'paused, not ranked':'practice'
 if(phase==='report'){const best=history.reduce((a,b)=>b.points>a.points?b:a,history[0]??round);return <div className="a2r-report"><CompletionFlow key={finishedAt} slug={slug} name={name} hour={hour} completedAt={finishedAt} score={pts(best.points)} stats={[{label:'Best round',value:`${pts(best.points)} (${roundKind(best)})`},{label:'Best leaderboard round',value:counted.length?pts(bestRanked):'None'},{label:'Rounds played',value:history.length},{label:'Best streak',value:history.reduce((n,r)=>Math.max(n,r.best),0)},{label:'Answers in best round',value:`${best.points}/${best.answered} correct`}]} details={['60-second rounds of mixed Unit 1B review: parent functions and families, transformations from graphs and equations, and writing g(x).','Paused rounds do not count as leaderboard records.',`Badge on the leaderboard: ${badge.color} ${badge.icon}`]} onReturn={()=>setPhase('done')}/></div>}
 const answered=!!selected,right=answered?selected===q?.answer:null
 return <main className={`ffg-app a2r-app a2v-app a2v-sprint a2v-speed ${phase==='welcome'?'':'a2r-practicing'}`}>
  <header className={`ffg-header ${phase!=='welcome'?'a2r-compact-header':''}`}><div><Link href={backHref}>← A2 Transformations</Link><p className="ffg-eyebrow">ALGEBRA 2 · UNIT 1B REVIEW</p><div className="ffg-title-row"><h1>{title}</h1><Information widget="speed" open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{phase!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span>{!badgeBusy&&phase!=='badge'&&<BadgeMark badge={badge}/>}</div>}</header>
  {phase==='welcome'?<SkillWelcome catchphrase="Every test skill. One minute." subtitle="60 seconds" skill="Review parent functions, transformations and writing g(x)"
   visual={<div className="a2v-speed-visual"><p><Formula>{'f(x)=\\left|x+7\\right|'}</Formula></p><p><em>A translation 4 units to the left</em></p><p><Formula>{'g(x)=\\left|x+11\\right|'}</Formula></p></div>}
   goal={<><p>1 point per correct answer</p><p>Time limit <strong>60 s</strong></p></>} scoreNote="A mix of every Unit 1B test question type except systems. Misses cost time, not points. A paused round does not count for the leaderboard.">
   <form onSubmit={e=>{e.preventDefault();enter()}}><SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name stays on this device. The leaderboard shows only a random color and icon.</p></form>
  </SkillWelcome>
  :phase==='badge'?<section className="a2r-paper a2v-card"><SketchFrame/>{badgeBusy?<><h2>Choosing a badge nobody in your class has…</h2><p className="a2v-big">One moment.</p></>:<><h2>{`Welcome, ${first.trim()}!`}</h2><p className="a2v-big">Your leaderboard badge is <BadgeMark badge={badge}/></p><p>The leaderboard shows only your badge, never your name.</p><button className="ffg-primary" type="button" onClick={()=>setPhase('lobby')}>Next</button></>}</section>
  :phase==='lobby'||phase==='gate'?<section className="a2r-paper a2v-card"><SketchFrame/>
   <h2>How Speed Review works</h2>
   <ul className="a2v-rules"><li>Answer as many review questions as you can in 60 seconds. Every question is multiple choice.</li><li>Questions mix parent functions, function families, transformations from graphs and equations, and writing g(x).</li><li>Each correct answer is 1 point. A miss shows the right answer for a moment, then the next question.</li><li>Pause stops the clock so you can talk through a question. You can resume, but a paused round does not count for the leaderboard.</li></ul>
   {phase==='gate'||!goOpen?<form className="a2l-gate-form" onSubmit={e=>{e.preventDefault();if(checkGoWord(word,hour,speedGoWidget)){setGoOpen(true);start(true)}else setWrongWord(true)}}>
    <label>Go word<input autoComplete="off" autoCapitalize="characters" spellCheck={false} value={word} onChange={e=>{setWord(e.target.value);setWrongWord(false)}}/></label>
    <button className="ffg-primary" type="submit" disabled={!word.trim()}>Go!</button></form>:<button className="ffg-primary" type="button" onClick={()=>start(true)}>Start a leaderboard round</button>}
   {wrongWord&&<p className="a2l-feedback" role="alert">That is not the go word for your class hour yet. Check the spelling and your class hour.</p>}
   <p className="a2r-tip">{goOpen?'Your teacher has started the competition. Play as many leaderboard rounds as time allows.':'Wait for your teacher’s go word to start a leaderboard round with your class.'}</p>
   <p><button type="button" onClick={()=>start(false)}>Practice round (not on the leaderboard)</button> <a href={lessonBoardPath} target="_blank" rel="noreferrer">Leaderboard ↗</a></p>
  </section>
  :phase==='done'?<section className="a2r-paper a2v-card"><SketchFrame/>
   <h2>{roundCounts(round)?'Time! Your score is on the leaderboard.':round.ranked?'Time! This round was paused, so it does not count for the leaderboard.':'Time! Practice round complete.'}</h2>
   <p className="a2v-score" data-no-translate>{round.points}</p><p className="a2v-big">{`${round.points===1?'point':'points'} · ${round.answered} answered · best streak ${round.best}`}</p>
   {boardNote&&<p className="a2r-tip">{boardNote}</p>}
   <p>{`Best leaderboard round: ${bestRanked} · best of all rounds: ${bestAny}`}</p>
   <div className="a2v-actions"><button className="ffg-primary" type="button" onClick={()=>goOpen?start(true):setPhase('gate')}>{goOpen?'Play another leaderboard round':'Leaderboard round (go word)'}</button><button type="button" onClick={()=>start(false)}>Practice round</button><button type="button" onClick={()=>{setFinishedAt(Date.now());setPhase('report')}}>Get completion record</button></div>
  </section>
  :q&&<section className="a2v-timed">
   <div className="a2l-speed-bar"><BadgeMark badge={badge}/><span className={`a2l-clock ${left<=10000?'a2l-clock-low':''}`} data-no-translate>{Math.ceil(left/1000)}s</span><span>Points <b data-no-translate>{round.points}</b></span><span>Streak <b data-no-translate>{round.streak}</b> · best <b data-no-translate>{round.best}</b></span><span className="ffg-chip">{!round.ranked?'PRACTICE':roundCounts(round)?'LEADERBOARD':'NOT RANKED'}</span>
    {round.paused?<button className="ffg-primary a2v-pause" type="button" onClick={resume}>▶ Resume</button>:<button className="a2v-pause" type="button" onClick={pause}>❚❚ Pause</button>}</div>
   {round.paused&&<p className="a2v-paused" role="status">{round.ranked?'Paused. The clock is stopped. This round no longer counts for the leaderboard; you can still finish it.':'Paused. The clock is stopped.'}</p>}
   {!round.paused&&round.ranked&&round.pauses>0&&<p className="a2v-paused-note">This round was paused, so it will not count for the leaderboard.</p>}
   <div className="a2r-workspace"><section className="a2r-paper a2r-problem"><SketchFrame/><p className="a2v-qkind">{`Question ${qNumber} · ${speedKindNames[q.kind]}`}</p><QuestionStage key={`${roundNo}-${q.id}`} q={q} answered={answered} right={right}/>
     {round.paused&&answered&&q.explain&&<div className="a2v-why"><strong>Why</strong><p>{q.explain}</p></div>}</section>
    <section className="a2r-paper a2r-answers"><SketchFrame/><h2>Choose the answer</h2><ChoiceButtons q={q} selected={selected} answered={answered} onChoose={choose}/></section></div>
  </section>}
 </main>
}
