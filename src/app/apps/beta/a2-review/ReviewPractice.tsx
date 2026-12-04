'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import SkillGoal from '@/components/practice/SkillGoal'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {freshGraphFamilyState} from '@/lib/function-family-graphs'
import type {FamilyStarState} from '@/lib/function-family-stars'
import {mixedSkill,quizLevelInfo,quizLevelQuestion,quizLevelSections,reviewQuestion,reviewSkillInfo,reviewSkills,seededRng,stretchQuestion,type QuizLevelSection,type ReviewQuestion,type ReviewSkill} from '@/lib/a2-review'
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
type Section=ReviewSkill|'mixed'|QuizLevelSection
const isQuizLevel=(s:Section):s is QuizLevelSection=>(quizLevelSections as Section[]).includes(s)
type Stat={correct:number;attempts:number;streak:number;best:number;runs:number[]}
const fresh=():Stat=>({correct:0,attempts:0,streak:0,best:0,runs:[]})
type HintState={step:number;used:number;reflection:boolean;scale:boolean;message:string}
const emptyHint=():HintState=>({step:0,used:0,reflection:false,scale:false,message:''})
type Saved={startedAt?:number|null;runtime?:{q:ReviewQuestion|null;demo:boolean;selected:string;right:boolean|null;flip:boolean;hint:HintState;deductions:number;hintTotal:number;points?:number[]};identity:{first:string;last:string;hour:string};seed:number;stats:Partial<Record<Section,Stat>>;counters:Partial<Record<Section,number>>;section:Section;demoDone:boolean}
const sectionTitle=(s:Section)=>s==='mixed'?'Mixed review: every skill':isQuizLevel(s)?quizLevelInfo[s].title:reviewSkillInfo[s].title
const transformationSkill=(s:ReviewSkill)=>s==='graphMoves'||s==='notation'||s==='stretch'||s==='equationMoves'
export function stretchScore(s:Stat){return Math.max(0,Math.min(10,s.correct)-Math.max(0,5-s.best))}
export const stretchDone=(s:Stat)=>s.correct>=10&&s.best>=5

