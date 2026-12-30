'use client'
import {useEffect,useRef} from 'react'
import {boardDay,connectPreactBoard} from '@/lib/preact-board'
import {skillStats,type SkillTry} from '@/lib/act-skills'

/** Sends tries, misses and hints by problem type for the teacher's "Analyze data" (teacher request, December 29, 2026).
 *  Only with a student access code: teacher mode and "no access code" send nothing. The typed name never leaves the device.
 *  widget is the lab or test id; a group's id is <lab>_<problem type number> (src/lib/act-skills.ts). */
export function useSkillStats(widget:string,code:string|undefined,groups:readonly {id:string;tries:readonly SkillTry[]}[],session:number,off=false){
 const sent=useRef(''),stats=skillStats(groups),sig=code&&session&&!off&&Object.keys(stats).length?JSON.stringify([code,session,stats]):''
 useEffect(()=>{
  if(!sig||sig===sent.current)return
  let live=true
  const [who,started,s]=JSON.parse(sig) as [string,number,ReturnType<typeof skillStats>]
  void connectPreactBoard().then(async b=>{if(!live||!b.saveSkills)return;const now=b.now();await b.saveSkills(who,widget,`${b.uid.slice(0,16)}-${started.toString(36)}`,{uid:b.uid,day:boardDay(now),updatedAt:now,s});sent.current=sig}).catch(()=>{}) // offline: the next answer sends everything again
  return()=>{live=false}
 },[sig,widget])
}
