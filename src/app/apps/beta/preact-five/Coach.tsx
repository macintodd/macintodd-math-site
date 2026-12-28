'use client'
import {useState,type ReactNode} from 'react'
import {Math as Formula} from '@/components/Math'
import type {LabQuestion} from '@/lib/preact-five'
import {desmosPreset,desmosTip,graphHighlight,probabilityCounts} from '@/lib/preact-five-explain'
import {Basketball,BlueStar,GoldStar} from '../act-review/ActMarks'
import {goldSeconds,maxSeconds} from '../act-review/hoop45'

/* Student-facing coaching pieces for PreACT Skills 1–5 (teacher, Dec 28 2026). Teacher rule: these students do not read
   dependably, so every screen carries one big idea, few words, color, and the action button right there. */
type Show=(s:string)=>string
function Rich({value,show}:{value:string;show:Show}){return <>{show(value).split('$').map((s,i)=>i%2?<Formula key={i}>{s}</Formula>:<span key={i}>{s}</span>)}</>}

/** Explain tab: big verdict, the answer, numbered steps, the graph/Desmos pointer. */
export function ExplainPanel({q,topic,checked,right,streak,gained,show,onDesmos}:{q:LabQuestion;topic:number;checked:boolean;right:boolean;streak:number;gained:number;show:Show;onDesmos:()=>void}){
 if(!checked)return <div className="pe-empty"><span aria-hidden="true">💡</span><p>{show('Check an answer. The explanation shows up here.')}</p></div>
 const hl=graphHighlight(q),desmos=desmosPreset(q,topic),prob=topic===1?probabilityCounts(q):null,letter='ABCD'[q.answer]
 const cheer=gained?`+${gained} ${show('seconds!')}`:streak>=3?show('Gold star!'):streak===2?show('2 in a row. One more for gold!'):show('1 in a row. Keep going!')
 return <div className={`pe-explain ${right?'pe-right':'pe-miss'}`}>
  <p className="pe-verdict">{right?show('CORRECT!'):show('NOT THIS TIME')}</p>
  {right?<p className="pe-cheer">{cheer}</p>:<p className="pe-answer"><span>{show('The answer is')}</span> <b className="pe-letter" data-no-translate>{letter}</b> <span className="pe-answer-value"><Formula>{q.choices[q.answer]}</Formula></span></p>}
  {hl&&<p className="pe-look"><span aria-hidden="true">👈</span> {show('Look at the orange marks on the graph.')}</p>}
  {prob&&<div className="pe-fraction" aria-label={`${prob.favorable} / ${prob.total}`}><div><b data-no-translate>{prob.favorable}</b><small>{show('ones you want')}</small></div><hr/><div><b data-no-translate>{prob.total}</b><small>{show('total')}</small></div></div>}
  <h3 className="pe-how">{show(right?'Why it works':'How to find it')}</h3>
  <ol className="pe-steps">{q.solution.map((line,i)=><li key={i}><span><Rich value={line} show={show}/></span></li>)}</ol>
  {desmos&&<div className="pe-desmos"><p>{show(desmosTip(topic))}</p><ol>{desmos.lines.map((l,i)=><li key={i}><Formula>{l}</Formula></li>)}</ol><button type="button" className="act-btn act-btn-court act-btn-big" onClick={onDesmos}>{show('See it in Desmos')}</button></div>}
 </div>
}

/** Big overlay when a gold star is earned: 45 s locked in, then Shoot now or Earn more time. */
export function GoldSplash({show,onShoot,onMore}:{show:Show;onShoot:()=>void;onMore:()=>void}){
 return <div className="pe-overlay" role="dialog" aria-modal="true" aria-labelledby="pe-gold-title"><div className="pe-card pe-gold">
  <GoldStar/>
  <h2 id="pe-gold-title">{show('GOLD STAR!')}</h2>
  <p className="pe-big"><b data-no-translate>{goldSeconds}</b> {show('seconds of shooting time is locked in.')}</p>
  <p>{show('Each of the next questions adds 5 seconds if answered correctly, with a bonus for consecutive correct answers.')}</p>
  <p className="pe-small">{show('Up to')} <b data-no-translate>1:15</b>. {show('Press Shoot now any time.')}</p>
  <div className="pe-actions"><button type="button" className="act-btn act-btn-court act-btn-big" onClick={onShoot}>{show('Shoot now')} ({goldSeconds} s)</button><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onMore}>{show('Earn more time')}</button></div>
 </div></div>
}

