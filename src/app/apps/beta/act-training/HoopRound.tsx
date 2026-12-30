'use client'
import {useEffect,useRef,useState} from 'react'
/** A timed free-shooting Hoop Shot round (no shot clock, unlimited balls) shown as a full-width panel.
 *  Uses the embedded game's postMessage hooks: 'hoopshot-practice' {on} and 'hoopshot-reset' in, 'hoopshot-result' out.
 *  Nothing is saved or uploaded. The left column is reserved for class live scores (team league, not built yet). */
export default function HoopRound({seconds,title,help,onDone,onLeft,show}:{/** Told every 2 seconds how much time is left, so a page can keep a student from starting the round over. */onLeft?:(seconds:number)=>void;seconds:number;title:string;help:string;onDone:()=>void;show:(s:string)=>string}){
 const frame=useRef<HTMLIFrameElement>(null),[ready,setReady]=useState(false),[endAt,setEndAt]=useState(0),[now,setNow]=useState(0),[score,setScore]=useState({pts:0,made:0,att:0})
 const send=(msg:object)=>frame.current?.contentWindow?.postMessage(msg,window.location.origin)
 useEffect(()=>{function on(e:MessageEvent){if(e.source!==frame.current?.contentWindow)return;const d=e.data as {type?:string;made?:boolean;total?:number}
   if(d?.type==='hoopshot-ready'){setReady(true)}
   if(d?.type==='hoopshot-result')setScore(s=>({pts:d.total??s.pts,made:s.made+Number(!!d.made),att:s.att+1}))}
  window.addEventListener('message',on);return()=>window.removeEventListener('message',on)},[])
 useEffect(()=>{if(!ready||endAt)return;send({type:'hoopshot-reset'});send({type:'hoopshot-practice',on:true});const at=Date.now()+seconds*1000;queueMicrotask(()=>{setEndAt(at);setNow(Date.now())})},[ready,endAt,seconds])
 const left=endAt?Math.max(0,Math.ceil((endAt-now)/1000)):seconds,over=endAt>0&&left<=0
 useEffect(()=>{if(!endAt||over)return;const id=window.setInterval(()=>setNow(Date.now()),250);return()=>window.clearInterval(id)},[endAt,over])
 useEffect(()=>{if(over)send({type:'hoopshot-practice',on:false})},[over])
 const mark=over?0:Math.ceil(left/2)*2,told=useRef(mark)
 useEffect(()=>{if(endAt&&told.current!==mark){told.current=mark;onLeft?.(mark)}},[endAt,mark,onLeft])
 return <section className="acthoop" aria-label={show(title)}>
  <header className="acthoop-head"><h2>{show(title)}</h2><p>{show(help)}</p><span className={`acthoop-clock ${left<=10&&!over?'acthoop-low':''}`} role="timer" aria-live="off">{`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`}</span>{!over&&<button type="button" className="act-btn" onClick={()=>{send({type:'hoopshot-practice',on:false});onDone()}}>{show('Skip shooting')}</button>}</header>
  <div className="acthoop-body">
   <aside className="acthoop-live" aria-label={show('Live scores')}><h3>{show('Live scores')}</h3><ol><li className="acthoop-me"><b>{show('You')}</b><span data-no-translate>{score.pts}</span></li></ol><p className="act-muted"><b data-no-translate>{score.made}</b> {show('makes')} · <b data-no-translate>{score.att}</b> {show('shots')}</p><p className="acthoop-soon">{show('Class live scores turn on with the team league.')}</p></aside>
   <div className="acthoop-game"><iframe ref={frame} src="/games/hoop-shot/index.html?embed=1" title="Hoop Shot" allow="autoplay"/>
    {over&&<div className="acthoop-over" role="status"><strong>{show('Time! Nice shooting.')}</strong><p><b data-no-translate>{score.pts}</b> {show('points')} · <b data-no-translate>{score.made}</b> {show('makes')}</p>
     <div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onDone}>{show('Next')}</button></div></div>}
   </div>
  </div>
 </section>
}
/** One minute, never refilled: left = the seconds this student still has (saved with the lesson). A round that is under way
 *  stays on screen until Next; opened again with no time left it only says so. */
export function HoopOnce({left,onLeft,onDone,used,next,title,help,show}:{left:number;onLeft:(seconds:number)=>void;onDone:()=>void;used:string;next:string;title:string;help:string;show:(s:string)=>string}){
 const [seconds]=useState(left)
 if(seconds>0)return <HoopRound seconds={seconds} title={title} help={help} show={show} onLeft={onLeft} onDone={onDone}/>
 return <section className="act-paper actl-card"><h2>{show(used)}</h2><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onDone}>{show(next)}</button></section>
}
