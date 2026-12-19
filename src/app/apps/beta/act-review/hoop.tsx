'use client'
import type {ReactNode} from 'react'
import {Basketball} from './ActMarks'

/* Shooting time for the ACT review widgets (teacher rules, December 19, 2026).
   Each correct answer in a row banks 20 s on that skill (the blue stars). Three in a row (gold star) unlocks 60 s of open
   shooting in Hoop Shot: make as many as you can, no shot clock. The student may Shoot now or Go for bonus: a 4th and 5th
   correct in a row add 5 s each (up to 70 s). A miss before gold resets the bank with the streak; a miss during the bonus
   keeps the time already earned. Shooting points are never part of the grade. */
export const secondsPerStar=20,goldSeconds=60,bonusSeconds=5,maxBonus=2
export type HoopTopic={hoop?:'ready'|'used';hoopBonus?:number;hoopBonusOver?:boolean}
/** One finished shooting round, kept for the report and the mirrored display. */
export type HoopRound={skill:number;seconds:number;made:number;points:number;attempts:number}
/** The round now on the court (null between rounds). made/points update live after every shot. */
export type HoopLive={skill:number;seconds:number;made:number;points:number;left:number}|null

export const hoopSeconds=(t:HoopTopic)=>goldSeconds+bonusSeconds*Math.min(maxBonus,t.hoopBonus??0)

/** Hoop changes after a checked answer. autoShoot: the bonus is full, so the round starts right away. */
export function hoopAfterCheck(t:HoopTopic,right:boolean,newGold:boolean):{patch:HoopTopic;autoShoot:boolean}{
 if(newGold)return {patch:{hoop:'ready',hoopBonus:0,hoopBonusOver:false},autoShoot:false}
 if(t.hoop!=='ready'||t.hoopBonusOver)return {patch:{},autoShoot:false}
 if(!right)return {patch:{hoopBonusOver:true},autoShoot:false}
 const hoopBonus=Math.min(maxBonus,(t.hoopBonus??0)+1)
 return {patch:{hoopBonus,hoopBonusOver:hoopBonus>=maxBonus},autoShoot:hoopBonus>=maxBonus}
}

/** Seconds banked on a skill, shown beside its stars: "40 s", or "65 s ready" once gold is reached. */
export function bankLabel(t:HoopTopic&{streak:number;best:number}):string{
 if(t.hoop==='ready')return `${hoopSeconds(t)} s ready`
 if(t.hoop==='used'||t.best>=3)return ''
 return `${Math.min(3,t.streak)*secondsPerStar} s`
}

/** Saves from before these rules: a gold skill with no hoop state gets its 60 s, and a round cut off by a reload is given back. */
export function normalizeHoop<T extends HoopTopic&{best:number}>(topics:Record<number,T>,live:HoopLive|undefined):Record<number,T>{
 return Object.fromEntries(Object.entries(topics).map(([i,t])=>[i,{...t,hoop:t.hoop??(t.best>=3?'ready':undefined),...(live&&live.skill===Number(i)?{hoop:'ready' as const}:{})}]))
}

/** Card under the feedback once a skill's shooting time is ready. */
export function HoopCard({topic,show,onShoot,onBonus}:{topic:HoopTopic;show:(s:string)=>ReactNode;onShoot:()=>void;onBonus:()=>void}){
 if(topic.hoop!=='ready')return null
 const secs=hoopSeconds(topic),bonus=topic.hoopBonus??0,canBonus=!topic.hoopBonusOver&&bonus<maxBonus
 return <section className="act-hoop-card" aria-live="polite">
  <Basketball/>
  <div><strong>{show(bonus?`Bonus! ${secs} seconds of shooting.`:'60 seconds of shooting earned!')}</strong>
   <p>{show(canBonus?(bonus?'One more correct in a row adds 5 more seconds (up to 70).':'Shoot now, or go for a bonus: each correct answer in a row adds 5 seconds, up to 70.'):topic.hoopBonusOver&&bonus<maxBonus?'The bonus run ended. You keep the time you earned.':'Maximum bonus. Time to shoot!')}</p></div>
  <div className="act-hoop-actions"><button type="button" className="act-btn act-btn-court" onClick={onShoot}>{show('Shoot now')}</button>{canBonus&&<button type="button" className="act-btn" onClick={onBonus}>{show('Go for bonus')}</button>}</div>
 </section>
}
