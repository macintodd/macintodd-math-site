'use client'
import type {ReactNode} from 'react'
import {Basketball} from './ActMarks'

/* Shooting time, teacher rules of December 28, 2026 (PreACT Skills 1–5 first; the other labs move over once approved).
   A gold star (3 correct in a row) locks in 45 s of shooting. The bonus round is optional and lasts until 3 more correct
   answers: each correct adds 5 s plus a streak bonus equal to the current run when the run is 2 or more. The gold run
   carries on (4th in a row +5+4, 5th +5+5, 6th +5+6, so 45 + 9 + 10 + 11 = 75 s at most). A miss keeps the time earned
   and restarts the run (next correct +5, then +5+2, then +5+3). "Shoot now" works at any time; after the 3rd extra
   correct the round starts on its own. Shooting points are never part of the grade; the seconds earned are the math score. */
export const goldSeconds=45,perCorrect=5,extraCorrect=3,maxSeconds=75
export type Hoop45Topic={hoop?:'ready'|'used';hoopSecs?:number;hoopExtra?:number;hoopRun?:number;hoopEarned?:number}

export const hoopSeconds=(t:Hoop45Topic)=>t.hoopSecs??goldSeconds

/** Seconds a correct answer adds in the bonus round, given the run length after that answer. */
export const bonusFor=(run:number)=>perCorrect+(run>=2?run:0)

/** Hoop changes after a checked answer. autoShoot: the third extra correct answer was just made. gained: seconds added now. */
export function hoopAfterCheck(t:Hoop45Topic,right:boolean,newGold:boolean):{patch:Hoop45Topic;autoShoot:boolean;gained:number}{
 if(newGold)return {patch:{hoop:'ready',hoopSecs:goldSeconds,hoopExtra:0,hoopRun:3,hoopEarned:goldSeconds},autoShoot:false,gained:goldSeconds}
 if(t.hoop!=='ready'||(t.hoopExtra??0)>=extraCorrect)return {patch:{},autoShoot:false,gained:0}
 if(!right)return {patch:{hoopRun:0},autoShoot:false,gained:0}
 const run=(t.hoopRun??0)+1,gained=bonusFor(run),hoopSecs=Math.min(maxSeconds,hoopSeconds(t)+gained),hoopExtra=(t.hoopExtra??0)+1
 return {patch:{hoopRun:run,hoopSecs,hoopExtra,hoopEarned:hoopSecs},autoShoot:hoopExtra>=extraCorrect,gained}
}

/** Saves from the December 19 rules (60 s + 5 s bonuses): an unused shot becomes a fresh 45 s gold shot. */
export function normalizeHoop45<T extends Hoop45Topic&{best:number;hoopBonus?:number}>(topics:Record<number,T>,liveSkill:number|null):Record<number,T>{
 return Object.fromEntries(Object.entries(topics).map(([i,t])=>{
  let hoop=t.hoop??(t.best>=3?'ready':undefined)
  if(liveSkill===Number(i))hoop='ready'
  const old=t.hoopSecs===undefined&&hoop==='ready'
  return [i,{...t,hoop,...(old?{hoopSecs:goldSeconds,hoopExtra:0,hoopRun:3}:{}),...(hoop&&t.hoopEarned===undefined?{hoopEarned:t.hoopSecs??goldSeconds}:{})}]
 }))
}

/** Total shot seconds earned across skills: the math score (decided Dec 28). */
export const secondsEarned=(topics:Hoop45Topic[])=>topics.reduce((n,t)=>n+(t.hoopEarned??0),0)

/** Bonus-round strip under the question: big seconds, three dots for the extra correct answers, Shoot now. */
export function HoopStrip({topic,show,onShoot}:{topic:Hoop45Topic;show:(s:string)=>ReactNode;onShoot:()=>void}){
 if(topic.hoop!=='ready')return null
 const secs=hoopSeconds(topic),extra=topic.hoopExtra??0
 return <section className="hoop45-strip" aria-live="polite">
  <Basketball/>
  <div className="hoop45-clock"><strong data-no-translate>{secs}</strong><span>{show('seconds')}</span></div>
  <div className="hoop45-more"><b>{show(extra>=extraCorrect?'Maximum time. Time to shoot!':'Earn more time: answer correctly')}</b>
   <span className="hoop45-dots" aria-label={`${extra} / ${extraCorrect}`}>{Array.from({length:extraCorrect},(_,i)=><i key={i} className={i<extra?'on':''}>+</i>)}</span></div>
  <button type="button" className="act-btn act-btn-court act-btn-big" onClick={onShoot}>{show('Shoot now')}</button>
 </section>
}
