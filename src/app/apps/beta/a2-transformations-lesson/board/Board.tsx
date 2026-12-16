'use client'
import {useEffect,useState} from 'react'
import {allTimeRecords,connectBoard,currentRows,ordinalHour,schoolYearLabel,schoolYearStart,sectionLabels,type BoardEntry} from '@/lib/a2-lesson-board'
import BadgeMark from '../BadgeMark'
import {headlineTitle,sectionOrder} from '@/lib/a2-lesson'
import GoWordPanel from '../GoWordPanel'

/** Projector board: live rows in green, finished in red for 20 minutes, sorted by points as scores arrive. Badges only, never names. */
export default function Board(){
 const [entries,setEntries]=useState<Record<string,BoardEntry>>({}),[now,setNow]=useState(0),[hour,setHour]=useState(''),[widget,setWidget]=useState(''),[status,setStatus]=useState('Connecting…'),[span,setSpan]=useState<'year'|'all'>('year')
 useEffect(()=>{let stop=()=>{};connectBoard().then(b=>{setStatus('');stop=b.watch(setEntries)}).catch(()=>setStatus('Could not reach the leaderboard. Check the network, then reload.'));return()=>stop()},[])
 useEffect(()=>{const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,5000);return()=>clearInterval(timer)},[])
 // The combined label a (before the r/s rules were published) shows under both Reflections and Stretches
 const shown=Object.fromEntries(Object.entries(entries).filter(([,e])=>(!hour||e.hour===hour)&&(!widget||e.section===widget||e.section==='a'&&(widget==='r'||widget==='s'))))
 // Records: this school year (from August 1) or every round ever saved
 const since=span==='year'&&now?schoolYearStart(now):0,yearName=now?schoolYearLabel(now):''
 const rows=now?currentRows(shown,now):[],topPoints=allTimeRecords(shown,'points',5,since),topStreak=allTimeRecords(shown,'best',5,since)
 const Badge=({e,hour}:{e:BoardEntry;hour?:boolean})=><BadgeMark badge={e} suffix={hour?ordinalHour(e.hour):undefined}/>
 const recordTitle=span==='year'?`${yearName} school year`:'All time'
 return <main className="a2l-board">
  <header><h1>Speed-round leaderboard</h1><p>A2 Transformations Lesson · find your badge. <span className="a2l-live-key">Green = playing</span> <span className="a2l-done-key">Red = finished</span></p>
   <label>Class hour<select value={hour} onChange={e=>setHour(e.target.value)}><option value="">All hours</option>{Array.from({length:8},(_,i)=><option key={i+1} value={String(i+1)}>{i+1}</option>)}</select></label>
   <label>Widget<select value={widget} onChange={e=>setWidget(e.target.value)}><option value="">All widgets</option>{sectionOrder.map(sec=><option key={sec} value={sec}>{headlineTitle(sec)}</option>)}<option value="c">5. Transformation Sprint</option><option value="v">6. Speed Review</option><option value="t">7. Tower Climb</option><option value="p">8. Tower Climb · AP Precalc</option></select></label></header>
  <details className="a2l-board-go"><summary>Go word</summary><GoWordPanel compact/></details>
  {status&&<p role="status">{status}</p>}
  <section><h2>Now</h2>{rows.length?<ol className="a2l-ladder">{rows.map((r,i)=><li key={r.id} className={r.live?'a2l-live':'a2l-finished'}><b className="a2l-rank">{i+1}</b><Badge e={r}/><span className="a2l-pts">{r.points} <small>pts</small></span><span className="a2l-streak">best streak {r.best}</span><span className="a2l-hour">{`${sectionLabels[r.section]??r.section} · hour ${r.hour}`}</span></li>)}</ol>:<p>No speed rounds in the last 20 minutes.</p>}</section>
  <section className="a2l-records-wrap"><div className="a2l-span" role="group" aria-label="Records period"><button type="button" aria-pressed={span==='year'} onClick={()=>setSpan('year')}>This school year</button><button type="button" aria-pressed={span==='all'} onClick={()=>setSpan('all')}>All time</button></div>
   <div className="a2l-records"><div><h2>{`${recordTitle} · points`}</h2>{topPoints.length?<ol>{topPoints.map(r=><li key={r.id}><Badge e={r} hour/> <b>{r.points}</b> pts</li>)}</ol>:<p>No rounds yet.</p>}</div><div><h2>{`${recordTitle} · best streak`}</h2>{topStreak.length?<ol>{topStreak.map(r=><li key={r.id}><Badge e={r} hour/> <b>{r.best}</b> in a row</li>)}</ol>:<p>No rounds yet.</p>}</div></div></section>
 </main>
}
