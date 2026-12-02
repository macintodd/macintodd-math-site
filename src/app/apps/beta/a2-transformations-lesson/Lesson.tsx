'use client'
import Link from 'next/link'
import {useEffect,useId,useMemo,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {parentGraphCheck,parentGraphExamples} from '@/lib/graph-parent-functions'
import {identityVars,type ExplorerFamily} from '@/lib/a2-explorer'
import {accessCode,familyNames,kClosing,kLines,kPair,lessonBoardPath,lessonColors,lessonGuideUrl,lessonInfo,lessonSlug,lessonTitle,nextSection,plainEquation,readAccessCode,sectionScore,sections,type LessonQuestion,type SectionId} from '@/lib/a2-lesson'
import {randomBadge,type Badge} from '@/lib/a2-lesson-board'
import ExplorerGraph from '../a2-transformation-explorer/ExplorerGraph'
import PlotGraph,{type Point} from './PlotGraph'
import SpeedRound,{BadgeChip,type SpeedResult} from './SpeedRound'

type Answer={choice:string;correct:boolean;firstTry:boolean}
type Step='ready'|'plot'|'record'|'reveal'|'pair'|'paper'|'speed'|'closing'|'summary'|'checkpoint'
const stepOrder:Step[]=['ready','plot','record','reveal','pair','paper','speed','closing','summary']
const stepNames:Record<Step,string>={ready:'Get ready',plot:'Graph the parent',record:'Record it',reveal:'The equations',pair:'Your questions',paper:'Draw g',speed:'Speed round',closing:'Conclusions',summary:'Summary',checkpoint:'Checkpoint'}

function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 useEffect(()=>{const element=dialog.current;return()=>element?.close()},[])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{lessonInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}
const Pencil=({children}:{children:React.ReactNode})=><p className="a2l-write"><span aria-hidden="true">✏️</span> {children}</p>

/** One question card at a time with Back/Next. Wrong choices can be retried; the first try is recorded. */
function QuestionCards({questions,answers,onAnswer,index,setIndex,kValue}:{questions:LessonQuestion[];answers:Record<string,Answer>;onAnswer:(q:LessonQuestion,choice:string)=>void;index:number;setIndex:(i:number)=>void;kValue?:number}){
 const q=questions[index],done=answers[q.id],ready=!q.target||kValue===q.target.k
 return <div className="a2l-card a2l-flip" key={q.id}>
  <p className="a2l-card-count">{`Card ${index+1} of ${questions.length}`}</p>
  <p className="a2l-prompt">{q.prompt}</p>{q.promptTex&&<div className="a2l-prompt-tex"><Formula>{q.promptTex}</Formula></div>}
  {q.target&&<p className={`a2x-target ${ready?'a2x-ready':''}`}>{`${ready?'✓ Slider set':'Set the slider'}: k = ${minusSign(q.target.k)}`}</p>}
  <div className="a2l-choices">{q.choices.map(c=><button key={c.id} type="button" disabled={!ready||!!done?.correct} className={done?.choice===c.id?(done.correct?'a2r-correct':'a2r-wrong'):''} onClick={()=>onAnswer(q,c.id)}>{c.tex?<Formula>{c.tex}</Formula>:c.text}</button>)}</div>
  {done&&<p className={`a2l-feedback ${done.correct?'a2l-right':''}`} role="status">{done.correct?<><span aria-hidden="true">✓ </span>{q.explain}</>:'Not quite. Try again.'}</p>}
  <div className="a2l-nav"><button type="button" disabled={index===0} onClick={()=>setIndex(index-1)}>← Back</button><button type="button" className={done?.correct?'ffg-primary':''} disabled={index===questions.length-1||!done?.correct} onClick={()=>setIndex(index+1)}>Next →</button></div>
 </div>
}

const unitWord=(k:number)=>`${Math.abs(k)} ${Math.abs(k)===1?'unit':'units'}`
const minusSign=(n:number)=>n<0?`−${-n}`:String(n)
export default function Lesson(){
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[partner,setPartner]=useState({first:'',last:''}),[code,setCode]=useState(''),[entryError,setEntryError]=useState(''),[codeMessage,setCodeMessage]=useState('')
 const [scene,setScene]=useState<'welcome'|'lesson'|'checkpoint'>('welcome'),[step,setStep]=useState<Step>('ready'),[infoOpen,setInfoOpen]=useState(false)
 const [family,setFamily]=useState<ExplorerFamily>('quadratic'),[points,setPoints]=useState<Point[]>([]),[plotResult,setPlotResult]=useState<{correct:boolean;hint:string;bad:Point[]}|null>(null)
 const [revealed,setRevealed]=useState(0),[k,setK]=useState(0),[pinned,setPinned]=useState<number[]>([])
 const [round,setRound]=useState(1),[pairAnswers,setPairAnswers]=useState<Record<string,Answer>>({}),[pairIndex,setPairIndex]=useState(0),[sets,setSets]=useState(1),[splash,setSplash]=useState(false),[passed,setPassed]=useState<number[]>([])
 const [paper,setPaper]=useState(0),[badge,setBadge]=useState<Badge>({color:'Green',icon:'Star'}),[speed,setSpeed]=useState<SpeedResult|null>(null),[speedKey,setSpeedKey]=useState(0)
 const [closingRound,setClosingRound]=useState(0),[closingAnswers,setClosingAnswers]=useState<Record<string,Answer>>({}),[closingIndex,setClosingIndex]=useState(0),[finishedAt,setFinishedAt]=useState(0),[saved,setSaved]=useState(false)
 const name=`${identity.first.trim()} ${identity.last.trim()}`,partnerName=`${partner.first.trim()} ${partner.last.trim()}`.trim()
 const pair=useMemo(()=>kPair(family,round),[family,round]),closing=useMemo(()=>kClosing(),[closingRound]) // eslint-disable-line react-hooks/exhaustive-deps
 const lines=kLines(family,k),next=nextSection.k!,nextCode=accessCode(next,identity.first,identity.last)
 const closingFirst=closing.filter(q=>closingAnswers[q.id]?.firstTry&&closingAnswers[q.id]?.correct).length,closingDone=closing.every(q=>closingAnswers[q.id]?.correct)
 const score=sectionScore(true,speed?.points??0)
 function validIdentity(){if(!identity.first.trim()||!identity.last.trim()||!/^[1-8]$/.test(identity.hour)){setEntryError('Enter your first name, last name, and class hour.');return false}setEntryError('');return true}
 function begin(){if(!validIdentity())return;setFamily(Math.random()<.5?'quadratic':'absolute');setBadge(randomBadge());setScene('lesson');setStep('ready')}
 function useCode(){if(!validIdentity())return;const section=readAccessCode(code,identity.first,identity.last);if(!section){setCodeMessage('That code does not match this name. Use the same first and last name you used before.');return}setCodeMessage(section==='k'?'Section 1 needs no code. Press Begin.':`Code accepted for Section ${sections[section].number}: ${sections[section].name}. That section is being built and opens soon.`)}
 function togglePoint(p:Point){setPlotResult(null);setPoints(ps=>ps.some(v=>v.x===p.x&&v.y===p.y)?ps.filter(v=>v.x!==p.x||v.y!==p.y):[...ps,p])}
 function checkPlot(){const r=parentGraphCheck({family:family as 'quadratic'|'absolute',constant:1},points);setPlotResult({correct:r.correct,hint:r.hint,bad:r.bad})}
 function answerPair(q:LessonQuestion,choice:string){
  const correct=choice===q.answer,next={...pairAnswers,[q.id]:pairAnswers[q.id]?.correct?pairAnswers[q.id]:{choice,correct,firstTry:!pairAnswers[q.id]}}
  setPairAnswers(next)
  if(pair.every(item=>next[item.id]?.correct)){if(pair.every(item=>next[item.id].firstTry)){setPassed(pair.map(item=>item.target!.k))}else setSplash(true)}
 }
 function freshSet(){setSplash(false);setRound(r=>r+1);setSets(s=>s+1);setPairAnswers({});setPairIndex(0);setK(0);setPinned([])}
 function answerClosing(q:LessonQuestion,choice:string){const correct=choice===q.answer;setClosingAnswers(a=>a[q.id]?.correct?a:{...a,[q.id]:{choice,correct,firstTry:!a[q.id]}})}
 const parentExample=`f(x) = ${family==='quadratic'?'x²':'|x|'}`
 const paperSteps=passed.length?[
  `On your Transformations Guide, Section 1, Question 1 grid: lightly graph ${parentExample} with your points.`,
  `Move every parent point ${passed[0]>0?'up':'down'} ${unitWord(passed[0])} and draw g through the moved points.`,
  `Label the graph ${plainEquation(family,passed[0])}.`,
  `Question 2 grid: graph ${parentExample}, move every point ${passed[1]>0?'up':'down'} ${unitWord(passed[1])}, draw g and label it ${plainEquation(family,passed[1])}.`,
  `Under each graph, describe how g(x) is transformed from f(x). Example: g(x) is a vertical translation ${unitWord(passed[0])} ${passed[0]>0?'up':'down'} of f(x).`,
  'Compare your graphs and labels with your partner before you go on.',
 ]:[]
 const goStep=(s:Step)=>{setStep(s);if(typeof window!=='undefined')window.scrollTo({top:0})}

 if(scene==='checkpoint')return <div className="a2l-checkpoint">
  <div className={`a2l-unlock ${saved?'a2l-unlocked':''}`}>{saved?<><strong>✓ Completion record saved.</strong> <span>{`Your access code for Section ${sections[next].number} (${sections[next].name}):`}</span> <b data-no-translate>{nextCode}</b><span>{`Write it on your Transformations Guide. Section ${sections[next].number} opens soon.`}</span></>:<><strong>Last step:</strong> <span>{`Answer both reflections, then press “Press to save image” or “Download completion record.” Your Section ${sections[next].number} access code appears after you save.`}</span></>}</div>
  <CompletionFlow key={finishedAt} slug={lessonSlug} name={name} hour={identity.hour} completedAt={finishedAt} score={`${score}/10`} onImageSaved={()=>setSaved(true)}
   stats={[{label:'Partner',value:partnerName||'none'},{label:'Section',value:`1 · ${sections.k.name}`},{label:'Parent function graphed',value:familyNames[family]},{label:'Question sets to pass',value:sets},{label:'Speed round points',value:speed?.points??0},{label:'Best streak',value:speed?.best??0},{label:'Conclusions right on the first try',value:`${closingFirst}/${closing.length}`},{label:`Section ${sections[next].number} access code`,value:saved?nextCode:'shown after saving'}]}
   details={['Score: 6 points for completing the guided steps plus 1 point for every 4 speed-round points (up to 4).','Turn in this completion record with your Transformations Guide.']} onReturn={()=>setScene('lesson')}/>
 </div>

 return <main className={`ffg-app a2x-app a2l-app ${scene==='lesson'?'a2x-exploring':''}`}>
  <header className={`ffg-header ${scene==='lesson'?'a2r-compact-header':''}`}><div><Link href="/apps/beta">← Beta apps</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{lessonTitle}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene==='lesson'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{identity.hour}</b>{partnerName&&<> · <span>Partner</span> <b data-no-translate>{partnerName}</b></>}</span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase="Graph it. Move it. Name it." subtitle="Section 1: Vertical translations" skill="Describe and write transformations of parent functions"
   visual={<div className="a2l-welcome-eq"><Formula display>{kLines('quadratic',3).model}</Formula><Formula display>{kLines('quadratic',3).equation}</Formula></div>}
   goal={<><p>Sections <strong>k, h, a</strong></p><p>One checkpoint after each</p></>} scoreNote="Each section: 6 points for the guided steps + up to 4 from the 60-second speed round.">
   <form onSubmit={e=>{e.preventDefault();begin()}}><SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/>
    <div className="a2l-partner"><label>Partner first name<input maxLength={40} autoComplete="off" value={partner.first} onChange={e=>setPartner(p=>({...p,first:e.target.value}))}/></label><label>Partner last name<input maxLength={40} autoComplete="off" value={partner.last} onChange={e=>setPartner(p=>({...p,last:e.target.value}))}/></label></div>
    <button className="skill-welcome-start" type="submit">Begin Section 1<span aria-hidden="true">→</span></button>
    <div className="a2l-code"><label>Have an access code?<input aria-label="Access code" autoComplete="off" placeholder="H-123" value={code} onChange={e=>{setCode(e.target.value);setCodeMessage('')}}/></label><button type="button" onClick={useCode}>Use code</button></div>
    {codeMessage&&<p className="a2l-note" role="status">{codeMessage}</p>}{entryError&&<p role="alert" className="a2r-error">{entryError}</p>}
    <p className="a2r-privacy">Names stay on this device. The leaderboard shows only a random color and icon. <a href={lessonBoardPath} target="_blank" rel="noreferrer">Open the leaderboard ↗</a> · <a href={lessonGuideUrl} target="_blank" rel="noreferrer">Transformations Guide (PDF)</a></p></form>
  </SkillWelcome>
  :<>
   <nav className="a2l-steps" aria-label="Section 1 steps">{stepOrder.map((s,i)=><span key={s} className={s===step?'a2l-now':stepOrder.indexOf(step)>i?'a2l-done':''}>{stepNames[s]}</span>)}</nav>
   {step==='speed'?<div className="a2x-paper"><SketchFrame/>{speed?<div className="a2l-card"><h2>Speed round complete</h2><p className="a2l-prompt">{`Points ${speed.points} · best streak ${speed.best} · graphs ${speed.graphs}`}</p><Pencil>Write your points and best streak in the speed-round box on your guide.</Pencil><div className="a2l-nav"><button type="button" onClick={()=>{setSpeed(null);setSpeedKey(v=>v+1)}}>Play again</button><button className="ffg-primary" type="button" onClick={()=>goStep('closing')}>Conclusions →</button></div><p className="a2l-note">Playing again replaces this score with your new one.</p></div>
    :<SpeedRound key={speedKey} family={family} badge={badge} hour={identity.hour} onDone={setSpeed}/>}</div>
   :<section className="a2x-workspace">
    <section className="a2x-paper a2x-graph-panel"><SketchFrame/>{step==='plot'||step==='ready'||step==='record'?<><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">Your graph of f</span></div><PlotGraph family={family} points={points} wrong={plotResult?.bad??[]} showCurve={!!plotResult?.correct} locked={step!=='plot'||!!plotResult?.correct} onToggle={togglePoint}/></>
     :<><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ g</span></div><ExplorerGraph family={family} values={{...identityVars,k}} pinned={pinned} onToggle={t=>setPinned(p=>p.includes(t)?p.filter(v=>v!==t):[...p,t])}/><p className="a2r-graph-note">Tap a point on f or g: its matching point appears on the other graph and follows the k slider.</p></>}</section>
    <section className="a2x-side">
     {revealed>0&&<section className="a2x-paper a2x-equations a2l-equations" aria-label="Equations"><SketchFrame/>
      <div><span className="a2x-eq-label">Parent</span><Formula>{lines.parent}</Formula></div>
      {revealed>1&&<div><span className="a2x-eq-label">Model</span><Formula>{lines.model}</Formula></div>}
      {revealed>2&&<><div><span className="a2x-eq-label">Your values</span><Formula>{lines.values}</Formula></div><div className="a2x-final"><span className="a2x-eq-label">Equation</span><Formula>{lines.equation}</Formula></div></>}
     </section>}
     {revealed>1&&<section className="a2x-paper a2x-sliders"><SketchFrame/><label className="a2x-slider a2l-k"><span><strong style={{color:lessonColors.k}}>k</strong><b>{k}</b></span><input type="range" aria-label="Parameter k" min={-6} max={6} step={1} value={k} onChange={e=>setK(Number(e.target.value))} style={{accentColor:lessonColors.k}}/></label></section>}
     <section className="a2x-paper a2l-step"><SketchFrame/>
      {step==='ready'?<div className="a2l-card"><h2>Get ready</h2><Pencil>Get out your Transformations Guide, both of you. Write your name and your partner&apos;s name at the top of every page.</Pencil><p>You are each responsible for your own answers. They can match your partner&apos;s, or be your own.</p><p className="a2l-prompt">{`Your parent function: ${familyNames[family]}. You will graph it first.`}</p><button className="ffg-primary" type="button" onClick={()=>goStep('plot')}>Start →</button></div>
      :step==='plot'?<div className="a2l-card"><h2>Graph the parent function</h2><div className="a2l-prompt-tex"><Formula>{lines.parent}</Formula></div><p>Tap grid intersections to plot at least 5 points: the origin and two points on each side of the y-axis. Tap a point again to remove it.</p><p className="a2l-note" data-no-translate>{points.map(p=>`(${p.x}, ${p.y})`).join('  ')}</p>
       {plotResult&&<p className={`a2l-feedback ${plotResult.correct?'a2l-right':''}`} role="status">{plotResult.hint}</p>}
       <div className="a2l-nav"><button type="button" onClick={()=>{setPoints([]);setPlotResult(null)}}>Clear points</button>{plotResult?.correct?<button className="ffg-primary" type="button" onClick={()=>goStep('record')}>Next →</button>:<button className="ffg-primary" type="button" disabled={points.length<5} onClick={checkPlot}>Check graph</button>}</div></div>
      :step==='record'?<div className="a2l-card"><h2>Record your parent function</h2><Pencil>In Box 1 of Section 1, write <Formula>{lines.parent}</Formula> and graph it with your points.</Pencil><p className="a2l-note" data-no-translate>{parentGraphExamples({family:family as 'quadratic',constant:1}).map(p=>`(${p.x}, ${p.y})`).join('  ')}</p><button className="ffg-primary" type="button" onClick={()=>{setRevealed(1);goStep('reveal')}}>I wrote it →</button></div>
      :step==='reveal'?<div className="a2l-card"><h2>Connect the equations</h2>
       {revealed===1&&<><Pencil>Copy the blue parent line into Box 1: Parent. Blue always means the parent f.</Pencil><button className="ffg-primary" type="button" onClick={()=>setRevealed(2)}>Reveal the model →</button></>}
       {revealed===2&&<><Pencil>Copy the model into Box 2: Model. <b style={{color:lessonColors.child}}>g</b> is brown-red like its graph; <b style={{color:lessonColors.k}}>k</b> is green like its slider.</Pencil><p>Move the green k slider and watch g move.</p><button className="ffg-primary" type="button" onClick={()=>setRevealed(3)}>Reveal your values and equation →</button></>}
       {revealed===3&&<><p>“Your values” puts the slider&apos;s k into the model.</p><p>“Equation” replaces <Formula>{String.raw`\textcolor{${lessonColors.parent}}{f(x)}`}</Formula> with the parent rule. The green number always matches k.</p><p>Tap a point on f, then move the slider: its partner point on g moves with it.</p><button className="ffg-primary" type="button" onClick={()=>{setK(0);goStep('pair')}}>Get your questions →</button></>}
      </div>
      :step==='pair'?<>{passed.length?<div className="a2l-card"><h2>✓ Both correct on the first try!</h2><p className="a2l-prompt">{`Your numbers: k = ${minusSign(passed[0])} and k = ${minusSign(passed[1])}.`}</p><button className="ffg-primary" type="button" onClick={()=>{setPaper(0);goStep('paper')}}>Draw them on your guide →</button></div>
       :<><p className="a2l-note">{`Set ${sets}: get both questions right on the first try. Write each value and equation in Questions 1 and 2 of your guide.`}</p><QuestionCards questions={pair} answers={pairAnswers} onAnswer={answerPair} index={pairIndex} setIndex={setPairIndex} kValue={k}/></>}</>
      :step==='paper'?<div className="a2l-card"><h2>On your guide</h2><p className="a2l-card-count">{`Step ${paper+1} of ${paperSteps.length}`}</p><Pencil>{paperSteps[paper]}</Pencil><div className="a2l-nav"><button type="button" disabled={paper===0} onClick={()=>setPaper(paper-1)}>← Back</button>{paper<paperSteps.length-1?<button className="ffg-primary" type="button" onClick={()=>setPaper(paper+1)}>Next →</button>:<button className="ffg-primary" type="button" onClick={()=>goStep('speed')}>Speed round →</button>}</div></div>
      :step==='closing'?<>{closingDone?<div className="a2l-card"><h2>Conclusions complete</h2><p className="a2l-prompt">{`First try: ${closingFirst}/${closing.length}`}</p><button className="ffg-primary" type="button" onClick={()=>goStep('summary')}>Summary →</button></div>:<QuestionCards questions={closing} answers={closingAnswers} onAnswer={answerClosing} index={closingIndex} setIndex={setClosingIndex}/>}</>
      :step==='summary'?<div className="a2l-card"><h2>Section 1 summary</h2><Pencil>Complete the Section 1 summary on your guide: what k does, and the blanks for k &gt; 0 and k &lt; 0.</Pencil><Pencil>Do the two notation practice problems in the summary box.</Pencil><button className="ffg-primary" type="button" onClick={()=>{setFinishedAt(Date.now());setSaved(false);setScene('checkpoint')}}>Go to the checkpoint →</button><button type="button" onClick={()=>{setClosingRound(r=>r+1);setClosingAnswers({});setClosingIndex(0);goStep('closing')}}>Practice new conclusion questions</button></div>
      :null}
     </section>
     {step==='pair'&&<div className="a2l-badge-row"><span>Your leaderboard badge:</span><BadgeChip badge={badge}/></div>}
    </section>
   </section>}
   {splash&&<div className="a2l-splash" role="dialog" aria-modal="true" aria-labelledby="a2l-splash-title"><div className="a2l-card"><h2 id="a2l-splash-title">Both on the first try</h2><p>You found the right answers, but to move on you must get both questions right on the first try.</p><Pencil>Here is a fresh set. Change the numbers in Questions 1 and 2 on your guide.</Pencil><button className="ffg-primary" type="button" onClick={freshSet}>New questions →</button></div></div>}
  </>}
 </main>
}
