'use client'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {coordinateLabels} from '@/lib/graph-coordinate-labels'
import {childY,curveSegments,identityVars,mapPoint,parentInput,parentY,pointLabel,type ExplorerFamily,type Vars} from '@/lib/a2-explorer'
const extent=10,scale=21,sx=(x:number)=>250+x*scale,sy=(y:number)=>250-y*scale
const whole=(n:number)=>Math.abs(n-Math.round(n))<1e-9
/** With lag on, the drawn curve eases to new values just after the points move, so the points lead and the curve follows. */
function useLaggedCurve(values:Vars,on:boolean):Vars{
 const [shown,setShown]=useState(values),from=useRef(values)
 useEffect(()=>{
  // Lag off (e.g. while a slider is dragged): draw the values directly and remember them, so turning lag back on eases from here
  if(!on){from.current=values;return}
  const reduce=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const start=performance.now()+(reduce?0:140),duration=reduce?0:320,a=from.current,target=values
  let frame=0
  const tick=(time:number)=>{
   const p=duration?Math.min(1,Math.max(0,(time-start)/duration)):1,e=p<.5?2*p*p:1-(-2*p+2)**2/2
   const v:Vars={a:a.a+(target.a-a.a)*e,b:target.b,h:a.h+(target.h-a.h)*e,k:a.k+(target.k-a.k)*e}
   from.current=v;setShown(v);if(p<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)
 },[on,values.a,values.b,values.h,values.k]) // eslint-disable-line react-hooks/exhaustive-deps
 return on?shown:values
}
/** Parent f (dashed blue) and g (solid red). Tapping an integer point on either curve pins the parent input t; f shows (t, f(t)) and g shows its image, which follows the sliders. */
export default function ExplorerGraph({family,values,pinned,onToggle,lag=false}:{family:ExplorerFamily;values:Vars;pinned:number[];onToggle:(t:number)=>void;lag?:boolean}){
 const curve=useLaggedCurve(values,lag)
 const targets:{t:number;x:number;y:number}[]=[]
 for(let x=-extent;x<=extent;x++){
  const y=parentY(family,x);if(y!==null&&whole(y)&&Math.abs(y)<=extent)targets.push({t:x,x,y})
  const gy=childY(family,x,values);if(gy!==null&&whole(gy)&&Math.abs(gy)<=extent)targets.push({t:parentInput(x,values),x,y:gy})
 }
 function tap(e:PointerEvent<SVGSVGElement>){e.preventDefault();const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),nearest=targets.map(v=>({v,d:Math.hypot(sx(v.x)-p.x,sy(v.y)-p.y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<17)onToggle(nearest.v.t)}
 const pairs=pinned.map(t=>mapPoint(family,t,values)).filter(m=>m!==null)
 const visible=(p:{x:number;y:number})=>Math.abs(p.x)<=extent&&Math.abs(p.y)<=extent
 const labels=coordinateLabels(pairs.flatMap(m=>[...(visible(m.parent)?[{x:sx(m.parent.x),y:sy(m.parent.y),text:pointLabel(m.parent.x,m.parent.y),curve:'f' as const}]:[]),...(visible(m.child)?[{x:sx(m.child.x),y:sy(m.child.y),text:pointLabel(m.child.x,m.child.y),curve:'g' as const}]:[])]))
 return <svg className={`a2x-graph ${lag?'a2x-lead':''}`} viewBox="22 22 456 456" role="group" aria-label="Parent f dashed blue and transformed g solid red. Tap an integer point on either curve to label it and its matching point." onPointerDown={tap}>
  <defs><clipPath id="a2x-clip"><rect x="40" y="40" width="420" height="420"/></clipPath><marker id="a2x-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#8a6d3b" strokeWidth="1.6"/></marker></defs>
  <rect x="40" y="40" width="420" height="420" fill="white"/>
  {Array.from({length:21},(_,i)=>i-10).map(n=><path key={n} d={`M ${sx(n)} 40 V 460 M 40 ${sy(n)} H 460`} stroke="#d4dee6" strokeWidth="1"/>)}
  <path d="M 32 250 H 468 M 250 468 V 32" stroke="#37536d" strokeWidth="2"/>
  <path d="M468 250l-9-5v10zM32 250l9-5v10zM250 32l-5 9h10zM250 468l-5-9h10z" fill="#37536d"/>
  <g className="a2x-axis-numbers" aria-hidden="true">{Array.from({length:9},(_,i)=>(i-4)*2).filter(n=>n!==0).map(n=><g key={n}><text x={sx(n)} y={sy(0)+16} textAnchor="middle">{n}</text><text x={sx(0)-6} y={sy(n)+4} textAnchor="end">{n}</text></g>)}<text x={sx(0)-6} y={sy(0)+16} textAnchor="end">0</text></g>
  <text className="a2x-axis-name" x="470" y="240">x</text><text className="a2x-axis-name" x="258" y="34">y</text>
  <g clipPath="url(#a2x-clip)">
   <g transform="translate(250 250) scale(21)">
    {curveSegments(family,identityVars).map((d,i)=><path key={'f'+i} d={d} fill="none" stroke="#245ecb" strokeWidth=".14" strokeDasharray=".32 .22" pointerEvents="none"/>)}
    {curveSegments(family,curve).map((d,i)=><path key={'g'+i} d={d} fill="none" stroke="#b84d13" strokeWidth=".15" pointerEvents="none"/>)}
   </g>
   {pairs.map(m=>Math.hypot(m.parent.x-m.child.x,m.parent.y-m.child.y)>.4&&<path key={'link'+m.parent.x} d={`M ${sx(m.parent.x)} ${sy(m.parent.y)} L ${sx(m.child.x)} ${sy(m.child.y)}`} stroke="#8a6d3b" strokeWidth="1.4" strokeDasharray="4 4" markerEnd="url(#a2x-arrow)" pointerEvents="none"/>)}
   {targets.filter(p=>p.t===p.x&&parentY(family,p.x)===p.y).map(p=><circle key={`hit-${p.x}`} cx={sx(p.x)} cy={sy(p.y)} r="9" fill="transparent" role="button" tabIndex={0} aria-label={`Parent point ${pointLabel(p.x,p.y)}`} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onToggle(p.t)}}}/>)}
   {pairs.map(m=><g key={'pts'+m.parent.x} pointerEvents="none"><circle className="a2x-point" cx={sx(m.parent.x)} cy={sy(m.parent.y)} r="6" fill="#245ecb" stroke="white" strokeWidth="2"/><circle className="a2x-point" cx={sx(m.child.x)} cy={sy(m.child.y)} r="6" fill="#b84d13" stroke="white" strokeWidth="2"/></g>)}
   {labels.map((l,i)=><g key={i} pointerEvents="none"><text x={l.left+l.width/2} y={l.top+13} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="Arial, sans-serif" fill={l.curve==='f'?'#174aa5':'#943b0c'} stroke="white" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">{l.text}</text></g>)}
  </g>
 </svg>
}