/** Warning when Next skill is pressed before the gold star. */
export function LeaveWarning({run,show,onBack,onLeave}:{run:number;show:Show;onBack:()=>void;onLeave:()=>void}){
 return <div className="pe-overlay" role="alertdialog" aria-modal="true" aria-labelledby="pe-leave-title"><div className="pe-card pe-warn">
  <p className="pe-stars" aria-hidden="true">{[0,1,2].map(k=><BlueStar key={k} on={run>k}/>)}</p>
  <h2 id="pe-leave-title">{show('You have only')} <b data-no-translate>{run}</b> {show('in a row.')}</h2>
  <p className="pe-big">{show('You need 3 in a row for shooting time.')}</p>
  <div className="pe-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onBack}>{show('Go back')}</button><button type="button" className="act-btn act-btn-big" onClick={onLeave}>{show('Next skill')}</button></div>
 </div></div>
}

/** How Hoop Shot works. practice: last slide offers a 20-second practice round (first time in the widget). */
export function HoopTutorial({show,practice,onPractice,onDone}:{show:Show;practice:boolean;onPractice:()=>void;onDone:()=>void}){
 const [step,setStep]=useState(0)
 const slides:ReactNode[]=[
  <><p className="pe-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/> <span>→</span> <GoldStar/></p><h2>{show('Get 3 in a row correct on any skill…')}</h2></>,
  <><p className="pe-huge"><Basketball/> <b data-no-translate>{goldSeconds}</b><small>{show('seconds')}</small></p><h2>{show('…and earn 45 seconds to score as many points as you can!')}</h2></>,
  <><p className="pe-huge"><b data-no-translate>+5</b><small>{show('seconds')}</small></p><h2>{show('Want more time? Each extra correct answer adds 5 seconds, plus a bonus for answers in a row.')}</h2><p className="pe-small">{show('Up to')} <b data-no-translate>{Math.floor(maxSeconds/60)}:{String(maxSeconds%60).padStart(2,'0')}</b>. {show('Press Shoot now any time.')}</p></>,
  <><h2>{show('How to shoot')}</h2><ol className="pe-how-shoot"><li><b>1</b> {show('Tap the floor to place the ball. Farther out = more points.')}</li><li><b>2</b> {show('Tap where you want the top of the arc.')}</li></ol></>,
 ]
 const last=step===slides.length-1
 return <div className={`pe-overlay ${practice?"pe-tutorial":""}`} role="dialog" aria-modal="true" aria-label={show("How Hoop Shot works")}><div className="pe-card">
  <p className="pe-kicker"><Basketball/> {show('Hoop Shot')} · <span data-no-translate>{step+1}/{slides.length}</span></p>
  {slides[step]}
  <div className="pe-actions">
   {!last&&<button type="button" className="act-btn act-btn-court act-btn-big" onClick={()=>setStep(step+1)}>{show('Next')}</button>}
   {last&&practice&&<button type="button" className="act-btn act-btn-court act-btn-big" onClick={onPractice}>{show('Try it: 20 practice seconds')}</button>}
   {last&&<button type="button" className={`act-btn act-btn-big ${practice?'':'act-btn-go'}`} onClick={onDone}>{show(practice?'Skip practice':'Got it')}</button>}
   {!last&&<button type="button" className="act-link" onClick={onDone}>{show('Skip')}</button>}
  </div>
 </div></div>
}
