'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillGoal from '@/components/practice/SkillGoal'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {freshGraphFamilyState} from '@/lib/function-family-graphs'
import type {FamilyStarState} from '@/lib/function-family-stars'
import {mixedSkill,reviewQuestion,reviewSkillInfo,reviewSkills,seededRng,stretchQuestion,type ReviewQuestion,type ReviewSkill} from '@/lib/a2-review'
import {a2ReviewSlugs,a2ReviewTitles} from '@/lib/a2-review-info'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import StreakStars from '../function-family-graphs/StreakStars'
import StarRewards from '../function-family-graphs/StarRewards'
import TransformationRules from '../a2-rigid/TransformationRules'
import {ChoiceButtons,Information,QuestionStage,backHref} from './ReviewParts'

/** Two widgets share this engine:
 *  stretch — Practice: Stretches, Shrinks and Reflections (fixed skill, unscored example, goal 10 correct + best streak 5);
 *  review  — A2 Transformations Review (choose a skill or Mixed review; score = best streak in any section, out of 10).
 *  Names and work stay on this device (local-progress, 7 days). */
type Mode='stretch'|'review'
type Section=ReviewSkill|'mixed'
type Stat={correct:number;attempts:number;streak:number;best:number;runs:number[]}
const fresh=():Stat=>({correct:0,attempts:0,streak:0,best:0,runs:[]})
type Saved={identity:{first:string;last:string;hour:string};seed:number;stats:Partial<Record<Section,Stat>>;counters:Partial<Record<Section,number>>;section:Section;demoDone:boolean}
const sectionTitle=(s:Section)=>s==='mixed'?'Mixed review: every skill':reviewSkillInfo[s].title
const transformationSkill=(s:ReviewSkill)=>s==='graphMoves'||s==='notation'||s==='stretch'||s==='equationMoves'
export function stretchScore(s:Stat){return Math.max(0,Math.min(10,s.correct)-Math.max(0,5-s.best))}
export const stretchDone=(s:Stat)=>s.correct>=10&&s.best>=5

