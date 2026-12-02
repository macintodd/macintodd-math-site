'use client'
import {type PointerEvent} from 'react'
import {curveSegments,identityVars,type ExplorerFamily} from '@/lib/a2-explorer'
const extent=10,scale=21,sx=(x:number)=>250+x*scale,sy=(y:number)=>250-y*scale
export type Point={x:number;y:number}
/** Tap integer intersections to add or remove points, as in Graphing and Evaluating Parent Functions. The dashed parent appears once the graph checks. */
export default function PlotGraph({family,points,wrong,showCurve,locked,onToggle}:{family:ExplorerFamily;points:Point[];wrong:Point[];showCurve:boolean;locked:boolean;onToggle:(p:Point)=>void}){
 function tap(e:PointerEvent<SVGSVGElement>){e.preventDefault();if(locked)return;const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),x=Math.round((p.x-250)/scale),y=Math.round((250-p.y)/scale);if(Math.abs(x)>extent||Math.abs(y)>extent||Math.hypot(sx(x)-p.x,sy(y)-p.y)>15)return;onToggle({x,y})}
 return <svg className="a2l-graph" viewBox="22 22 456 456" role="group" aria-label="Coordinate grid. Tap integer intersections to plot points; tap a point again to remove it." onPointerDown={tap}>
  <defs><clipPath id="a2l-plot-clip"><rect x="40" y="40" width="420" height="420"/></clipPath></defs>
  <rect x="40" y="40" width="420" height="420" fill="white"/>
  {Array.from({length:21},(_,i)=>i-10).map(n=><path key={n} d={`M ${sx(n)} 40 V 460 M 40 ${sy(n)} H 460`} stroke="#d4dee6" strokeWidth="1"/>)}
  <path d="M 32 250 H 468 M 250 468 V 32" stroke="#37536d" strokeWidth="2"/>
  <path d="M468 250l-9-5v10zM32 250l9-5v10zM250 32l-5 9h10zM250 468l-5-9h10z" fill="#37536d"/>
  <g className="a2x-axis-numbers" aria-hidden="true">{Array.from({length:9},(_,i)=>(i-4)*2).filter(n=>n!==0).map(n=><g key={n}><text x={sx(n)} y={sy(0)+16} textAnchor="middle">{n}</text><text x={sx(0)-6} y={sy(n)+4} textAnchor="end">{n}</text></g>)}<text x={sx(0)-6} y={sy(0)+16} textAnchor="end">0</text></g>
  <text className="a2x-axis-name" x="470" y="240">x</text><text className="a2x-axis-name" x="258" y="34">y</text>
  <g clipPath="url(#a2l-plot-clip)">
   {showCurve&&<g transform="translate(250 250) scale(21)">{curveSegments(family,identityVars).map((d,i)=><path key={i} d={d} fill="none" stroke="#245ecb" strokeWidth=".14" strokeDasharray=".32 .22"/>)}</g>}
   {points.map(p=>{const bad=wrong.some(w=>w.x===p.x&&w.y===p.y);return <g key={`${p.x},${p.y}`}><circle cx={sx(p.x)} cy={sy(p.y)} r={showCurve?5:6.5} fill={bad?'#bd4d40':'#245ecb'} stroke="white" strokeWidth="1.6"/><text x={sx(p.x)+9} y={sy(p.y)-8} fontSize="13" fontWeight="700" fontFamily="Arial, sans-serif" fill={bad?'#8d382d':'#174aa5'} stroke="white" strokeWidth="3" paintOrder="stroke">({p.x}, {p.y})</text></g>})}
  </g>
 </svg>
}
