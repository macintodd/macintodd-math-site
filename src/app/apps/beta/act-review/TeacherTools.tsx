'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import GoWordPanel from '../a2-transformations-lesson/GoWordPanel'
import {connectXp} from '@/lib/s1-extra-practice-store'

/* Teacher version of the ACT review widgets (teacher request, December 19, 2026).
   Sign in with Google: accounts marked as teachers in Firebase (extraPracticeTeachers, the same flag the Extra Practice
   teacher report uses) get extra buttons beside the i: a floating, movable, resizable scratch pad over the widget and the
   go words. Current scores wait for the league scoreboard. The sign-in lasts only while this tab is open. */
const flag='macintodd.actTeacher'

export function useTeacher(){
 const [teacher,setTeacher]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 // Only reconnect when this tab already signed in as a teacher, so students never load Firebase.
 useEffect(()=>{let live=true;try{if(sessionStorage.getItem(flag)!=='1')return}catch{return}
  connectXp().then(async b=>{const u=b.user();if(live&&u?.district&&await b.isTeacher(u.uid))setTeacher(true)}).catch(()=>{});return()=>{live=false}},[])
 async function signIn(){
  setBusy(true);setMessage('')
  try{const b=await connectXp(),u=await b.signIn(),ok=u.district&&await b.isTeacher(u.uid)
   if(ok){try{sessionStorage.setItem(flag,'1')}catch{}setTeacher(true)}else{await b.signOut();setMessage('That Google account is not set up as a teacher account.')}}
  catch(e){const code=(e as {code?:string})?.code??'';setMessage(code.includes('popup-closed')||code.includes('cancelled')?'Sign-in was closed before it finished.':code.includes('unauthorized-domain')?'Teacher sign-in works on macintodd.net. This address is not approved for Google sign-in.':code.includes('popup-blocked')?'The browser blocked the sign-in window. Allow pop-ups for this site and try again.':`Teacher sign-in did not work. Check the connection and try again.${code?` (${code})`:''}`)}
  setBusy(false)
 }
 async function signOut(){try{sessionStorage.removeItem(flag);await (await connectXp()).signOut()}catch{}setTeacher(false)}
 return {teacher,busy,message,signIn,signOut}
}

/** Buttons beside the i, plus the floating scratch pad and go-word window they open. */
export function TeacherBar({show,onSignOut}:{show:(s:string)=>ReactNode;onSignOut:()=>void}){
 const [pad,setPad]=useState(false),[go,setGo]=useState(false)
 return <>
  <div className="act-teacher-bar" role="toolbar" aria-label="Teacher tools">
   <button type="button" className="act-teacher-btn" aria-pressed={pad} onClick={()=>setPad(v=>!v)}>{show('Scratch pad')}</button>
   <button type="button" className="act-teacher-btn" aria-pressed={go} onClick={()=>setGo(v=>!v)}>{show('Go words')}</button>
   <button type="button" className="act-teacher-btn" disabled title="Coming with the league scoreboard">{show('Scores')}</button>
   <button type="button" className="act-teacher-btn act-teacher-out" onClick={onSignOut}>{show('Teacher sign out')}</button>
  </div>
  {pad&&<FloatingWindow title={show('Teacher scratch pad')} onClose={()=>setPad(false)} start={{x:60,y:120,w:560,h:420}}>{(w,h)=><TeacherPad width={w} height={h}/>}</FloatingWindow>}
  {go&&<FloatingWindow title={show('Go words')} onClose={()=>setGo(false)} start={{x:120,y:160,w:620,h:380}}>{()=><GoWordPanel compact/>}</FloatingWindow>}
 </>
}

/** Two ink colors and smoothed handwriting (perfect-freehand). The drawing area matches the window, so resizing never stretches the writing. */
const teacherColors=['#16334c','#c62828']
function TeacherPad({width,height}:{width:number;height:number}){
 const [strokes,setStrokes]=useState<ScratchStroke[]>([])
 return <ScratchPad width={Math.max(200,Math.round(width))} height={Math.max(140,Math.round(height))} smooth colors={teacherColors} strokes={strokes} onStrokesChange={setStrokes}/>
}

/** A window over the widget: drag it by its title bar, resize it from the corner. Notes are not saved. */
function FloatingWindow({title,onClose,start,children}:{title:ReactNode;onClose:()=>void;start:{x:number;y:number;w:number;h:number};children:(bodyWidth:number,bodyHeight:number)=>ReactNode}){
 const [box,setBox]=useState(start),drag=useRef<{dx:number;dy:number}|null>(null),size=useRef<{x:number;y:number;w:number;h:number}|null>(null)
 const clamp=(b:typeof box)=>({w:Math.max(300,Math.min(b.w,window.innerWidth-16)),h:Math.max(220,Math.min(b.h,window.innerHeight-16)),x:Math.max(8-b.w+80,Math.min(b.x,window.innerWidth-80)),y:Math.max(8,Math.min(b.y,window.innerHeight-48))})
 function move(e:React.PointerEvent){if(drag.current)setBox(b=>clamp({...b,x:e.clientX-drag.current!.dx,y:e.clientY-drag.current!.dy}));if(size.current)setBox(b=>clamp({...b,w:size.current!.w+e.clientX-size.current!.x,h:size.current!.h+e.clientY-size.current!.y}))}
 function end(){drag.current=null;size.current=null}
 return <div className="act-float" style={{left:box.x,top:box.y,width:box.w,height:box.h}} role="dialog" aria-label={typeof title==='string'?title:undefined} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
  <div className="act-float-head" onPointerDown={e=>{if((e.target as HTMLElement).closest('button'))return;(e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId);drag.current={dx:e.clientX-box.x,dy:e.clientY-box.y}}}><span>{title}</span><button type="button" aria-label="Close" onClick={onClose}>×</button></div>
  <div className="act-float-body">{children(box.w-16,box.h-130)}</div>
  <div className="act-float-resize" aria-hidden="true" onPointerDown={e=>{e.stopPropagation();(e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId);size.current={x:e.clientX,y:e.clientY,w:box.w,h:box.h}}}/>
 </div>
}
