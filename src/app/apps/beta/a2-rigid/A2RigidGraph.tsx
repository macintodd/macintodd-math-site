'use client'
import {useState,type PointerEvent} from 'react'
import {coordinateLabels} from '@/lib/graph-coordinate-labels'
import {graphSegments} from '@/lib/transformations'
import {curveValue,type A2RigidQuestion} from '@/lib/rigid-skills'
import type {Transform} from '@/lib/transformation-notation'
type Point={curve:'f'|'g';x:number;y:number}
const extent=10,scale=21,sx=(x:number)=>250+x*scale,sy=(y:number)=>250-y*scale,identity:Transform={h:0,k:0,rx:false,ry:false}
// Parent f (dashed blue) and transformed g (solid red) on one grid, numbered along the axes. Tap integer points on either curve to pin coordinates.
export default function A2RigidGraph({question:q}:{question:A2RigidQuestion}){
 const [selected,setSelected]=useState<Point[]>([])
 const points:Point[]=[]
 for(const curve of ['f','g'] as const)for(let x=-extent;x<=extent;x++){const y=curveValue(q.family,curve==='f'?identity:q.transform,x);if(y!==null&&Math.abs(y)<=extent&&Number.isInteger(Math.round(y*1e8)/1e8))points.push({curve,x,y:Math.round(y)})}
 function toggle(p:Point){setSelected(a=>a.some(v=>v.curve===p.curve&&v.x===p.x)?a.filter(v=>v.curve!==p.curve||v.x!==p.x):[...a,p])}
 function tap(e:PointerEvent<SVGSVGElement>){e.preventDefault();const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),nearest=points.map(v=>({v,d:Math.hypot(sx(v.x)-p.x,sy(v.y)-p.y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<17)toggle(nearest.v)}
 const labels=coordinateLabels(selected.map(p=>({x:sx(p.x),y:sy(p.y),text:`${p.curve}: (${p.x}, ${p.y})`,curve:p.curve})))
 const paths=(t:Transform)=>q.family==='constant'?[`M${-extent},${-(curveValue('constant',t,0)??0)} H${extent}`]:graphSegments(q.family,{a:t.rx?-1:1,b:t.ry?-1:1,h:t.h,k:t.k},extent)
 return <div className="a2r-graph-wrap">
  <div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ Transformed g</span></div>
  <svg className="a2r-graph" viewBox="22 22 456 456" role="group" aria-label="Parent f and transformed g on one coordinate plane. Tap a point on either curve to pin its coordinates; tap it again to remove it." onPointerDown={tap}>
   <defs><clipPath id={`a2r-clip-${q.id}`}><rect x="40" y="40" width="420" height="420"/></clipPath></defs>
   <rect x="40" y="40" width="420" height="420" fill="white"/>
   {Array.from({length:21},(_,i)=>i-10).map(n=><path key={n} d={`M ${sx(n)} 40 V 460 M 40 ${sy(n)} H 460`} stroke="#d4dee6" strokeWidth="1"/>)}
   <path d="M 32 250 H 468 M 250 468 V 32" stroke="#37536d" strokeWidth="2"/>
   <path d="M468 250l-9-5v10zM32 250l9-5v10zM250 32l-5 9h10zM250 468l-5-9h10z" fill="#37536d"/>
   <g className="a2r-axis-numbers" aria-hidden="true">{Array.from({length:9},(_,i)=>(i-4)*2).filter(n=>n!==0).map(n=><g key={n}><text x={sx(n)} y={sy(0)+16} textAnchor="middle">{n}</text><text x={sx(0)-6} y={sy(n)+4} textAnchor="end">{n}</text></g>)}<text x={sx(0)-6} y={sy(0)+16} textAnchor="end">0</text></g>
   <text className="a2r-axis-name" x="470" y="240">x</text><text className="a2r-axis-name" x="258" y="34">y</text>
   <g clipPath={`url(#a2r-clip-${q.id})`}><g transform="translate(250 250) scale(21)">{(['f','g'] as const).map(curve=>paths(curve==='f'?identity:q.transform).map((d,i)=><path key={curve+i} d={d} fill="none" stroke={curve==='f'?'#245ecb':'#b84d13'} strokeWidth=".14" strokeDasharray={curve==='f'?'.32 .22':undefined} pointerEvents="none"/>))}</g>
    {points.map(p=><circle key={`${p.curve}-${p.x}`} cx={sx(p.x)} cy={sy(p.y)} r="9" fill="transparent" role="button" tabIndex={0} aria-label={`${p.curve} point (${p.x}, ${p.y})`} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(p)}}}/>)}
    {selected.map(p=><circle key={`${p.curve}-${p.x}`} pointerEvents="none" cx={sx(p.x)} cy={sy(p.y)} r="5" fill={p.curve==='f'?'#245ecb':'#b84d13'} stroke="white" strokeWidth="2"/>)}
    {labels.map((l,i)=><g key={i} pointerEvents="none">{Math.hypot(l.left+l.width/2-l.x,l.top+l.height/2-l.y)>30&&<path d={`M ${l.x} ${l.y} L ${l.left+l.width/2} ${l.top+l.height/2}`} stroke={l.curve==='f'?'#245ecb':'#b84d13'} strokeWidth=".8"/>}<text x={l.left+l.width/2} y={l.top+13} textAnchor="middle" fontSize="13" fontFamily="Arial, sans-serif" fill={l.curve==='f'?'#174aa5':'#943b0c'} stroke="white" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">{l.text}</text></g>)}
   </g>
  </svg>
  <p className="a2r-graph-note">Each square is 1 unit. Tap a point on either curve to read its coordinates; tap it again to remove it.</p>
 </div>
}
