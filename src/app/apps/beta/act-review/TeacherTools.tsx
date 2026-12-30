'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import GoWordPanel from '../a2-transformations-lesson/GoWordPanel'
import {InkLayer,type InkStroke} from './InkLayer'
import {actTeachers,connectActCodes,normalizeTeacherCode,type TeacherId} from '@/lib/act-codes'

/* Teacher version of the ACT review widgets (teacher request, December 19, 2026; sign-in changed December 28).
   The district does not allow any Google sign-in, so teacher mode opens with a teacher code instead. The code is checked
   on this device against a SHA-256 hash (the code itself is not in the code base) and nothing is sent anywhere.
   Teacher mode only adds classroom tools (scratch pad, go words, writing layer); it unlocks no student data or scores,
   so device-side checking is enough. Teacher mode stays on for this browser until Teacher sign out.
   Dec 29 2026 (teacher: one code to remember): each teacher's Teacher Hub code also opens teacher mode. Those codes are
   checked by the Firebase rules (teacherKeys), never hashed into this public code, because they also open the Hub; the
   teacher sign-in is removed right after the check so a student iPad keeps no Hub access. */
const flag='macintodd.actTeacher'
const teacherCodeHashes=new Set(['0f11db5bcbf4403864549ce711b3e8b1f5b879b7d6e2b27ec7da6e9880293023'])
const normalizeCode=(code:string)=>code.toUpperCase().replace(/[^A-Z0-9]/g,'')
async function codeHash(code:string){const bytes=new TextEncoder().encode('macintodd-teacher:'+normalizeCode(code));const digest=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')}

/** True when the code is one teacher's Teacher Hub code (the rules accept teacherAuth only for a matching code + teacher). */
async function hubTeacher(code:string):Promise<TeacherId|null>{
 const key=normalizeTeacherCode(code);if(key.length<6||key.length>12)return null
 const b=await connectActCodes()
 for(const t of actTeachers)if(await b.signInTeacher(t.id,key)){await b.signOutTeacher().catch(()=>{});return t.id}
 return null
}
// The old teacher-mode code (Dec 28) was made for S Todd.
const teacherOf=(v:string|null):TeacherId|null=>v==='1'?'todd':actTeachers.some(t=>t.id===v)?v as TeacherId:null

/** teacher: teacher mode is on. who: which teacher (fills the start screen name, e.g. "S Todd"). */
export function useTeacher(){
 const [who,setWho]=useState<TeacherId|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),teacher=!!who
 useEffect(()=>{let stored:TeacherId|null=null;try{stored=teacherOf(localStorage.getItem(flag))}catch{}if(stored)queueMicrotask(()=>setWho(stored))},[])
 async function signIn(code:string){
  setBusy(true);setMessage('')
  try{const id=!normalizeCode(code).length?null:teacherCodeHashes.has(await codeHash(code))?'todd':await hubTeacher(code)
   if(id){try{localStorage.setItem(flag,id)}catch{}setWho(id)}else setMessage('That teacher code did not work. Check it and try again.')}
  catch{setMessage('Could not reach the server to check the code. Check the internet connection and try again.')}
  setBusy(false)
 }
 function signOut(){try{localStorage.removeItem(flag);sessionStorage.removeItem(flag)}catch{}setWho(null)}
 return {teacher,who,busy,message,signIn,signOut}
}

/** "Teacher sign-in" link on the start screen: opens a small teacher-code box. */
export function TeacherSignIn({mode,show}:{mode:ReturnType<typeof useTeacher>;show:(s:string)=>ReactNode}){
 const [open,setOpen]=useState(false),[code,setCode]=useState('')
 if(mode.teacher)return <p className="act-teacher-signin"><button type="button" className="act-link" onClick={()=>{mode.signOut();setOpen(false);setCode('')}}>{show('Teacher sign out')}</button></p>
 if(!open)return <p className="act-teacher-signin"><button type="button" className="act-link" onClick={()=>setOpen(true)}>{show('Teacher sign-in')}</button></p>
 return <form className="act-teacher-signin act-teacher-code" onSubmit={e=>{e.preventDefault();void mode.signIn(code)}}>
  <label>{show('Teacher code')} <input name="teacher-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} autoFocus/></label>
  <button type="submit" className="act-btn" disabled={mode.busy||!code.trim()}>{show('Enter')}</button>
  <button type="button" className="act-link" onClick={()=>{setOpen(false);setCode('')}}>{show('Cancel')}</button>
  {mode.message&&<span role="alert"> {show(mode.message)}</span>}
 </form>
}