export default function ReviewPractice({mode}:{mode:Mode}){
 const widget=mode,slug=a2ReviewSlugs[widget],title=a2ReviewTitles[widget]
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'menu'|'practice'|'report'>('welcome')
 const [seed,setSeed]=useState(0),[section,setSection]=useState<Section>(mode==='stretch'?'stretch':'mixed'),[stats,setStats]=useState<Partial<Record<Section,Stat>>>({}),[counters,setCounters]=useState<Partial<Record<Section,number>>>({})
 const [demo,setDemo]=useState(mode==='stretch'),[q,setQ]=useState<ReviewQuestion|null>(null),[selected,setSelected]=useState(''),[right,setRight]=useState<boolean|null>(null),[flip,setFlip]=useState(false)
 const [goal,setGoal]=useState(false),[popup,setPopup]=useState(''),[finishedAt,setFinishedAt]=useState(0),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false),[saved,setSaved]=useState<{data:Saved;savedAt:number}|null>(null),[storageOff,setStorageOff]=useState(false)
 const reached=useRef(false),{first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 useEffect(()=>{const s=loadProgress<Saved>(slug);if(s)queueMicrotask(()=>setSaved(s))},[slug])
 const stat=stats[section]??fresh(),all=Object.values(stats) as Stat[]
 const totalCorrect=all.reduce((n,s)=>n+s.correct,0),bestAny=all.reduce((n,s)=>Math.max(n,s.best),0)
 const score=mode==='stretch'?stretchScore(stats.stretch??fresh()):Math.min(10,bestAny)
 const stars:FamilyStarState={...freshGraphFamilyState(),seed,scene:scene==='practice'&&!demo?'practice':'ready',practice:{index:counters[section]??0,selected:null,attempts:stat.attempts,correct:stat.correct,streak:stat.streak,best:stat.best},starTrail:{completed:stat.runs,earlierCorrect:Math.max(0,stat.correct-stat.streak-stat.runs.reduce((a,b)=>a+b,0))}}
 function persist(next:{stats:Partial<Record<Section,Stat>>;counters:Partial<Record<Section,number>>;section:Section;demoDone:boolean;seed?:number}){if(!saveProgress<Saved>(slug,{identity,seed:next.seed??seed,...next}))setStorageOff(true)}
 function question(sec:Section,index:number,s=seed):ReviewQuestion{return reviewQuestion(sec==='mixed'?mixedSkill(s,index):sec,s+(sec==='mixed'?0:reviewSkills.indexOf(sec as ReviewSkill)*7919),index)}
 function show(next:ReviewQuestion){setQ(next);setSelected('');setRight(null);setFlip(false)}
 function begin(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  const s=Math.floor(Math.random()*2**31);setSeed(s);setStats({});setCounters({});setEntryError('');reached.current=false;clearProgress(slug);setSaved(null)
  if(mode==='stretch'){setDemo(true);setSection('stretch');show(stretchQuestion('demo',seededRng(1),true));setScene('practice')}else{setDemo(false);setScene('menu')}
 }
 function resume(){
  if(!saved)return;const d=saved.data
  setIdentity(d.identity);setSeed(d.seed);setStats(d.stats);setCounters(d.counters);setSection(d.section);setDemo(false);reached.current=mode==='stretch'&&stretchDone(d.stats.stretch??fresh())
  if(mode==='stretch'){setScene('practice');show(question('stretch',d.counters.stretch??0,d.seed))}else setScene('menu')
 }
 function open(sec:Section){setSection(sec);show(question(sec,counters[sec]??0));setScene('practice')}
 function choose(id:string){
  if(!q||selected)return
  const correct=id===q.answer;setSelected(id);setRight(correct)
  if(demo)return
  const old=stats[section]??fresh(),streak=correct?old.streak+1:0,next:Stat={correct:old.correct+(correct?1:0),attempts:old.attempts+1,streak,best:Math.max(old.best,streak),runs:!correct&&old.streak>0?[...old.runs,old.streak]:old.runs}
  const nextStats={...stats,[section]:next},nextCounters={...counters,[section]:(counters[section]??0)+1}
  setStats(nextStats);setCounters(nextCounters);persist({stats:nextStats,counters:nextCounters,section,demoDone:true})
  if(mode==='stretch'&&!reached.current&&stretchDone(next)){reached.current=true;setPopup(`Fantastic work, ${first.trim()}! You reached the goal. Get your grade report, answer both reflection questions, then save your completion record.`)}
  if(mode==='review'&&!reached.current&&streak>=10){reached.current=true;setPopup(`Ten in a row, ${first.trim()}! That is a 10/10 review score. Keep practicing any section, or get your grade report.`)}
 }
 function next(){
  if(demo){if(!right){setSelected('');setRight(null);return}setDemo(false);setGoal(true);persist({stats,counters,section,demoDone:true});show(question(section,counters[section]??0));return}
  show(question(section,counters[section]??0))
 }
 function report(){setPopup('');setFinishedAt(Date.now());setScene('report')}
 const answered=!!selected
 const reportStats=mode==='stretch'?[{label:'Correct answers',value:stat.correct},{label:'Scored checks',value:stat.attempts},{label:'Best streak',value:stat.best}]
  :[{label:'Number correct (all sections)',value:totalCorrect},...(['mixed',...reviewSkills] as Section[]).filter(s=>stats[s]).map(s=>({label:sectionTitle(s),value:`${stats[s]!.correct}/${stats[s]!.attempts} correct · best streak ${stats[s]!.best}`}))]
 if(scene==='report')return <div className="a2r-report"><CompletionFlow key={finishedAt} slug={slug} name={name} hour={hour} completedAt={finishedAt} score={`${score}/10`} stats={reportStats} details={[mode==='stretch'?'Goal: 10 correct answers and a best streak of 5.':'Review score: best streak in any section, out of 10.']} onReturn={()=>setScene(mode==='review'?'menu':'practice')} onImageSaved={()=>clearProgress(slug)}/></div>
 return <main className={`ffg-app a2r-app a2v-app ${scene==='welcome'?'':'a2r-practicing'}`}>
  <StarRewards state={stars} restoreRevision={0}/>
  <header className={`ffg-header ${scene!=='welcome'?'a2r-compact-header':''}`}><div><Link href={backHref}>← A2 Transformations</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{title}</h1><Information widget={widget} open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase={mode==='stretch'?'Stretch it. Shrink it. Flip it.':'Review it all. Pick a skill.'} subtitle={mode==='stretch'?'Watch the y-values':'Seven skills or a mixed review'} skill={mode==='stretch'?'Identify vertical stretches, shrinks and reflections over the x-axis':'Review every skill in the A2 Transformation Sequence'}
   visual={mode==='stretch'?<StretchVisual/>:<ReviewVisual/>}
   goal={mode==='stretch'?<><p>Correct answers <strong>10</strong></p><p>Best streak <strong>5</strong></p></>:<><p>Ten in a row <strong>10</strong></p><p>in any section</p></>}
   scoreNote={mode==='stretch'?'Score = correct answers up to 10, minus one point for each streak step below 5.':'Score = your best streak in any section, out of 10.'}>
   <form onSubmit={e=>{e.preventDefault();begin()}}>
    {saved&&<div className="a2v-saved" role="status"><p><strong>Saved work on this device:</strong> <span data-no-translate>{`${saved.data.identity.first} ${saved.data.identity.last}`}</span>{` · hour ${saved.data.identity.hour} · ${new Date(saved.savedAt).toLocaleString()}`}</p><button type="button" className="ffg-primary" onClick={resume}>Continue</button><button type="button" onClick={()=>{clearProgress(slug);setSaved(null)}}>Start over</button></div>}
    <SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start Skill Practice<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name and work are saved only on this device, until you finish or for 7 days. Nothing is uploaded.</p></form>
  </SkillWelcome>
  :scene==='menu'?<section className="a2v-menu">
   <div className="ffg-progress"><SketchFrame/><div className="ffg-total-correct"><span>Number correct</span><strong data-no-translate>{totalCorrect}</strong></div><div className="ffg-practice-score"><span>Review score</span><strong data-no-translate>{score}<small>/10</small></strong></div><button type="button" disabled={!all.length} onClick={report}>Get grade report</button></div>
   <h2>Choose what to review</h2>
   <div className="a2v-sections">{(['mixed',...reviewSkills] as Section[]).map((s,i)=>{const st=stats[s];return <button key={s} type="button" className={`a2v-section ${s==='mixed'?'a2v-mixed':''}`} onClick={()=>open(s)}><SketchFrame/><span className="a2v-section-num" aria-hidden="true">{s==='mixed'?'★':i}</span><strong>{sectionTitle(s)}</strong><small>{s==='mixed'?'All seven skills, shuffled':reviewSkillInfo[s].from}</small>{st&&<em data-no-translate>{`${st.correct} ✓ · best ${st.best}`}</em>}</button>})}</div>
   {storageOff&&<p className="a2r-privacy">This browser is not saving work (private mode or storage blocked). Your review still works.</p>}
  </section>
  :q&&<>
   <div className="ffg-progress"><SketchFrame/><StreakStars state={stars}/><div className="ffg-total-correct"><span>Number correct</span><strong data-no-translate>{mode==='stretch'?stat.correct:totalCorrect}</strong></div><div className="ffg-practice-score"><span>{mode==='stretch'?'Practice score':'Review score'}</span><strong data-no-translate>{score}<small>/10</small></strong></div><button type="button" disabled={demo} onClick={report}>Get grade report</button></div>
   <div className="a2r-status">{demo?<span className="ffg-chip">CLASSROOM EXAMPLE · UNSCORED</span>:<span className="ffg-chip">{mode==='stretch'?'GOAL: 10 CORRECT · BEST STREAK 5':sectionTitle(section).toUpperCase()}</span>}{mode==='review'&&<button type="button" onClick={()=>setScene('menu')}>Change section</button>}</div>
   <section className="a2r-workspace">
    <section className="a2r-paper a2r-problem"><SketchFrame/><QuestionStage q={q} answered={answered} right={right}/></section>
    <section className="a2r-paper a2r-answers"><SketchFrame/>
     {transformationSkill(q.skill)?<div className="a2r-tabs" role="tablist" aria-label="Answer side or rules side"><button type="button" role="tab" aria-selected={!flip} onClick={()=>setFlip(false)}>Answer choices</button><button type="button" role="tab" aria-selected={flip} onClick={()=>setFlip(true)}>Transformation rules</button></div>:null}
     <div className="a2r-face" key={String(flip)}>{flip?<TransformationRules/>:<><h2>Choose your answer.</h2><ChoiceButtons q={q} selected={selected} answered={answered} onChoose={choose}/></>}</div>
     {answered&&<div className={`a2r-feedback ${right?'a2r-right':'a2r-miss'}`} role="status"><strong>{right?'Well done!':'Look closely'}</strong>{!right&&<p>{`Correct answer: ${q.choices.find(c=>c.id===q.answer)?.text??q.answer}.`}</p>}<p>{q.explain}</p>{q.answerTex&&<Formula display>{q.answerTex}</Formula>}</div>}
     {answered&&<button className="ffg-primary a2r-next" type="button" onClick={next}>{demo?(right?'Review the skill & start scored practice →':'Try the example again'):'Next problem →'}</button>}
    </section>
   </section>
  </>}
  {goal&&<SkillGoal onContinue={()=>setGoal(false)}><p><strong>Skill:</strong> Identify vertical stretches, shrinks and reflections over the x-axis from graphs and equations.</p><p className="skill-goal-method">In g(x) = a · f(x), a negative a reflects over the x-axis. |a| greater than 1 stretches; |a| between 0 and 1 shrinks. Your goal is 10 correct answers and a best streak of 5. The Transformation rules tab is there whenever you need it.</p></SkillGoal>}
  {popup&&<SkillGoal eyebrow="SKILL GOAL REACHED" headingText="You did it!" buttonLabel="Get my grade report →" onContinue={report}><p className="a2r-praise-name" data-no-translate>{name}</p><p>{popup}</p></SkillGoal>}
 </main>
}

