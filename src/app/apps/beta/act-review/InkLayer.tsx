'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {getStroke} from 'perfect-freehand'

/* Teacher "write on the screen" layer (teacher request, December 28, 2026). Teacher mode only.
   A floating pen button opens an invisible layer over the whole widget. Tools: dark blue pen, hot pink pen,
   object eraser (one tap or swipe removes a whole stroke) and Clear. Close hides the layer and its writing;
   opening it again brings the writing back. Strokes are stored in page coordinates, so the writing stays on the
   problem when the page scrolls. Nothing is saved or uploaded; a reload clears it. */
export type InkStroke={color:string;points:[number,number,number][]}
export const inkColors=[{color:'#16334c',label:'Dark blue pen'},{color:'#ff2d95',label:'Hot pink pen'}]
type Tool='pen0'|'pen1'|'eraser'
const ERASE_RADIUS=16

function path(points:[number,number,number][]){
 const outline=getStroke(points,{size:5,thinning:0.5,smoothing:0.6,streamline:0.55,simulatePressure:points.every(p=>p[2]===0.5),last:true})
 if(!outline.length)return ''
 return outline.reduce((d,[x,y],i)=>d+(i?`L${x.toFixed(1)} ${y.toFixed(1)}`:`M${x.toFixed(1)} ${y.toFixed(1)}`),'')+'Z'
}
const near=(s:InkStroke,x:number,y:number)=>s.points.some(([px,py])=>(px-x)**2+(py-y)**2<=ERASE_RADIUS**2)

/** Floating pen button + tool palette + the page-sized drawing layer. Strokes live in the parent so they survive Close. */
export function InkLayer({show,strokes,setStrokes}:{show:(s:string)=>ReactNode;strokes:InkStroke[];setStrokes:(f:(old:InkStroke[])=>InkStroke[])=>void}){
 const [on,setOn]=useState(false),[tool,setTool]=useState<Tool>('pen0'),[size,setSize]=useState({w:0,h:0}),[live,setLive]=useState<InkStroke|null>(null),[mounted,setMounted]=useState(false)
 const drawing=useRef<InkStroke|null>(null)
 useEffect(()=>{queueMicrotask(()=>setMounted(true))},[])
 // The layer covers the whole page (not just the screen), so it grows when the widget gets taller.
 useEffect(()=>{if(!on)return;const fit=()=>setSize({w:document.documentElement.scrollWidth,h:Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)});fit();const ro=new ResizeObserver(fit);ro.observe(document.body);window.addEventListener('resize',fit);return()=>{ro.disconnect();window.removeEventListener('resize',fit)}},[on])
 const at=(e:React.PointerEvent):[number,number,number]=>[e.pageX,e.pageY,e.pointerType==='pen'&&e.pressure>0?e.pressure:0.5]
 function down(e:React.PointerEvent){
  e.preventDefault();(e.target as Element).setPointerCapture?.(e.pointerId)
  if(tool==='eraser'){const [x,y]=at(e);setStrokes(old=>old.filter(s=>!near(s,x,y)));drawing.current={color:'',points:[]};return}
  drawing.current={color:inkColors[tool==='pen1'?1:0].color,points:[at(e)]};setLive(drawing.current)
 }
 function move(e:React.PointerEvent){
  const d=drawing.current;if(!d)return
  if(tool==='eraser'){const [x,y]=at(e);setStrokes(old=>old.some(s=>near(s,x,y))?old.filter(s=>!near(s,x,y)):old);return}
  d.points.push(at(e));setLive({...d})
 }
 function up(){const d=drawing.current;drawing.current=null;setLive(null);if(d&&d.color&&d.points.length)setStrokes(old=>[...old,d])}
 const tools:{id:Tool;label:string;swatch?:string}[]=[{id:'pen0',label:inkColors[0].label,swatch:inkColors[0].color},{id:'pen1',label:inkColors[1].label,swatch:inkColors[1].color},{id:'eraser',label:'Eraser'}]
 if(!mounted)return null
 return createPortal(<>
  {on&&<svg className={`ink-layer ink-${tool}`} width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Teacher writing layer">
   {strokes.map((s,i)=><path key={i} d={path(s.points)} fill={s.color}/>)}
   {live&&<path d={path(live.points)} fill={live.color}/>}
  </svg>}
  <div className={`ink-dock ${on?'is-on':''}`} role="toolbar" aria-label="Write on the screen">
   {on&&<>
    {tools.map(t=><button key={t.id} type="button" className={`ink-tool ink-tool-${t.id}`} aria-pressed={tool===t.id} aria-label={t.label} title={t.label} onClick={()=>setTool(t.id)}>
     {t.swatch?<span className="ink-swatch" style={{background:t.swatch}}/>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16l8-8 6 6-5 5H8zM12 8l3-3 6 6-3 3M8 19h12"/></svg>}</button>)}
    <button type="button" className="ink-tool ink-clear" disabled={!strokes.length} onClick={()=>setStrokes(()=>[])}>{show('Clear')}</button>
   </>}
   <button type="button" className="ink-main" aria-pressed={on} onClick={()=>setOn(v=>!v)}>
    {on?<><span aria-hidden="true">✕</span> {show('Close')}</>:<><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/></svg> {show('Write')}</>}
   </button>
  </div>
 </>,document.body)
}
