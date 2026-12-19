'use client'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { getStroke } from 'perfect-freehand'
export type ScratchStroke={id:number;path:string;erase:boolean;color?:string}
const ink='#16334c'
/** Opt-in smoothing (prop `smooth`): the stored path keeps the raw points; perfect-freehand turns them into a smooth,
 *  slightly tapered ink outline when drawn, so old saves and mirrored displays still work. */
function inkOutline(path:string){
  const nums=path.replace(/l\s*0\.1\s*0/g,'').match(/-?\d+(?:\.\d+)?/g)?.map(Number)??[]
  const pts:[number,number][]=[];for(let i=0;i+1<nums.length;i+=2)pts.push([nums[i],nums[i+1]])
  const outline=getStroke(pts,{size:4.2,thinning:0.5,smoothing:0.6,streamline:0.6,simulatePressure:true,last:true})
  if(outline.length<2)return ''
  const f=(n:number)=>n.toFixed(1)
  let d=`M ${f(outline[0][0])} ${f(outline[0][1])} Q`
  for(let i=0;i<outline.length;i++){const [x0,y0]=outline[i],[x1,y1]=outline[(i+1)%outline.length];d+=` ${f(x0)} ${f(y0)} ${f((x0+x1)/2)} ${f((y0+y1)/2)}`}
  return d+' Z'
}
export default function ScratchPad({height=504,width=504,smooth=false,colors,backgroundFit='stretch',strokes:sharedStrokes,onStrokesChange,onStrokeEnd,syncContent,initialStrokes,initialImage=null,initialErase=false,readOnly=false,onStrokesCommit,onToolChange}:{height?:number;width?:number;smooth?:boolean;colors?:string[];backgroundFit?:'stretch'|'contain';strokes?:ScratchStroke[];onStrokesChange?:(strokes:ScratchStroke[])=>void;onStrokeEnd?:(dataURL:string)=>void;syncContent?:string|null;initialStrokes?:ScratchStroke[];initialImage?:string|null;initialErase?:boolean;readOnly?:boolean;onStrokesCommit?:(strokes:ScratchStroke[],background:string|null)=>void;onToolChange?:(erase:boolean)=>void}){
  const [localStrokes,setLocalStrokes]=useState<ScratchStroke[]>(initialStrokes??[])
  const [background,setBackground]=useState(initialImage)
  const strokes=sharedStrokes??localStrokes
  function updateStrokes(next:ScratchStroke[]){if(onStrokesChange)onStrokesChange(next);else setLocalStrokes(next)}
  const [erase,setErase]=useState(initialErase),[color,setColor]=useState(colors?.[0]??ink)
  function chooseTool(value:boolean){setErase(value);onToolChange?.(value)}
  const pointer=useRef<{pointer:number;stroke:number}|null>(null)
  const serial=useRef(0),snapshotRevision=useRef(0)
  useEffect(()=>()=>{snapshotRevision.current++},[])
  const remote=readOnly||syncContent!==undefined
  function snapshot(next:ScratchStroke[],backdrop=background){
    if(remote)return
    onStrokesCommit?.(next,backdrop)
    if(!onStrokeEnd)return
    const revision=++snapshotRevision.current
    const safe=(c?:string)=>/^#[0-9a-fA-F]{3,8}$/.test(c??'')?c!:ink
    const paths=next.map(s=>smooth&&!s.erase?`<path d="${inkOutline(s.path).replace(/[^MQZ0-9.,\s-]/g,'')}" fill="${safe(s.color)}"/>`:`<path d="${s.path.replace(/[^MLl0-9.,\s-]/g,'')}" fill="none" stroke="${s.erase?'white':safe(s.color)}" stroke-width="${s.erase?20:2.5}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
    const source=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="white"/>${paths}</svg>`
    const image=new Image(),url=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
    image.onload=()=>{if(revision!==snapshotRevision.current)return;const canvas=document.createElement('canvas');canvas.width=width*2;canvas.height=height*2;const context=canvas.getContext('2d');if(!context)return;context.drawImage(image,0,0,canvas.width,canvas.height);if(revision===snapshotRevision.current)onStrokeEnd(canvas.toDataURL('image/png'))}
    image.src=url
  }
  function point(event:PointerEvent<SVGSVGElement>){
    const matrix=event.currentTarget.getScreenCTM();if(!matrix)return null
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
    return `${Math.max(0,Math.min(width,p.x)).toFixed(1)} ${Math.max(0,Math.min(height,p.y)).toFixed(1)}`
  }
  function end(event:PointerEvent<SVGSVGElement>){if(pointer.current?.pointer===event.pointerId){pointer.current=null;snapshot(strokes)}}
  return <div className="scratch-pad">
    <div className="scratch-tools" role="group" aria-label="Scratch pad tools">
      {colors&&colors.length>1?colors.map((c,i)=><button key={c} type="button" className="scratch-color" aria-pressed={!erase&&color===c} aria-label={`Pen ${i+1}`} disabled={remote} onClick={()=>{setColor(c);chooseTool(false)}}><span style={{background:c}} aria-hidden="true"/>Pen</button>)
        :<button type="button" aria-pressed={!erase} disabled={remote} onClick={()=>chooseTool(false)}>Pen</button>}
      <button type="button" aria-pressed={erase} disabled={remote} onClick={()=>chooseTool(true)}>Eraser</button>
      <button type="button" disabled={remote||!strokes.length} onClick={()=>{const next=strokes.slice(0,-1);updateStrokes(next);snapshot(next)}}>Undo stroke</button>
      <button type="button" disabled={remote||!strokes.length&&!background} onClick={()=>{setBackground(null);updateStrokes([]);snapshot([],null)}}>Clear scratch work</button>
    </div>
    <svg className="scratch-surface" preserveAspectRatio="none" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Scratch pad. Write calculations with your finger, stylus, or Apple Pencil. Use the pen, eraser, undo, and clear buttons above."
      onPointerDown={event=>{event.preventDefault();if(remote||pointer.current)return;const p=point(event);if(!p)return;snapshotRevision.current++;const id=serial.current=strokes.reduce((max,stroke)=>Math.max(max,stroke.id),serial.current)+1;pointer.current={pointer:event.pointerId,stroke:id};event.currentTarget.setPointerCapture(event.pointerId);updateStrokes([...strokes,{id,path:`M ${p} l 0.1 0`,erase,...(colors&&!erase?{color}:{})}])}}
      onPointerMove={event=>{if(pointer.current?.pointer!==event.pointerId)return;event.preventDefault();const p=point(event),id=pointer.current.stroke;if(p)updateStrokes(strokes.map(stroke=>stroke.id===id?{...stroke,path:`${stroke.path} L ${p}`}:stroke))}}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <rect width={width} height={height} fill="white"/>
      {(syncContent??background)&&<image href={syncContent??background??undefined} x="0" y="0" width={width} height={height} preserveAspectRatio={backgroundFit==='contain'?'xMidYMid meet':'none'}/>}
      {syncContent===undefined&&strokes.map(stroke=>smooth&&!stroke.erase?<path key={stroke.id} d={inkOutline(stroke.path)} fill={stroke.color??ink} pointerEvents="none"/>:<path key={stroke.id} d={stroke.path} fill="none" stroke={stroke.erase?'white':stroke.color??ink} strokeWidth={stroke.erase?20:2.5} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none"/>)}
    </svg>
    <p className="slope-small">Use a finger or Apple Pencil. Scratch work stays on this device and clears for the next problem.</p>
  </div>
}