const curve=(a:number)=>Array.from({length:33},(_,i)=>{const x=-4+i/4,y=a*x*x;return `${i?'L':'M'}${(120+x*20).toFixed(1)} ${(130-y*20).toFixed(1)}`}).join(' ')
function StretchVisual(){return <svg viewBox="0 0 240 230" role="img" aria-label="The parent y equals x squared, dashed blue, and g of x equals negative 2 x squared, solid red: the same parabola reflected over the x-axis and stretched."><defs><clipPath id="a2v-sv"><rect x="10" y="10" width="220" height="210"/></clipPath></defs><path d="M10 130H230M120 220V10" stroke="#abbcc9"/><g clipPath="url(#a2v-sv)"><path d={curve(1)} fill="none" stroke="#245ecb" strokeWidth="3" strokeDasharray="7 5"/><path d={curve(-2)} fill="none" stroke="#b84d13" strokeWidth="3"/></g><text x="150" y="40" fill="#245ecb" fontSize="17">f</text><text x="150" y="214" fill="#b84d13" fontSize="17">g</text></svg>}
function ReviewVisual(){return <div className="a2v-welcome-list">{reviewSkills.map((s,i)=><p key={s}><span aria-hidden="true">{i+1}</span>{reviewSkillInfo[s].title}</p>)}</div>}