/** Buttons beside the i, plus the floating scratch pad and go-word window they open. */
export function TeacherBar({show,onSignOut}:{show:(s:string)=>ReactNode;onSignOut:()=>void}){
 const [pad,setPad]=useState(false),[go,setGo]=useState(false),[snap,setSnap]=useState<{id:number;url:string}|null>(null),[ink,setInk]=useState<InkStroke[]>([])
 // The camera button beside the question's stars sends its picture here: open the pad with the graph as the background.
 useEffect(()=>{const on=(e:Event)=>{const url=(e as CustomEvent<string>).detail;if(typeof url!=='string')return;setSnap({id:Date.now(),url});setPad(true)};window.addEventListener(snapEvent,on);return()=>window.removeEventListener(snapEvent,on)},[])
 return <>
  <div className="act-teacher-bar" role="toolbar" aria-label="Teacher tools">
   <button type="button" className="act-teacher-btn" aria-pressed={pad} onClick={()=>setPad(v=>!v)}>{show('Scratch pad')}</button>
   <button type="button" className="act-teacher-btn" aria-pressed={go} onClick={()=>setGo(v=>!v)}>{show('Go words')}</button>
   <button type="button" className="act-teacher-btn" disabled title="Coming with the league scoreboard">{show('Scores')}</button>
   <button type="button" className="act-teacher-btn act-teacher-out" onClick={onSignOut}>{show('Teacher sign out')}</button>
  </div>
  {pad&&<FloatingWindow title={show('Teacher scratch pad')} onClose={()=>setPad(false)} start={{x:60,y:120,w:560,h:420}}>{(w,h)=><TeacherPad key={snap?.id??0} width={w} height={h} background={snap?.url??null}/>}</FloatingWindow>}
  <InkLayer show={show} strokes={ink} setStrokes={setInk}/>
  {go&&<FloatingWindow title={show('Go words')} onClose={()=>setGo(false)} start={{x:120,y:160,w:620,h:380}}>{()=><GoWordPanel compact/>}</FloatingWindow>}
 </>
}

/** Two ink colors and smoothed handwriting (perfect-freehand). The drawing area matches the window, so resizing never stretches the writing. */
const teacherColors=['#16334c','#c62828']
function TeacherPad({width,height,background}:{width:number;height:number;background:string|null}){
 const [strokes,setStrokes]=useState<ScratchStroke[]>([])
 return <ScratchPad width={Math.max(200,Math.round(width))} height={Math.max(140,Math.round(height))} smooth colors={teacherColors} initialImage={background} backgroundFit="contain" strokes={strokes} onStrokesChange={setStrokes}/>
}

/** A window over the widget: drag it by its title bar, resize it from the corner. Notes are not saved. */
function FloatingWindow({title,onClose,start,children}:{title:ReactNode;onClose:()=>void;start:{x:number;y:number;w:number;h:number};children:(bodyWidth:number,bodyHeight:number)=>ReactNode}){
 const [box,setBox]=useState(start),drag=useRef<{dx:number;dy:number}|null>(null),size=useRef<{x:number;y:number;w:number;h:number}|null>(null)
 const clamp=(b:typeof box)=>({w:Math.max(300,Math.min(b.w,window.innerWidth-16)),h:Math.max(220,Math.min(b.h,window.innerHeight-16)),x:Math.max(8-b.w+80,Math.min(b.x,window.innerWidth-80)),y:Math.max(8,Math.min(b.y,window.innerHeight-48))})
 // Read the refs and the pointer now, not inside setBox: React may run the updater after the release has cleared the refs,
 // which crashed the whole page (teacher report, December 29, 2026).
 function move(e:React.PointerEvent){
  const d=drag.current,s=size.current,px=e.clientX,py=e.clientY
  if(d)setBox(b=>clamp({...b,x:px-d.dx,y:py-d.dy}))
  else if(s)setBox(b=>clamp({...b,w:s.w+px-s.x,h:s.h+py-s.y}))
 }
 function end(){drag.current=null;size.current=null}
 return <div className="act-float" style={{left:box.x,top:box.y,width:box.w,height:box.h}} role="dialog" aria-label={typeof title==='string'?title:undefined} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
  <div className="act-float-head" onPointerDown={e=>{if((e.target as HTMLElement).closest('button'))return;(e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId);drag.current={dx:e.clientX-box.x,dy:e.clientY-box.y}}}><span>{title}</span><button type="button" aria-label="Close" onClick={onClose}>×</button></div>
  <div className="act-float-body">{children(box.w-16,box.h-130)}</div>
  <div className="act-float-resize" aria-hidden="true" onPointerDown={e=>{e.stopPropagation();(e.currentTarget.parentElement as HTMLElement).setPointerCapture(e.pointerId);size.current={x:e.clientX,y:e.clientY,w:box.w,h:box.h}}}/>
 </div>
}

