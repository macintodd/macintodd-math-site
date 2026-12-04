'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {seededRng,sprintQuestion,sprintStage,type ReviewQuestion} from '@/lib/a2-review'
import {a2ReviewSlugs,a2ReviewTitles} from '@/lib/a2-review-info'
import {connectBoard,randomBadge,type Badge,type BoardBackend,type BoardEntry} from '@/lib/a2-lesson-board'
import {checkGoWord,localDateKey} from '@/lib/a2-go-word'
import {lessonBoardPath} from '@/lib/a2-lesson'
import BadgeMark from '../a2-transformations-lesson/BadgeMark'
import {ChoiceButtons,Information,backHref} from './ReviewParts'

/** 60-second Transformation Sprint. Read g(x), choose the description: 10 single moves, 6 two-move equations, then a mix of 1–3 moves.
 *  Ranked rounds wait for the teacher's go word (widget 5 on the Go Word page) and post an anonymous badge score to the
 *  Transformations leaderboard (section c). Names never leave the device. */
export const sprintSection='c',sprintGoWidget=5
const ROUND_MS=60_000
const pts=(n:number)=>`${n} ${n===1?'point':'points'}`
type Round={ranked:boolean;points:number;answered:number;streak:number;best:number}
type Phase='welcome'|'badge'|'lobby'|'gate'|'timed'|'done'|'report'

