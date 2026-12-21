'use client'
import {useRef} from 'react'
import {digitShapes} from '@/lib/tap-add'

export type Tap={s:'t'|'b';i:number;n:number}

/** One oversized digit with its touch points. Taps are hit-tested to the nearest point that still needs a tap,
 *  so a small finger near a point counts even if it misses the dot itself. */
export function BigDigit({n,side,taps,big,active,done,onTap,onBlocked,label}:{n:number;side:'t'|'b';taps:Tap[];big:boolean;active:boolean;done:boolean;onTap:(i:number)=>void;onBlocked:()=>void;label:string}){
 const ref=useRef<SVGSVGElement>(null),shape=digitShapes[n]
 const mine=taps.filter(t=>t.s===side)
 const used=(i:number)=>mine.filter(t=>t.i===i)
 const need=(i:number)=>(shape.points[i].double?2:1)-used(i).length
 function down(e:React.PointerEvent<SVGSVGElement>){
  const svg=ref.current;if(!svg)return
  const m=svg.getScreenCTM();if(!m)return
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
  let best=-1,bestD=34
  shape.points.forEach((pt,i)=>{const d=Math.hypot(pt.x-p.x,pt.y-p.y);if(d<bestD){bestD=d;best=i}})
  if(best<0||need(best)<=0)return // a finished dot never passes its tap to a neighbor
  if(!active){onBlocked();return}
  onTap(best)
 }
 return <svg ref={ref} className={`ta-digit ${big?'ta-digit-big':'ta-digit-small'} ${active?'ta-digit-active':''} ${done?'ta-digit-done':''}`} viewBox="-8 -6 116 152" role="img" aria-label={label} onPointerDown={down}>
  <path d={shape.path} className="ta-digit-shadow"/>
  <path d={shape.path} className="ta-digit-stroke"/>
  {shape.points.map((pt,i)=>{
   const hits=used(i),left=need(i)
   return <g key={i} className={`ta-point ${left===0?'ta-point-done':''} ${hits.length?'ta-point-hit':''} ${big&&active&&i===0&&mine.length===0?'ta-point-start':''}`} transform={`translate(${pt.x} ${pt.y})`}>
    {pt.double&&<circle r="13.5" className={`ta-ring ${hits.length===2?'ta-ring-on':''}`}/>}
    <circle r={pt.double?7.5:9} className="ta-dot"/>
    {hits.length>0&&<text className="ta-count" y="0.5" dominantBaseline="middle" textAnchor="middle">{hits[hits.length-1].n}</text>}
    {pt.double&&hits.length===2&&<text className="ta-count-small" y="-19" textAnchor="middle">{hits[0].n},{hits[1].n}</text>}
   </g>
  })}
 </svg>
}
