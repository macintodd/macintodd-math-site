'use client'
import {useEffect,useRef,useState} from 'react'
import {Math as Formula} from '@/components/Math'
import {type ExplorerFamily} from '@/lib/a2-explorer'
import {familyNames,lessonBoardPath,otherParent,sections,speedGraph,warmUp,warmUpRetry,type SectionId,type SpeedGraph} from '@/lib/a2-lesson'
import {badgeGlyph,badgeHex,connectBoard,legacySection,type Badge,type BoardBackend,type BoardEntry} from '@/lib/a2-lesson-board'
import {checkGoWord} from '@/lib/a2-go-word'
import ExplorerGraph from '../a2-transformation-explorer/ExplorerGraph'

export type SpeedResult={points:number;best:number;graphs:number}
const ROUND_MS=60_000
type Phase={mode:'warmup';which:1|2;step:'family'|'equation'|'feedback';graph:SpeedGraph;message:string;ok:boolean;tex?:string}|{mode:'ready'}|{mode:'timed';graph:SpeedGraph;step:'family'|'equation';flash:string|null}|{mode:'done'}

export function BadgeChip({badge}:{badge:Badge}){return <span className="a2l-badge" style={{background:badgeHex(badge.color)}} data-no-translate><span aria-hidden="true">{badgeGlyph(badge.icon)}</span> {badge.color} {badge.icon}</span>}

/** Wait for the teacher's go word, then the 60-second round starts at once (the whole class starts together). */
function GoGate({sec,hour,onOpen}:{sec:SectionId;hour:string;onOpen:()=>void}){
 const [word,setWord]=useState(''),[wrong,setWrong]=useState(false)
 return <div className="a2l-card a2l-gate"><h2>Warm-ups done! Wait for your teacher’s go word.</h2>
  <p className="a2l-direction">When your teacher shows the go word, type it here. The 60-second round starts right away.</p>
  <form className="a2l-gate-form" onSubmit={e=>{e.preventDefault();if(checkGoWord(word,hour,sections[sec].number))onOpen();else setWrong(true)}}>
   <label>Go word<input autoComplete="off" autoCapitalize="characters" spellCheck={false} value={word} onChange={e=>{setWord(e.target.value);setWrong(false)}}/></label>
   <button className="ffg-primary" type="submit" disabled={!word.trim()}>Go!</button>
  </form>
  {wrong?<p className="a2l-feedback" role="alert">That is not the go word for your class hour yet. Check the spelling and your class hour.</p>:null}
  <p className="a2l-note">The 60-second round: name each graph&apos;s parent function, then pick its equation. Each correct answer is 1 point.</p>
 </div>
}