/* ---------- Camera: copy the question's graphs onto the teacher scratch pad ---------- */
const snapEvent='act-teacher-snapshot'
// Graph styles come partly from the page's CSS, so copy the computed look onto each element before serializing.
const styleProps=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','font-size','font-family','font-weight','font-style','text-anchor','dominant-baseline','visibility']
function standalone(svg:SVGSVGElement){
 const clone=svg.cloneNode(true) as SVGSVGElement,src=[svg,...svg.querySelectorAll('*')],dst=[clone,...clone.querySelectorAll('*')]
 src.forEach((el,i)=>{const cs=getComputedStyle(el);(dst[i] as Element).setAttribute('style',styleProps.map(p=>`${p}:${cs.getPropertyValue(p)}`).join(';'))})
 const r=svg.getBoundingClientRect(),vb=svg.viewBox?.baseVal
 if(!vb||!vb.width)clone.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`)
 clone.removeAttribute('class');clone.removeAttribute('width');clone.removeAttribute('height')
 return {inner:new XMLSerializer().serializeToString(clone),w:r.width,h:r.height}
}
/** One picture of every graph in the question (the figure and any graph answer choices, labelled A–D), as an SVG data URL. */
export function captureGraphics(root:Element):string|null{
 const figs=[...root.querySelectorAll<SVGSVGElement>('.act-figure svg, svg.act-figure')].filter(s=>s.getBoundingClientRect().width>60)
 const choices=[...root.querySelectorAll<SVGSVGElement>('.act-choice svg')].filter(s=>s.getBoundingClientRect().width>60)
 const parts=[...figs.map(s=>({...standalone(s),label:''})),...choices.map((s,i)=>({...standalone(s),label:'ABCD'[i]??''}))]
 if(!parts.length)return null
 const gap=16,cols=parts.length===1?1:2,cellW=Math.max(...parts.map(p=>p.w)),cellH=Math.max(...parts.map(p=>p.h))+(choices.length?22:0)
 let body='',x=0,y=0
 parts.forEach((p,i)=>{const col=i%cols,row=Math.floor(i/cols);x=col*(cellW+gap);y=row*(cellH+gap)
  const off=p.label?22:0
  if(p.label)body+=`<text x="${x+4}" y="${y+17}" style="font:700 18px Arial;fill:#16334c">${p.label}</text>`
  body+=p.inner.replace('<svg',`<svg x="${x}" y="${y+off}" width="${p.w}" height="${p.h}"`)})
 const W=cols*cellW+(cols-1)*gap,H=Math.ceil(parts.length/cols)*(cellH+gap)-gap
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 ${W+16} ${H+16}" width="${W+16}" height="${H+16}"><rect x="-8" y="-8" width="${W+16}" height="${H+16}" fill="white"/>${body}</svg>`)
}
/** Teacher-only camera beside the question's stars. */
export function CameraButton({show}:{show:(s:string)=>ReactNode}){
 const [none,setNone]=useState(false)
 useEffect(()=>{if(!none)return;const id=window.setTimeout(()=>setNone(false),2500);return()=>window.clearTimeout(id)},[none])
 return <span className="act-camera-wrap"><button type="button" className="act-camera" aria-label="Put this question's graph on the teacher scratch pad" title="Graph to scratch pad" onClick={e=>{const root=(e.currentTarget as HTMLElement).closest('.act-problem,.acttest-card');const url=root&&captureGraphics(root);if(url)window.dispatchEvent(new CustomEvent(snapEvent,{detail:url}));else setNone(true)}}>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/></svg></button>{none&&<span className="act-camera-note" role="status">{show('No graph on this question')}</span>}</span>
}
