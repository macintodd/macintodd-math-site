'use client'
import {useEffect,useRef,useState} from 'react'
import {joinTrainingRoom,type CourtScore} from '@/lib/act-training-room'

type Room=Awaited<ReturnType<typeof joinTrainingRoom>>
export function useTrainingRoom(code:string,name:string,slide:string,enabled:boolean){
 const [room,setRoom]=useState<Room|null>(null),[scores,setScores]=useState<CourtScore[]>([]),[error,setError]=useState('')
 const [now,setNow]=useState(0),[online,setOnline]=useState<Room|null>(null)
 const court=useRef({active:false,score:0})
 useEffect(()=>{
  if(!enabled||!code)return
  let active=true
  const unavailable=()=>{if(active)setError('Live classroom connection is unavailable. You can keep working on the lesson.') }
  joinTrainingRoom(code).then(r=>{
   if(!active)return
   setRoom(r);setError('')
  }).catch(unavailable)
  return()=>{active=false;setRoom(null);setOnline(null);setScores([])}
 },[code,enabled])
 useEffect(()=>{
  if(!room||!name)return
  let active=true
  const send=()=>room.presence(name,slide).then(()=>{if(active)setOnline(room)}).catch(()=>{if(active)setError('Live attendance is unavailable.')})
  send()
  const t=window.setInterval(send,15000)
  return()=>{active=false;window.clearInterval(t)}
 },[room,name,slide])
 useEffect(()=>{
  if(!room||online!==room)return
  return room.watch(setScores,()=>setError('The live court feed is unavailable.'))
 },[room,online])
 useEffect(()=>{
  if(!room)return
  const tick=()=>{setNow(Date.now());if(court.current.active)room.score(true,court.current.score).catch(()=>{})}
  tick();const t=window.setInterval(tick,8000)
  return()=>{window.clearInterval(t);if(court.current.active){court.current.active=false;room.score(false,court.current.score).catch(()=>{})}}
 },[room])
 return {
  scores:scores.filter(s=>s.active&&now-s.seen<22000).sort((a,b)=>b.score-a.score),
  error,
  unlock:online===room?room?.unlock:undefined,
  onCourt:(active:boolean,score:number)=>{court.current={active,score};room?.score(active,score).catch(()=>{})},
 }
}