export default function Sprint(){
 const slug=a2ReviewSlugs.sprint,title=a2ReviewTitles.sprint
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[phase,setPhase]=useState<Phase>('welcome'),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false)
 const [badge,setBadge]=useState<Badge>(()=>randomBadge(()=>.5)),[badgeBusy,setBadgeBusy]=useState(false),[goOpen,setGoOpen]=useState(false),[word,setWord]=useState(''),[wrongWord,setWrongWord]=useState(false)
 const [round,setRound]=useState<Round>({ranked:false,points:0,answered:0,streak:0,best:0}),[q,setQ]=useState<ReviewQuestion|null>(null),[selected,setSelected]=useState(''),[qNumber,setQNumber]=useState(0),[endsAt,setEndsAt]=useState(0),[now,setNow]=useState(0)
 const [history,setHistory]=useState<Round[]>([]),[boardNote,setBoardNote]=useState(''),[finishedAt,setFinishedAt]=useState(0)
 const board=useRef<{backend:BoardBackend;id:string;startedAt:number}|null>(null),rng=useRef(seededRng(1)),index=useRef(0),roundRef=useRef(round),lock=useRef(false)
 const {first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`,left=phase==='timed'?Math.max(0,endsAt-now):ROUND_MS
 useEffect(()=>{roundRef.current=round})
 function post(status:'live'|'done',r:Round){const b=board.current;if(!b||!r.ranked)return;const t=b.backend.now(),entry:BoardEntry={uid:b.backend.uid,color:badge.color,icon:badge.icon,hour,section:sprintSection,points:r.points,best:r.best,status,startedAt:b.startedAt,updatedAt:t,...(status==='done'?{finishedAt:t}:{})};b.backend.save(b.id,entry).catch(()=>setBoardNote('The leaderboard is offline. Your score still counts here.'))}
 // The clock ticks from an interval; the round ends on time even mid-answer
 useEffect(()=>{if(phase!=='timed')return;const timer=setInterval(()=>{const t=Date.now();setNow(t);if(t>=endsAt){clearInterval(timer);const r=roundRef.current;setPhase('done');setHistory(h=>[...h,r]);post('done',r)}},200);return()=>clearInterval(timer)})
 function enter(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  setEntryError('');setPhase('badge');setBadge(randomBadge());setBadgeBusy(true)
  // One badge per student per class period (shared with the Transformations Lesson); fall back to a random badge after 8 s
  let settled=false;const settle=(b?:Badge)=>{if(settled)return;settled=true;if(b)setBadge(b);setBadgeBusy(false)}
  setTimeout(()=>settle(),8000)
  connectBoard().then(b=>b.reserveBadge?b.reserveBadge(localDateKey(new Date()),hour):Promise.reject()).then(b=>settle(b),()=>settle())
 }
 function nextQuestion(){const i=index.current++;setQ(sprintQuestion(i,rng.current));setQNumber(i+1);setSelected('');lock.current=false}
 function start(ranked:boolean){
  const t=Date.now(),r={ranked,points:0,answered:0,streak:0,best:0};setRound(r);roundRef.current=r;setEndsAt(t+ROUND_MS);setNow(t);setBoardNote('')
  rng.current=seededRng(Math.floor(Math.random()*2**31));index.current=0;nextQuestion();setPhase('timed')
  board.current=null
  if(ranked)connectBoard().then(backend=>{board.current={backend,id:`${backend.uid.slice(0,12)}-${t.toString(36)}`,startedAt:backend.now()};post('live',roundRef.current)}).catch(()=>setBoardNote('The leaderboard is offline. Your score still counts here.'))
 }
 function choose(id:string){
  if(!q||lock.current||phase!=='timed'||Date.now()>=endsAt)return
  lock.current=true;const correct=id===q.answer,r=roundRef.current,streak=correct?r.streak+1:0,next={...r,points:r.points+(correct?1:0),answered:r.answered+1,streak,best:Math.max(r.best,streak)}
  setSelected(id);setRound(next);roundRef.current=next;post('live',next)
  setTimeout(()=>{if(Date.now()<endsAt)nextQuestion()},correct?300:1100)
 }
 const bestRanked=history.filter(r=>r.ranked).reduce((n,r)=>Math.max(n,r.points),0),bestAny=history.reduce((n,r)=>Math.max(n,r.points),0)
 if(phase==='report'){const best=history.reduce((a,b)=>b.points>a.points?b:a,history[0]??round);return <div className="a2r-report"><CompletionFlow key={finishedAt} slug={slug} name={name} hour={hour} completedAt={finishedAt} score={pts(best.points)} stats={[{label:'Best round',value:`${pts(best.points)}${best.ranked?' (leaderboard)':' (practice)'}`},{label:'Rounds played',value:history.length},{label:'Best streak',value:history.reduce((n,r)=>Math.max(n,r.best),0)},{label:'Answers in best round',value:`${best.points}/${best.answered} correct`}]} details={['60-second rounds: 10 single moves, 6 two-move equations, then a mix of 1, 2 and 3 moves.',`Badge on the leaderboard: ${badge.color} ${badge.icon}`]} onReturn={()=>setPhase('done')}/></div>}
 const stage=sprintStage(Math.max(0,qNumber-1))
 return <main className={`ffg-app a2r-app a2v-app a2v-sprint ${phase==='welcome'?'':'a2r-practicing'}`}>
  <header className={`ffg-header ${phase!=='welcome'?'a2r-compact-header':''}`}><div><Link href={backHref}>← A2 Transformations</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{title}</h1><Information widget="sprint" open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{phase!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span>{!badgeBusy&&phase!=='badge'&&<BadgeMark badge={badge}/>}</div>}</header>
  {phase==='welcome'?<SkillWelcome catchphrase="Read it. Name the moves. Beat the clock." subtitle="60 seconds" skill="Describe the transformations in a function's equation"
   visual={<div className="a2v-sprint-visual"><p><Formula>{'g(x)=-(x-3)^2+1'}</Formula></p><p><span>Reflected over the x-axis; then translated right 3 units; then translated up 1 unit</span></p></div>}
   goal={<><p>1 point per correct answer</p><p>Time limit <strong>60 s</strong></p></>} scoreNote="10 single moves, then 6 two-move equations, then a mix of 1, 2 and 3 moves. Misses cost time, not points.">
   <form onSubmit={e=>{e.preventDefault();enter()}}><SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name stays on this device. The leaderboard shows only a random color and icon.</p></form>
  </SkillWelcome>
  :phase==='badge'?<section className="a2r-paper a2v-card"><SketchFrame/>{badgeBusy?<><h2>Choosing a badge nobody in your class has…</h2><p className="a2v-big">One moment.</p></>:<><h2>{`Welcome, ${first.trim()}!`}</h2><p className="a2v-big">Your leaderboard badge is <BadgeMark badge={badge}/></p><p>The leaderboard shows only your badge, never your name.</p><button className="ffg-primary" type="button" onClick={()=>setPhase('lobby')}>Next</button></>}</section>
  :phase==='lobby'||phase==='gate'?<section className="a2r-paper a2v-card"><SketchFrame/>
   <h2>How the sprint works</h2>
   <ul className="a2v-rules"><li>Read each equation and tap the description of its transformations.</li><li>Questions 1–10: one move. Questions 11–16: two moves. Then a mix of 1, 2 and 3 moves.</li><li>Each correct answer is 1 point. A miss shows the right answer for a moment, then the next question.</li></ul>
   {phase==='gate'||!goOpen?<form className="a2l-gate-form" onSubmit={e=>{e.preventDefault();if(checkGoWord(word,hour,sprintGoWidget)){setGoOpen(true);start(true)}else setWrongWord(true)}}>
    <label>Go word<input autoComplete="off" autoCapitalize="characters" spellCheck={false} value={word} onChange={e=>{setWord(e.target.value);setWrongWord(false)}}/></label>
    <button className="ffg-primary" type="submit" disabled={!word.trim()}>Go!</button></form>:<button className="ffg-primary" type="button" onClick={()=>start(true)}>Start a leaderboard round</button>}
   {wrongWord&&<p className="a2l-feedback" role="alert">That is not the go word for your class hour yet. Check the spelling and your class hour.</p>}
   <p className="a2r-tip">{goOpen?'Your teacher has started the competition. Play as many leaderboard rounds as time allows.':'Wait for your teacher’s go word to start a leaderboard round with your class.'}</p>
   <p><button type="button" onClick={()=>start(false)}>Practice round (not on the leaderboard)</button> <a href={lessonBoardPath} target="_blank" rel="noreferrer">Leaderboard ↗</a></p>
  </section>
  :phase==='done'?<section className="a2r-paper a2v-card"><SketchFrame/>
   <h2>{round.ranked?'Time! Your score is on the leaderboard.':'Time! Practice round complete.'}</h2>
   <p className="a2v-score" data-no-translate>{round.points}</p><p className="a2v-big">{`${round.points===1?'point':'points'} · ${round.answered} answered · best streak ${round.best}`}</p>
   {boardNote&&<p className="a2r-tip">{boardNote}</p>}
   <p>{`Best leaderboard round: ${bestRanked} · best of all rounds: ${bestAny}`}</p>
   <div className="a2v-actions"><button className="ffg-primary" type="button" onClick={()=>goOpen?start(true):setPhase('gate')}>{goOpen?'Play another leaderboard round':'Leaderboard round (go word)'}</button><button type="button" onClick={()=>start(false)}>Practice round</button><button type="button" onClick={()=>{setFinishedAt(Date.now());setPhase('report')}}>Get completion record</button></div>
  </section>
  :q&&<section className="a2v-timed">
   <div className="a2l-speed-bar"><BadgeMark badge={badge}/><span className={`a2l-clock ${left<=10000?'a2l-clock-low':''}`} data-no-translate>{Math.ceil(left/1000)}s</span><span>Points <b data-no-translate>{round.points}</b></span><span>Streak <b data-no-translate>{round.streak}</b> · best <b data-no-translate>{round.best}</b></span><span className="ffg-chip">{round.ranked?stage:`PRACTICE · ${stage}`}</span></div>
   <div className="a2r-workspace"><section className="a2r-paper a2r-problem"><SketchFrame/><h2>{`Question ${qNumber}`}</h2><div className="a2r-formula a2v-formula"><Formula display>{q.display.kind==='tex'?q.display.lines[0]:''}</Formula></div><p className="a2r-tip">Reflections and stretches first, then translations.</p></section>
    <section className="a2r-paper a2r-answers"><SketchFrame/><h2>Which description matches g(x)?</h2><ChoiceButtons q={q} selected={selected} answered={!!selected} onChoose={choose}/></section></div>
  </section>}
 </main>
}