export default function ReviewPractice({mode}:{mode:Mode}){
 const widget=mode,slug=a2ReviewSlugs[widget],title=a2ReviewTitles[widget]
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'menu'|'practice'|'report'>('welcome')
 const [seed,setSeed]=useState(0),[section,setSection]=useState<Section>(mode==='stretch'?'stretch':'mixed'),[stats,setStats]=useState<Partial<Record<Section,Stat>>>({}),[counters,setCounters]=useState<Partial<Record<Section,number>>>({})
 const [demo,setDemo]=useState(mode==='stretch'),[q,setQ]=useState<ReviewQuestion|null>(null),[selected,setSelected]=useState(''),[right,setRight]=useState<boolean|null>(null),[flip,setFlip]=useState(false)
 const [goal,setGoal]=useState(false),[popup,setPopup]=useState(''),[finishedAt,setFinishedAt]=useState(0),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false),[saved,setSaved]=useState<{data:Saved;savedAt:number}|null>(null),[storageOff,setStorageOff]=useState(false)
 const [startedAt,setStartedAt]=useState<number|null>(null)
 const [points,setPoints]=useState<number[]>([])
 const [hint,setHint]=useState<HintState>(emptyHint),[deductions,setDeductions]=useState(0),[hintTotal,setHintTotal]=useState(0),[paused,setPaused]=useState(false),[confirmResume,setConfirmResume]=useState(false)
 const reached=useRef(false),{first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 useEffect(()=>{const s=loadProgress<Saved>(slug);if(s)queueMicrotask(()=>setSaved(s))},[slug])
 const stat=stats[section]??fresh(),all=Object.values(stats) as Stat[]
 const totalCorrect=all.reduce((n,s)=>n+s.correct,0),bestAny=all.reduce((n,s)=>Math.max(n,s.best),0)
 const score=mode==='stretch'?Math.max(0,stretchScore(stats.stretch??fresh())-deductions):Math.min(10,bestAny)
 const stars:FamilyStarState={...freshGraphFamilyState(),seed,scene:scene==='practice'&&!demo?'practice':'ready',practice:{index:counters[section]??0,selected:null,attempts:stat.attempts,correct:stat.correct,streak:stat.streak,best:stat.best},starTrail:{completed:stat.runs,earlierCorrect:Math.max(0,stat.correct-stat.streak-stat.runs.reduce((a,b)=>a+b,0))}}
 function persist(next:{stats:Partial<Record<Section,Stat>>;counters:Partial<Record<Section,number>>;section:Section;demoDone:boolean;seed?:number}){if(!saveProgress<Saved>(slug,{identity,startedAt,seed:next.seed??seed,...next}))setStorageOff(true)}
 useEffect(()=>{if(scene!=='practice'&&scene!=='menu')return;const data:Saved={identity,startedAt,seed,stats,counters,section,demoDone:!demo,runtime:scene==='practice'?{q,demo,selected,right,flip,hint,deductions,hintTotal,points}:undefined};if(!saveProgress<Saved>(slug,data))queueMicrotask(()=>setStorageOff(true))},[scene,slug,identity,seed,stats,counters,section,demo,q,selected,right,flip,hint,deductions,hintTotal,points,startedAt])
 function stop(){
  const data:Saved={identity,startedAt,seed,stats,counters,section,demoDone:!demo,runtime:scene==='practice'?{q,demo,selected,right,flip,hint,deductions,hintTotal,points}:undefined}
  setPaused(false)
  if(!saveProgress(slug,data)){setStorageOff(true);return}
  setSaved(loadProgress<Saved>(slug));setScene('welcome');setIdentity({first:'',last:'',hour:''});setGoal(false);setPopup('')
 }
 function requestResume(){const latest=loadProgress<Saved>(slug);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}setSaved(latest);setIdentity(latest.data.identity);setEntryError('');setConfirmResume(true)}
 function question(sec:Section,index:number,s=seed):ReviewQuestion{if(isQuizLevel(sec))return quizLevelQuestion(sec,s,index);return reviewQuestion(sec==='mixed'?mixedSkill(s,index):sec,s+(sec==='mixed'?0:reviewSkills.indexOf(sec as ReviewSkill)*7919),index)}
 function show(next:ReviewQuestion){setQ(next);setSelected('');setRight(null);setFlip(false);setHint(emptyHint());setPoints([])}
 function begin(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  const s=Math.floor(Math.random()*2**31);setStartedAt(Date.now());setSeed(s);setStats({});setCounters({});setEntryError('');reached.current=false;clearProgress(slug);setSaved(null);setDeductions(0);setHintTotal(0);setPaused(false)
  if(mode==='stretch'){setDemo(true);setSection('stretch');show(stretchQuestion('demo',seededRng(1),true));setScene('practice')}else{setDemo(false);setScene('menu')}
 }
 function resume(){
  const latest=loadProgress<Saved>(slug);setConfirmResume(false);if(!latest){setSaved(null);setEntryError('The saved session has expired or is no longer available.');return}const d=latest.data
  setIdentity(d.identity);setStartedAt(d.startedAt??null);setSeed(d.seed);setStats(d.stats);setCounters(d.counters);setSection(d.section);setDemo(false);reached.current=mode==='stretch'&&stretchDone(d.stats.stretch??fresh())
  const r=d.runtime
  if(r?.q){setScene('practice');setQ(r.q);setDemo(r.demo);setSelected(r.selected);setRight(r.right);setFlip(r.flip);setHint(r.hint??emptyHint());setDeductions(r.deductions??0);setHintTotal(r.hintTotal??0);setPoints(r.points??[])}else if(mode==='stretch'){setScene('practice');show(question('stretch',d.counters.stretch??0,d.seed))}else setScene('menu')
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
 function requestHint(){if(selected||hint.step)return;setHint({...hint,step:1,used:hint.used+1});if(!demo){setDeductions(v=>v+.25);setHintTotal(v=>v+1)}}
 function hintAnswer(value:string){
  const a=q?.stretch?.a;if(a===undefined)return
  if(hint.step===1){const ok=(value==='yes')===(a<0);setHint({...hint,reflection:ok,message:ok?'Yes—keep only choices that match that reflection.':'Look again: compare the signs of the y-values at the same nonzero x. Opposite signs mean reflection over the x-axis.'});if(ok)setHint(h=>({...h,reflection:true,step:2}))}
  if(hint.step===2){if(hint.used===1&&!demo){setDeductions(v=>v+.25);setHintTotal(v=>v+1)}const expected=Math.abs(a)>1?'stretch':Math.abs(a)<1?'shrink':'same',ok=value===expected;setHint({...hint,used:Math.max(2,hint.used),scale:ok,message:ok?'Keep the descriptions that match. Now compare y-values to find the factor.':'Compare distances from the x-axis at the same x: farther means vertical stretch; closer means vertical shrink.'});if(ok)setHint(h=>({...h,scale:true,step:3}))}
  if(hint.step===3){if(!demo)setHintTotal(v=>v+1);setHint({...hint,used:hint.used+1,step:4,message:value==='yes'?'Have you divided the y-value on g by the y-value on f at the SAME x? New divided by old gives a.':'Tap a point on the graph to label its matching points on f and g. Use the same x and choose a parent y-value that is not zero. For an equation, try x = 1.'})}
  if(hint.step===4){if(!demo)setHintTotal(v=>v+1);setHint({...hint,used:hint.used+1,step:5,message:value==='yes'?'Use the sign of your ratio for reflection and its absolute value for the stretch or shrink factor. Which remaining choice matches?':'Calculate a = (new y on g) ÷ (old y on f), at the same x. Do not divide by zero. The sign tells reflection; the absolute value tells the factor.'})}
 }

 const eliminated=mode==='stretch'&&q?.stretch?q.choices.filter(c=>(hint.reflection&&c.text?.toLowerCase().includes('reflected')!==(q.stretch!.a<0))||(hint.scale&&(c.text?.includes('stretched')!== (Math.abs(q.stretch!.a)>1)||c.text?.includes('shrunk')!==(Math.abs(q.stretch!.a)<1)))).map(c=>c.id):[]
 function report(){setPopup('');setFinishedAt(Date.now());setScene('report')}
 const answered=!!selected
 const reportStats=mode==='stretch'?[{label:'Correct answers',value:stat.correct},{label:'Scored checks',value:stat.attempts},{label:'Best streak',value:stat.best},{label:'Hints used',value:hintTotal},{label:'Hint deductions',value:deductions.toFixed(2)}]
  :[{label:'Number correct (all sections)',value:totalCorrect},...(['mixed',...reviewSkills,...quizLevelSections] as Section[]).filter(s=>stats[s]).map(s=>({label:sectionTitle(s),value:`${stats[s]!.correct}/${stats[s]!.attempts} correct · best streak ${stats[s]!.best}`}))]
 if(scene==='report')return <div className="a2r-report"><CompletionFlow key={finishedAt} timing={mode==='review'?{startedAt,endedAt:finishedAt}:undefined} slug={slug} name={name} hour={hour} completedAt={finishedAt} score={`${score}/10`} stats={reportStats} details={[mode==='stretch'?'Goal: 10 correct answers and a best streak of 5. Hints cost 0.25 each, capped at 0.50 per problem.':'Review score: best streak in any section, out of 10.']} onReturn={()=>setScene(mode==='review'?'menu':'practice')} onImageSaved={()=>clearProgress(slug)}/></div>
 return <main className={`ffg-app a2r-app a2v-app ${scene==='welcome'?'':'a2r-practicing'}`}>
  <StarRewards state={stars} restoreRevision={0}/>
  <header className={`ffg-header ${scene!=='welcome'?'a2r-compact-header':''}`}><div><Link href={backHref}>← A2 Transformations</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{title}</h1><Information widget={widget} open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase={mode==='stretch'?'Stretch it. Shrink it. Flip it.':'Review it all. Pick a skill.'} subtitle={mode==='stretch'?'Watch the y-values':'Seven skills or a mixed review'} skill={mode==='stretch'?'Identify vertical stretches, shrinks and reflections over the x-axis':'Review every skill in the A2 Transformation Sequence'}
   visual={mode==='stretch'?<StretchVisual/>:<ReviewVisual/>}
   goal={mode==='stretch'?<><p>Correct answers <strong>10</strong></p><p>Best streak <strong>5</strong></p></>:<><p>Ten in a row <strong>10</strong></p><p>in any section</p></>}
   scoreNote={mode==='stretch'?'Score = correct answers up to 10, minus one point for each streak step below 5, then hint deductions (0.25 each; maximum 0.50 per problem).':'Score = your best streak in any section, out of 10.'}>
   <form onSubmit={e=>{e.preventDefault();begin()}}>
    {saved&&<div className="a2v-saved" role="status"><p><strong>Saved work on this device:</strong> <span data-no-translate>{`${saved.data.identity.first} ${saved.data.identity.last}`}</span>{` · hour ${saved.data.identity.hour} · ${new Date(saved.savedAt).toLocaleString()}`}</p><button type="button" className="ffg-primary" onClick={requestResume}>Resume</button><button type="button" onClick={()=>{clearProgress(slug);setSaved(null)}}>Start over</button></div>}
    <SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start Skill Practice<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name and work are saved only on this device, until you finish or for 7 days. Nothing is uploaded.</p></form>
  </SkillWelcome>
  :scene==='menu'?<section className="a2v-menu">
   <div className="ffg-progress"><SketchFrame/><div className="ffg-total-correct"><span>Number correct</span><strong data-no-translate>{totalCorrect}</strong></div><div className="ffg-practice-score"><span>Review score</span><strong data-no-translate>{score}<small>/10</small></strong></div><button type="button" disabled={!all.length} onClick={report}>Get grade report</button></div>
   <button type="button" onClick={()=>setPaused(true)}>Stop & resume later</button><h2>Choose what to review</h2>
   <div className="a2v-sections">{(['mixed',...reviewSkills] as Section[]).map((s,i)=>{const st=stats[s];return <button key={s} type="button" className={`a2v-section ${s==='mixed'?'a2v-mixed':''}`} onClick={()=>open(s)}><SketchFrame/><span className="a2v-section-num" aria-hidden="true">{s==='mixed'?'★':i}</span><strong>{sectionTitle(s)}</strong><small>{s==='mixed'?'All seven skills, shuffled':isQuizLevel(s)?quizLevelInfo[s].from:reviewSkillInfo[s].from}</small>{st&&<em data-no-translate>{`${st.correct} ✓ · best ${st.best}`}</em>}</button>})}</div>
   <h2 className="a2v-quiz-level-heading">Quiz-level practice</h2><p className="a2v-quiz-level-note">The same kinds of questions as the quiz, with feedback after every answer. Quiz practice has no rules tab, just like the quiz.</p>
   <div className="a2v-sections">{quizLevelSections.map((s,i)=>{const st=stats[s];return <button key={s} type="button" className={`a2v-section a2v-quiz-level ${s==='quizStyle'?'a2v-mixed':''}`} onClick={()=>open(s)}><SketchFrame/><span className="a2v-section-num" aria-hidden="true">{s==='quizStyle'?'Q':`Q${i}`}</span><strong>{sectionTitle(s)}</strong><small>{quizLevelInfo[s].from}</small>{st&&<em data-no-translate>{`${st.correct} ✓ · best ${st.best}`}</em>}</button>})}</div>
   {storageOff&&<p className="a2r-privacy">This browser is not saving work (private mode or storage blocked). Your review still works.</p>}
  </section>
  :q&&<>
   <div className="ffg-progress"><SketchFrame/><StreakStars state={stars}/><div className="ffg-total-correct"><span>Number correct</span><strong data-no-translate>{mode==='stretch'?stat.correct:totalCorrect}</strong></div><div className="ffg-practice-score"><span>{mode==='stretch'?'Practice score':'Review score'}</span><strong data-no-translate>{score}<small>/10</small></strong></div><button type="button" disabled={demo} onClick={report}>Get grade report</button></div>
   {<div className="a2v-actions"><button type="button" onClick={()=>setPaused(true)}>Stop & resume later</button>{storageOff&&<p role="alert">Saving is unavailable. Keep this tab open; do not close it.</p>}</div>}<div className="a2r-status">{demo?<span className="ffg-chip">CLASSROOM EXAMPLE · UNSCORED</span>:<span className="ffg-chip">{mode==='stretch'?'GOAL: 10 CORRECT · BEST STREAK 5':sectionTitle(section).toUpperCase()}</span>}{mode==='review'&&<button type="button" onClick={()=>setScene('menu')}>Change section</button>}</div>
   <section className="a2r-workspace">
    <section className="a2r-paper a2r-problem"><SketchFrame/><QuestionStage q={q} answered={answered} right={right} points={points} onPoints={setPoints}/></section>
    <section className="a2r-paper a2r-answers"><SketchFrame/>
     {transformationSkill(q.skill)&&section!=='quizStyle'?<div className="a2r-tabs" role="tablist" aria-label="Answer side or rules side"><button type="button" role="tab" aria-selected={!flip} onClick={()=>setFlip(false)}>Answer choices</button><button type="button" role="tab" aria-selected={flip} onClick={()=>setFlip(true)}>Transformation rules</button></div>:null}
     <div className="a2r-face" key={String(flip)}>{flip?<TransformationRules/>:<><h2>Choose your answer.</h2><ChoiceButtons q={q} selected={selected} answered={answered} onChoose={choose} eliminated={eliminated}/></>}</div>
     {mode==='stretch'&&!answered&&<section className="a2v-hints" aria-label="Guided hints">
      {!hint.step?<button type="button" onClick={requestHint}>Help me think · {demo?'free example':'0.25 point'}</button>:<>
       <p><strong>{hint.step===1?'Is g reflected over the x-axis (flipped upside down)?':hint.step===2?'Is g farther from or closer to the x-axis than f at the same x?':hint.step===3?(q.display.kind==='stretchGraph'?'Have you found a matching point on each graph?':'Have you evaluated f and g at the same x? Try x = 1.'):hint.step===4?'Have you divided the new y-value by the old y-value?':'Use your ratio to choose the answer.'}</strong></p>
       {hint.step===2?<><p>{demo?'Example hints are free.':'Second hint: 0.25 point. All later guidance is free.'}</p><p>For a parabola or absolute value: wider = vertically shrunk; narrower = vertically stretched.</p><button onClick={()=>hintAnswer('shrink')}>Closer · vertically shrunk</button><button onClick={()=>hintAnswer('stretch')}>Farther · vertically stretched</button><button onClick={()=>hintAnswer('same')}>Same distance · no scaling</button></>:hint.step<5?<><button onClick={()=>{hintAnswer('yes')}}>Yes</button><button onClick={()=>{hintAnswer('no')}}>No</button></>:null}
       {hint.message&&<p role="status">{hint.message}</p>}<p>{demo?'Example hints are free.':<><span>This problem:</span> <b data-no-translate>{Math.min(.5,hint.used*.25).toFixed(2)}</b> <span>point deducted (maximum 0.50).</span></>}</p>
      </>}
     </section>}
     {answered&&<div className={`a2r-feedback ${right?'a2r-right':'a2r-miss'}`} role="status"><strong>{right?'Well done!':'Look closely'}</strong>{!right&&<p>{`Correct answer: ${q.choices.find(c=>c.id===q.answer)?.text??q.answer}.`}</p>}<p>{q.explain}</p>{q.answerTex&&<Formula display>{q.answerTex}</Formula>}</div>}
     {answered&&<button className="ffg-primary a2r-next" type="button" onClick={next}>{demo?(right?'Review the skill & start scored practice →':'Try the example again'):'Next problem →'}</button>}
    </section>
   </section>
  </>}
  {paused&&<LocalResumeConfirm kind="stop" onYes={stop} onNo={()=>setPaused(false)}/>}
  {confirmResume&&saved&&<LocalResumeConfirm kind="resume" identity={saved.data.identity} onYes={resume} onNo={()=>{setConfirmResume(false);setIdentity({first:'',last:'',hour:''})}}/>}
  {goal&&<SkillGoal onContinue={()=>setGoal(false)}><p><strong>Skill:</strong> Identify vertical stretches, shrinks and reflections over the x-axis from graphs and equations.</p><p className="skill-goal-method">In g(x) = a · f(x), a negative a reflects over the x-axis. |a| greater than 1 stretches; |a| between 0 and 1 shrinks. Your goal is 10 correct answers and a best streak of 5. The Transformation rules tab is there whenever you need it.</p></SkillGoal>}
  {popup&&<SkillGoal eyebrow="SKILL GOAL REACHED" headingText="You did it!" buttonLabel="Get my grade report →" onContinue={report}><p className="a2r-praise-name" data-no-translate>{name}</p><p>{popup}</p></SkillGoal>}
 </main>
}

