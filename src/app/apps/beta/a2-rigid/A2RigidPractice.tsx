'use client'
import Link from 'next/link'
import {useEffect,useId,useRef,useState,type ReactNode} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import ResumeDialog from '@/components/practice/ResumeDialog'
import SkillGoal from '@/components/practice/SkillGoal'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {freshGraphFamilyState} from '@/lib/function-family-graphs'
import type {FamilyStarState} from '@/lib/function-family-stars'
import {a2RigidInfo,a2RigidSlugs,a2RigidTitles,type A2RigidVariant} from '@/lib/a2-rigid-info'
import {a2DoubleQuestion,a2SingleQuestion,rigidQuestion,rigidDone,rigidScore,recordRigid,freshRigidStats,skillGoals,kinds,saveRigid,loadRigid,type A2RigidQuestion,type RigidSkill} from '@/lib/rigid-skills'
import {transformationNames} from '@/lib/transformations'
import {parentTexOf} from '@/lib/a2-explorer'
import StreakStars from '../function-family-graphs/StreakStars'
import StarRewards from '../function-family-graphs/StarRewards'
import A2RigidGraph from './A2RigidGraph'
import TransformationRules from './TransformationRules'

/** Algebra 2 copies of the Rigid Transformations skills in the notebook style of the A2 Transformation Sequence. Names and work stay on this device. */
type Config={skill:RigidSkill;catchphrase:string;subtitle:string;skillText:string;visual:ReactNode;goal:ReactNode;scoreNote:string}
const parentPath=(shift:number,up=0)=>Array.from({length:41},(_,i)=>{const x=-5+i/4,y=x*x+up;return `${i?'L':'M'}${(120+(x+shift)*16).toFixed(1)} ${(150-y*16).toFixed(1)}`}).join(' ')
const configs:Record<A2RigidVariant,Config>={
 notation:{skill:1,catchphrase:'Read the notation. Picture the move.',subtitle:'Inside or outside?',skillText:'Identify rigid transformations from f(x) notation',
  visual:<div className="a2r-welcome-notation"><p><Formula>{'g(x)=f(x)+3'}</Formula><span>up 3</span></p><p><Formula>{'g(x)=f(x-2)'}</Formula><span>right 2</span></p><p><Formula>{'g(x)=-f(x)'}</Formula><span>reflect over the x-axis</span></p></div>,
  goal:<><p>All transformations <strong>6/6</strong></p><p>in one perfect run</p></>,scoreNote:'Score = share of the six transformations found in your current perfect run, out of 10.'},
 single:{skill:4,catchphrase:'Compare the curves. Name the move.',subtitle:'Look at the shape',skillText:'Identify a single rigid transformation from graphs',
  visual:<svg viewBox="0 0 240 170" role="img" aria-label="The parent y equals x squared, dashed blue, and the same parabola shifted right 3, solid red."><path d="M10 150H230M120 165V5" stroke="#abbcc9"/><path d={parentPath(0)} fill="none" stroke="#245ecb" strokeWidth="3" strokeDasharray="7 5"/><path d={parentPath(3)} fill="none" stroke="#b84d13" strokeWidth="3"/><text x="72" y="40" fill="#245ecb" fontSize="17">f</text><text x="196" y="40" fill="#b84d13" fontSize="17">g</text></svg>,
  goal:<><p>Correct answers <strong>10</strong></p><p>Best streak <strong>5</strong></p></>,scoreNote:'Score = correct answers up to 10, minus one point for each streak step below 5.'},
 double:{skill:5,catchphrase:'Two moves. Read them in order.',subtitle:'Reflect first, then slide',skillText:'Identify two rigid transformations from graphs',
  visual:<svg viewBox="0 0 240 170" role="img" aria-label="The parent y equals x squared, dashed blue, and the same parabola shifted left 2 and up 1, solid red."><path d="M10 150H230M120 165V5" stroke="#abbcc9"/><path d={parentPath(0)} fill="none" stroke="#245ecb" strokeWidth="3" strokeDasharray="7 5"/><path d={parentPath(-2,1)} fill="none" stroke="#b84d13" strokeWidth="3"/><text x="152" y="40" fill="#245ecb" fontSize="17">f</text><text x="40" y="40" fill="#b84d13" fontSize="17">g</text></svg>,
  goal:<><p>Correct answers <strong>10</strong></p><p>Best streak <strong>5</strong></p></>,scoreNote:'Score = correct answers up to 10, minus one point for each streak step below 5.'},
}