/** Two warm-ups (not timed), the go word, then 60 seconds of graphs: name the family, then pick g(x). 1 point per correct answer. */
export default function SpeedRound({sec,family,badge,hour,goOpen,again=false,onGo,onDone}:{sec:SectionId;family:ExplorerFamily;badge:Badge;hour:string;goOpen:boolean;again?:boolean;onGo:()=>void;onDone:(result:SpeedResult)=>void}){
 // Play again skips the warm-ups
 const [phase,setPhase]=useState<Phase>(()=>again?{mode:'ready'}:{mode:'warmup',which:1,step:'family',graph:warmUp(sec,1,family,Math.random),message:'',ok:false})
 const [points,setPoints]=useState(0),[streak,setStreak]=useState(0),[best,setBest]=useState(0),[graphs,setGraphs]=useState(0),[endsAt,setEndsAt]=useState(0),[now,setNow]=useState(0),[boardNote,setBoardNote]=useState('')
 const board=useRef<{backend:BoardBackend;id:string;startedAt:number}|null>(null),counter=useRef(0)
 const left=phase.mode==='timed'?Math.max(0,endsAt-now):ROUND_MS
 function post(status:'live'|'done',p=points,b=best){const b0=board.current;if(!b0)return;const t=b0.backend.now(),entry:BoardEntry={uid:b0.backend.uid,color:badge.color,icon:badge.icon,hour,section:sec,points:p,best:b,status,startedAt:b0.startedAt,updatedAt:t,...(status==='done'?{finishedAt:t}:{})}
 // Older database rules accept only k, h and a: retry once with the combined a label
 b0.backend.save(b0.id,entry).catch(()=>entry.section!==legacySection(sec)?b0.backend.save(b0.id,{...entry,section:legacySection(sec)}):Promise.reject()).catch(()=>setBoardNote('The leaderboard is offline. Your score still counts here.'))}
 // The clock ticks from an interval; when it runs out, finish() reads the latest totals through a ref
 const finish=useRef(()=>{}),ending=useRef(0)
 useEffect(()=>{finish.current=()=>{setPhase({mode:'done'});post('done');onDone({points,best,graphs})};ending.current=endsAt})
 useEffect(()=>{if(phase.mode!=='timed')return;const timer=setInterval(()=>{const t=Date.now();setNow(t);if(ending.current>0&&t>=ending.current){clearInterval(timer);finish.current()}},200);return()=>clearInterval(timer)},[phase.mode])
 function start(){
  setPoints(0);setStreak(0);setBest(0);setGraphs(0);counter.current=0
  const t=Date.now();setEndsAt(t+ROUND_MS);setNow(t)
  setPhase({mode:'timed',graph:speedGraph(sec,'t0',0,Math.random),step:'family',flash:null})
  connectBoard().then(backend=>{board.current={backend,id:`${backend.uid.slice(0,12)}-${t.toString(36)}`,startedAt:backend.now()};post('live',0,0)}).catch(()=>setBoardNote('The leaderboard is offline. Your score still counts here.'))
 }
 function score(correct:boolean){const p=points+(correct?1:0),s=correct?streak+1:0,b=Math.max(best,s);setPoints(p);setStreak(s);setBest(b);post('live',p,b);return {p,b}}
 function answerTimed(choice:string){
  if(phase.mode!=='timed'||phase.flash||left<=0)return
  if(phase.step==='family'){const correct=choice===phase.graph.family;score(correct);setPhase({...phase,flash:correct?`right:${choice}`:`wrong:${choice}`});setTimeout(()=>setPhase(p=>p.mode==='timed'?{...p,step:'equation',flash:null}:p),correct?250:900);return}
  const correct=choice===phase.graph.answer;score(correct);setGraphs(g=>g+1);setPhase({...phase,flash:correct?`right:${choice}`:`wrong:${choice}`})
  setTimeout(()=>{counter.current++;setPhase(p=>p.mode==='timed'?{mode:'timed',graph:speedGraph(sec,`t${counter.current}`,counter.current,Math.random),step:'family',flash:null}:p)},correct?250:900)
 }
 // Warm-ups: family must be right (a miss shows the other parent); an equation miss starts the warm-ups over
 function answerWarm(choice:string){
  if(phase.mode!=='warmup'||phase.step==='feedback')return
  const g=phase.graph
  if(phase.step==='family'){
   if(choice===g.family){setPhase({...phase,step:'equation',message:'',ok:true});return}
   const other:ExplorerFamily=g.family==='quadratic'||g.family==='absolute'?otherParent(g.family):family
   setPhase({...phase,graph:phase.which===1?warmUpRetry(sec,other,`w1-${++counter.current}`,Math.random):warmUp(sec,2,family,Math.random),message:`Not quite: that graph was ${familyNames[g.family].toLowerCase()}. Here is a new graph. Name its parent function.`,ok:false});return
  }
  if(choice===g.answer){setPhase({...phase,step:'feedback',message:phase.which===1?'Correct! One more warm-up.':'Correct! You are ready for the timed round.',ok:true});return}
  setPhase({mode:'warmup',which:1,step:'family',graph:warmUp(sec,1,family,Math.random),message:'Not quite. The warm-ups start over with a new graph. The equation was:',ok:false,tex:g.answer})
 }
 const graph=phase.mode==='warmup'||phase.mode==='timed'?phase.graph:null,step=phase.mode==='warmup'||phase.mode==='timed'?phase.step:null
 const flash=phase.mode==='timed'?phase.flash:null
 const mark=(choice:string)=>flash?.endsWith(`:${choice}`)?(flash.startsWith('right')?'a2r-correct':'a2r-wrong'):phase.mode==='timed'&&flash?.startsWith('wrong')&&(step==='family'?choice===phase.graph.family:choice===phase.graph.answer)?'a2r-correct':''
 return <section className="a2l-speed">
  <div className="a2l-speed-bar"><BadgeChip badge={badge}/><span className={`a2l-clock ${left<=10000&&phase.mode==='timed'?'a2l-clock-low':''}`} data-no-translate>{Math.ceil(left/1000)}s</span><span>Points <b data-no-translate>{points}</b></span><span>Streak <b data-no-translate>{streak}</b> · best <b data-no-translate>{best}</b></span><a href={lessonBoardPath} target="_blank" rel="noreferrer">Leaderboard ↗</a></div>
  {boardNote&&<p className="a2l-note">{boardNote}</p>}
  {phase.mode==='ready'?(goOpen?<div className="a2l-card"><h2>Ready for the 60-second round</h2><p className="a2l-direction">Name each graph&apos;s parent function, then pick its equation. Each correct answer is 1 point, so a graph is worth 2.</p><button className="ffg-primary" type="button" onClick={start}>Start the 60-second round</button></div>
   :<GoGate sec={sec} hour={hour} onOpen={()=>{onGo();start()}}/>)
  :phase.mode==='done'?null
  :graph&&<div className="a2l-speed-work">
   <div className="a2l-speed-graph">{phase.mode==='warmup'&&<p className="ffg-chip">{`WARM-UP ${phase.which} OF 2 · NOT TIMED`}</p>}<div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ g</span></div><ExplorerGraph family={graph.family} values={graph.vars} pinned={[]} onToggle={()=>{}}/></div>
   <div className="a2l-card">
    {step==='family'?<><h2>Name the parent function.</h2><div className="a2l-choices">{graph.familyChoices.map(f=><button key={f} type="button" className={mark(f)} onClick={()=>phase.mode==='timed'?answerTimed(f):answerWarm(f)}>{familyNames[f]}</button>)}</div></>
    :step==='equation'?<><h2>What is the equation of the transformed function g(x)?</h2><div className="a2l-choices">{graph.equationChoices.map(c=><button key={c.id} type="button" className={mark(c.id)} onClick={()=>phase.mode==='timed'?answerTimed(c.id):answerWarm(c.id)}><Formula>{c.tex!}</Formula></button>)}</div></>
    :null}
    {phase.mode==='warmup'&&phase.message?<p className={`a2l-feedback ${phase.ok?'a2l-right':''}`} role="status">{phase.message}{phase.tex?<> <Formula>{phase.tex}</Formula></>:null}</p>:null}
    {phase.mode==='warmup'&&phase.step==='feedback'&&<button className="ffg-primary" type="button" onClick={()=>setPhase(phase.which===1?{mode:'warmup',which:2,step:'family',graph:warmUp(sec,2,family,Math.random),message:'',ok:false}:{mode:'ready'})}>{phase.which===1?'Warm-up 2 →':'Continue →'}</button>}
   </div>
  </div>}
 </section>
}
