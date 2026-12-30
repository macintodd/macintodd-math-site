'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {boardDay,boardRows,connectPreactBoard,personKey,type PreactBoardBackend,type PreactBoardEntry} from '@/lib/preact-board'

/** Live scoreboard for a PreACT lab (teacher request, December 28, 2026). Two boards: math score (shot seconds earned,
 *  then number correct) and shooting points (then shots made). Shown in the Hoop Shot tab whenever nobody is shooting. */
export type MyScore={first:string;last:string;name:string;hour:string;correct:number;seconds:number;points:number;made:number;code?:string;gold?:number;of?:number}

/** Connects, sends this student's scores when they change, and watches the board. Off for a mirrored display. */
export function usePreactBoard(widget:string,me:MyScore|null,session:number,off=false){
 const [entries,setEntries]=useState<Record<string,PreactBoardEntry>>({}),[status,setStatus]=useState<'connecting'|'live'|'offline'>('connecting')
 const backend=useRef<PreactBoardBackend|null>(null),last=useRef('')
 useEffect(()=>{
  if(off)return
  let stop=()=>{},live=true
  connectPreactBoard().then(b=>{if(!live)return;backend.current=b;setStatus('live');stop=b.watch(widget,setEntries)}).catch(()=>live&&setStatus('offline'))
  return()=>{live=false;stop()}
 },[widget,off])
 const sig=me?[me.name,me.hour,me.correct,me.seconds,me.points,me.made,me.gold,session].join('|'):''
 useEffect(()=>{
  const b=backend.current
  if(off||!b||!me||!me.name||!session||status!=='live'||sig===last.current)return
  last.current=sig
  const now=b.now()
  const id=`${b.uid.slice(0,16)}-${session.toString(36)}`
  b.save(widget,id,{uid:b.uid,name:me.name,hour:me.hour.slice(0,12),correct:me.correct,seconds:me.seconds,points:me.points,made:me.made,day:boardDay(now),updatedAt:now}).catch(()=>setStatus('offline'))
  // With a student code, the same numbers also go to the teacher's report (never shown on the public board)
  if(me.code&&b.saveProgress)b.saveProgress(me.code,widget,id,{uid:b.uid,gold:me.gold??0,of:me.of??0,correct:me.correct,seconds:me.seconds,points:me.points,made:me.made,day:boardDay(now),updatedAt:now}).catch(()=>{})
 // eslint-disable-next-line react-hooks/exhaustive-deps -- sig holds every value that matters
 },[sig,status,off,widget,session])
 return {entries,status}
}

/** "Cosmic Panda" → ["Cosmic", "Panda"]: first word on line 1, the rest on line 2. */
const nameLines=(name:string)=>{const i=name.indexOf(' ');return i<0?[name]:[name.slice(0,i),name.slice(i+1)]}

export function Scoreboard({entries,status,mine,show,title,note='Math score = shot seconds earned. Get 3 in a row to earn shooting time.'}:{entries:Record<string,PreactBoardEntry>;status:'connecting'|'live'|'offline';mine?:{name:string;hour:string};show:(s:string)=>ReactNode;title?:ReactNode;note?:string}){
 const [range,setRange]=useState<'today'|'all'>('today')
 const [today]=useState(()=>boardDay(Date.now()))
 const opts={day:range==='today'?today:undefined,mine:mine?personKey(mine.name,mine.hour):undefined}
 const math=boardRows(entries,'math',opts),shots=boardRows(entries,'shooting',opts)
 const board=(heading:string,unit:string,detail:string,rows:typeof math)=><div className="sb-board">
  <h4>{show(heading)}</h4>
  {rows.length?<ol>{rows.map((r,i)=><li key={r.key} className={r.mine?'sb-mine':''}><span className="sb-rank">{i+1}</span><span className="sb-name" data-no-translate>{nameLines(r.name).map((w,k)=><span key={k}>{w}</span>)}</span><b className="sb-value" data-no-translate>{r.value}<small>{unit}</small></b><span className="sb-detail" data-no-translate>{r.detail} {show(detail)}</span></li>)}</ol>
   :<p className="sb-empty">{status==='offline'?show('The scoreboard is offline.'):status==='connecting'?show('Loading…'):show('No scores yet. Be the first!')}</p>}
 </div>
 return <section className="sb" aria-label="Scoreboard">
  <div className="sb-head"><h3>{title??show('Scoreboard')}</h3>{status==='live'&&<span className="sb-live">● {show('LIVE')}</span>}
   <div className="sb-range" role="group" aria-label="Scoreboard time range"><button type="button" aria-pressed={range==='today'} onClick={()=>setRange('today')}>{show('Today')}</button><button type="button" aria-pressed={range==='all'} onClick={()=>setRange('all')}>{show('All time')}</button></div></div>
  <div className="sb-boards">{board('Math score','s','correct',math)}{board('Shooting points','pts','made',shots)}</div>
  <p className="sb-note">{show(note)}</p>
 </section>
}
