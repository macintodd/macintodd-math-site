'use client'
import {useEffect,useState} from 'react'
import {useRouter} from 'next/navigation'
import {makeRoomCode,roomCode,teacherTrainingRoom,validRoom,type RosterRow} from '@/lib/act-training-room'
import TankLesson,{freshLesson} from '../TankLesson'

export default function Teacher(){
 const router=useRouter()
 const [api,setApi]=useState<Awaited<ReturnType<typeof teacherTrainingRoom>>|null>(null),[busy,setBusy]=useState(false)
 const [code,setCode]=useState(''),[input,setInput]=useState(''),[word,setWord]=useState(''),[roster,setRoster]=useState<RosterRow[]>([])
 const [view,setView]=useState<'teach'|'roster'>('teach'),[message,setMessage]=useState(''),[now,setNow]=useState(0),[lesson,setLesson]=useState(freshLesson)
 useEffect(()=>{
  if(!api||!code)return
  const stop=api.watch(code,setRoster,()=>setMessage('Could not open that room. Use the same teacher account and check the code.'))
  const timer=window.setInterval(()=>setNow(Date.now()),5000)
  return()=>{stop();window.clearInterval(timer)}
 },[api,code])
 async function action(fn:()=>Promise<void>){setBusy(true);setMessage('');try{await fn()}catch(e){setMessage(e instanceof Error?e.message:'Connection failed.')}finally{setBusy(false)}}
 return <main className="act-app day1-teacher">
  <h1>ACT Training Day 1 · Linear Equations in Context</h1>
  <details><summary>About this lesson</summary><p>Use the tank demo to connect the starting amount, the rate, and the equation. Open Quick Practice when the class is ready. The student court opens after a passing set and a streak of three.</p></details>
  <div className="day1-buttons">
   {!api?<button className="act-btn" type="button" disabled={busy} onClick={()=>void action(async()=>setApi(await teacherTrainingRoom()))}>Sign in as teacher</button>:!code?<><button className="act-btn act-btn-go" type="button" disabled={busy} onClick={()=>void action(async()=>{setNow(Date.now());setCode(await api.create())})}>Open class room</button><form onSubmit={e=>{e.preventDefault();if(validRoom(roomCode(input))){setNow(Date.now());setRoster([]);setCode(roomCode(input));setView('roster')}}}><label>Room on another device <input value={input} onChange={e=>setInput(e.target.value)} maxLength={8}/></label><button className="act-btn" type="submit">Connect</button></form></>:<>
    <button className="act-btn" type="button" onClick={()=>setView('teach')}>Teach</button>
    <button className="act-btn" type="button" onClick={()=>setView('roster')}>Show students and slides</button>
    <button className="act-btn act-btn-go" type="button" disabled={busy} onClick={()=>void action(async()=>{const next=word||makeRoomCode();await api.openPractice(code,next);setWord(next)})}>Skill Practice</button>
    <button className="act-btn" type="button" disabled={busy} onClick={()=>{if(window.confirm('Close this room and clear its live roster and scores?'))void action(async()=>{await api.close(code);setCode('');setWord('');setRoster([]);setView('teach')})}}>Close room</button>
   </>}
  </div>
  {code&&<p>Student room code <strong className="day1-share-code">{code}</strong></p>}
  {word&&<p>Quick Practice code <strong className="day1-share-code">{word}</strong></p>}
  {message&&<p role="alert">{message}</p>}
  {view==='roster'?<section className="act-paper day1-questions"><h2>Students online</h2><table><thead><tr><th>Name</th><th>Slide</th></tr></thead><tbody>{roster.filter(r=>now-r.seen<35000).sort((a,b)=>a.name.localeCompare(b.name)).map((r,i)=><tr key={i}><td>{r.name}</td><td>{r.slide}</td></tr>)}</tbody></table></section>:
   <TankLesson teacher progress={lesson} setProgress={setLesson} seed={32} show={s=>s} toPractice={()=>{router.push('/apps/beta/act-training-1')}}/>}
 </main>
}