const curve=(a:number)=>Array.from({length:33},(_,i)=>{const x=-4+i/4,y=a*x*x;return `${i?'L':'M'}${(120+x*20).toFixed(1)} ${(130-y*20).toFixed(1)}`}).join(' ')
function StretchVisual(){return <svg viewBox="0 0 240 230" role="img" aria-label="The parent y equals x squared, dashed blue, and g of x equals negative 2 x squared, solid red: the same parabola reflected over the x-axis and stretched."><defs><clipPath id="a2v-sv"><rect x="10" y="10" width="220" height="210"/></clipPath></defs><path d="M10 130H230M120 220V10" stroke="#abbcc9"/><g clipPath="url(#a2v-sv)"><path d={curve(1)} fill="none" stroke="#245ecb" strokeWidth="3" strokeDasharray="7 5"/><path d={curve(-2)} fill="none" stroke="#b84d13" strokeWidth="3"/></g><text x="150" y="40" fill="#245ecb" fontSize="17">f</text><text x="150" y="214" fill="#b84d13" fontSize="17">g</text></svg>}
function ReviewVisual(){return <div className="a2v-welcome-list">{reviewSkills.map((s,i)=><p key={s}><span aria-hidden="true">{i+1}</span>{reviewSkillInfo[s].title}</p>)}</div>}