function Information({variant,open,onOpenChange}:{variant:A2RigidVariant;open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 useEffect(()=>{const element=dialog.current;return()=>element?.close()},[])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{a2RigidInfo[variant].map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

export default function A2RigidPractice({variant}:{variant:A2RigidVariant}){
 const config=configs[variant],skill=config.skill,slug=a2RigidSlugs[variant],title=a2RigidTitles[variant]
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'practice'|'report'>('welcome'),[demo,setDemo]=useState(true)
 const [q,setQ]=useState<A2RigidQuestion|null>(null),[stats,setStats]=useState(freshRigidStats),[mask,setMask]=useState(0),[runs,setRuns]=useState<number[]>([]),[seed,setSeed]=useState(0)
 const [phase,setPhase]=useState<'question'|'feedback'>('question'),[selected,setSelected]=useState(''),[right,setRight]=useState<boolean|null>(null),[message,setMessage]=useState(''),[flip,setFlip]=useState(false)
 const [goal,setGoal]=useState(false),[popup,setPopup]=useState(''),[finishedAt,setFinishedAt]=useState(0),[resume,setResume]=useState(''),[entryError,setEntryError]=useState(''),[saving,setSaving]=useState(false),[infoOpen,setInfoOpen]=useState(false)
 const serial=useRef(0),{first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`,score=rigidScore(skill,stats,mask),inRun=kinds.filter((_,i)=>mask&(1<<i)).length
 // Streak stars reuse the series' Star Launch components through their practice-state shape
 const stars:FamilyStarState={...freshGraphFamilyState(),seed,scene:scene==='practice'&&!demo?'practice':'ready',practice:{index:q?.id??0,selected:null,attempts:stats.attempts,correct:stats.correct,streak:stats.streak,best:stats.best},starTrail:{completed:runs,earlierCorrect:Math.max(0,stats.correct-stats.streak-runs.reduce((a,b)=>a+b,0))}}
 function makeQuestion(isDemo:boolean,bits:number):A2RigidQuestion{serial.current++;return skill===4?a2SingleQuestion(serial.current,isDemo):skill===5?a2DoubleQuestion(serial.current,isDemo):rigidQuestion(skill,serial.current,isDemo,bits)}
 function nextQuestion(isDemo:boolean,bits=mask){let question=makeQuestion(isDemo,bits);for(let i=0;i<12&&q&&!isDemo&&question.tex===q.tex&&question.family===q.family;i++)question=makeQuestion(false,bits);setQ(question);setPhase('question');setSelected('');setRight(null);setMessage('');setFlip(false)}
 function start(restoring=false){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  try{const checkpoint=restoring?loadRigid(skill,identity,resume):null,stat=checkpoint?.stats??freshRigidStats(),bits=checkpoint?.mask??0
   setStats(stat);setMask(bits);setRuns([]);setSeed(Math.floor(Math.random()*2**32));setDemo(!restoring);setEntryError('');setScene('practice');nextQuestion(!restoring,bits)
   if(restoring&&rigidDone(skill,stat,bits))setPopup('This saved practice already reached the goal. Get your grade report when you are ready.')
  }catch(e){setEntryError(e instanceof Error?e.message:'Check your resume code.')}
 }
 function choose(choice:string){
  if(!q||phase!=='question'||selected)return
  const correct=choice===q.answer
  setSelected(choice);setRight(correct);setPhase('feedback')
  if(demo){setMessage(correct?'Example complete. Next, review your target skill and begin scored practice.':`Correct answer: ${q.answer}. ${q.hint}`);return}
  const next=recordRigid(stats,correct,true),bits=skill===1?(correct?mask|(1<<kinds.indexOf(q.kind!)):0):mask
  if(!correct&&stats.streak>0)setRuns(r=>[...r,stats.streak])
  setStats(next);setMask(bits)
  if(correct){setMessage('Correct! You identified the transformation.');if(rigidDone(skill,next,bits))setPopup(`Fantastic work, ${first.trim()}! You reached the goal. Get your grade report, answer both reflection questions, then save your completion record.`)}
  else setMessage(`Correct answer: ${q.answer}. ${q.hint}${skill===1?' Your six-transformation run restarts at zero.':''}`)
 }
 function next(){if(demo){if(!right){setSelected('');setRight(null);setMessage('');setPhase('question');return}setDemo(false);nextQuestion(false,0);setGoal(true);return}nextQuestion(false)}
 function report(){if(demo)return;setPopup('');setFinishedAt(Date.now());setScene('report')}
 const completionStats=[{label:'Correct answers',value:stats.correct},{label:'Scored checks',value:stats.attempts},{label:'Best streak',value:stats.best},...(skill===1?[{label:'Transformations in current perfect run',value:`${inRun}/6`}]:[])]
 if(scene==='report')return <div className="a2r-report"><CompletionFlow key={finishedAt} slug={slug} name={name} hour={hour} completedAt={finishedAt} score={`${score}/10`} stats={completionStats} details={[skill===1?'Goal: identify all six transformations in one perfect run.':'Goal: 10 correct answers and a best streak of 5.']} onReturn={()=>setScene('practice')}/></div>
 return <main className={`ffg-app a2r-app ${scene==='welcome'?'':'a2r-practicing'}`}>
  <StarRewards state={stars} restoreRevision={0}/>
  <header className={`ffg-header ${scene!=='welcome'?'a2r-compact-header':''}`}><div><Link href="/apps/beta">← Beta apps</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{title}</h1><Information variant={variant} open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span></div>}</header>
  {scene==='welcome'||!q?<SkillWelcome catchphrase={config.catchphrase} subtitle={config.subtitle} skill={config.skillText} visual={config.visual} goal={config.goal} scoreNote={config.scoreNote}>
   <form onSubmit={e=>{e.preventDefault();start()}}><SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start Skill Practice<span aria-hidden="true">→</span></button>
    <details className="a2r-resume"><summary>Returning? Enter your resume code</summary><input aria-label="Resume code" autoComplete="off" value={resume} onChange={e=>setResume(e.target.value)}/><button type="button" onClick={()=>start(true)}>Continue saved progress</button></details>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name and work stay on this device. Nothing is uploaded.</p></form>
  </SkillWelcome>:<>
   <div className="ffg-progress"><SketchFrame/><StreakStars state={stars}/><div className="ffg-total-correct"><span>Number correct</span><strong data-no-translate>{stats.correct}</strong></div><div className="ffg-practice-score"><span>Practice score</span><strong data-no-translate>{score}<small>/10</small></strong></div><button type="button" disabled={demo} onClick={report}>Get grade report</button></div>
   <div className="a2r-status">{demo?<span className="ffg-chip">CLASSROOM EXAMPLE · UNSCORED</span>:<span className="ffg-chip">{skill===1?`${inRun}/6 IN THIS PERFECT RUN`:`GOAL: 10 CORRECT · BEST STREAK 5`}</span>}{!demo&&<button type="button" disabled={phase==='question'} onClick={()=>setSaving(true)}>Stop &amp; save progress</button>}</div>
   <section className="a2r-workspace">
    <section className="a2r-paper a2r-problem"><SketchFrame/>{skill===1?<><h2>Identify the transformation.</h2><p>h and k are positive distances.</p><div className="a2r-formula"><Formula display>{q.tex}</Formula></div><p className="a2r-tip">Read what changes inside and outside the function.</p></>:<><h2>Compare the parent f and transformed g.</h2><p className="a2r-parent-label"><span>{`${q.family==='constant'?'Constant':transformationNames[q.family]} parent:`}</span> <Formula>{`f(x)=${parentTexOf(q.family,'x')}`}</Formula></p>{skill===5&&<p className="a2r-tip">Two moves: describe reflections first, then translations.</p>}<A2RigidGraph key={q.id} question={q}/></>}</section>
    <section className="a2r-paper a2r-answers"><SketchFrame/>
     <div className="a2r-tabs" role="tablist" aria-label="Answer side or rules side"><button type="button" role="tab" aria-selected={!flip} onClick={()=>setFlip(false)}>Answer choices</button><button type="button" role="tab" aria-selected={flip} onClick={()=>setFlip(true)}>Transformation rules</button></div>
     <div className="a2r-face" key={String(flip)}>{flip?<TransformationRules/>:<><h2>{skill===1?'Choose the description.':'How did the graph move?'}</h2><div className="a2r-choices">{q.choices.map((choice,i)=><button key={choice} type="button" disabled={phase!=='question'} className={phase==='feedback'?(choice===q.answer?'a2r-correct':choice===selected?'a2r-wrong':''):''} onClick={()=>choose(choice)}><span>{String.fromCharCode(65+i)}</span>{choice}</button>)}</div></>}</div>
     {message&&<div className={`a2r-feedback ${right?'a2r-right':'a2r-miss'}`} role="status"><strong>{right?'Well done!':'Look closely'}</strong><p>{message}</p>{phase==='feedback'&&skill!==1&&<Formula display>{q.tex}</Formula>}</div>}
     {phase==='feedback'&&<button className="ffg-primary a2r-next" type="button" onClick={next}>{demo?(right?'Review the skill & start scored practice →':'Try the example again'):'Next problem →'}</button>}
    </section>
   </section>
  </>}
  {goal&&<SkillGoal onContinue={()=>setGoal(false)}><p><strong>Skill:</strong> {skillGoals[skill]}</p><p className="skill-goal-method">{skill===1?'Identify all six transformations in one perfect run. A miss restarts the run.':'Your goal is 10 correct answers and a best streak of 5.'}{skill===5?' Reflections come before translations.':''} The Transformation rules tab is there whenever you need it.</p></SkillGoal>}
  {popup&&<SkillGoal eyebrow="SKILL GOAL REACHED" headingText="You did it!" buttonLabel="Get my grade report →" onContinue={report}><p className="a2r-praise-name" data-no-translate>{name}</p><p>{popup}</p></SkillGoal>}
  {saving&&<ResumeDialog translate={text=>text} name={name} hour={hour} title={title} code={saveRigid(skill,identity,stats,mask)} summary={[`${stats.correct} correct · ${stats.attempts} scored checks`,`Current streak ${stats.streak} · Best ${stats.best}`,`Score ${score}/10`,'The next question starts fresh; completed totals and the current run are kept.']} onClose={()=>setSaving(false)} onExit={()=>{setSaving(false);setScene('welcome');setQ(null);setResume('')}}/>}
 </main>
}
