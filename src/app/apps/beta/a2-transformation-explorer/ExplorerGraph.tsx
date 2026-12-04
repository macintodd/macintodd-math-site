'use client'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {coordinateLabels,type CoordinateLabel} from '@/lib/graph-coordinate-labels'
import {childY,curveSegments,identityVars,mapPoint,parentInput,parentY,pointLabel,type ExplorerFamily,type Vars} from '@/lib/a2-explorer'
const whole=(n:number)=>Math.abs(n-Math.round(n))<1e-9
const scale=21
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
/** Points mode: f labels to the right of their dots, g labels to the left, nudged up or down to stay clear of other labels and dots. */
function sideLabels(points:{x:number;y:number;text:string;curve:'f'|'g'}[],dots:{x:number;y:number}[]):CoordinateLabel[]{
 const placed:CoordinateLabel[]=[],size=15,height=size+5
 const overlap=(a:{left:number;top:number;width:number;height:number},b:{left:number;top:number;width:number;height:number})=>Math.max(0,Math.min(a.left+a.width,b.left+b.width)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.top+a.height,b.top+b.height)-Math.max(a.top,b.top))
 for(const p of [...points].sort((a,b)=>a.y-b.y)){
  const width=p.text.length*size*.6+4,first=p.curve==='f'?1:-1
  let best:CoordinateLabel|null=null,bestCost=Infinity
  for(const side of [first,-first])for(const dy of [0,-14,14,-28,28,-42,42]){
   const left=Math.max(42,Math.min(458-width,side>0?p.x+10:p.x-10-width)),top=Math.max(42,Math.min(458-height,p.y-height/2+dy)),box={left,top,width,height}
   const cost=placed.reduce((sum,l)=>sum+overlap(box,{left:l.left-2,top:l.top-2,width:l.width+4,height:l.height+4}),0)*10+dots.reduce((sum,d)=>sum+overlap(box,{left:d.x-7,top:d.y-7,width:14,height:14}),0)*10+Math.abs(dy)+(side===first?0:30)
   if(cost<bestCost){bestCost=cost;best={...p,...box}}
  }
  placed.push(best!)
 }
 return placed
}
/** x always runs −10…10. `yExtent` zooms the y-axis only (−yExtent…yExtent, default 10), so tall stretched points come into view without crowding x.
 *  `showPoints` shows and labels parent inputs 0…4 on f and their images on g, as if each were tapped. */
export default function ExplorerGraph({family,values,pinned,onToggle,lag=false,yExtent=10,showPoints=false}:{family:ExplorerFamily;values:Vars;pinned:number[];onToggle:(t:number)=>void;lag?:boolean;yExtent?:number;showPoints?:boolean}){
 const curve=useLaggedCurve(values,lag)
 const yScale=210/yExtent,sx=(x:number)=>250+x*scale,sy=(y:number)=>250-y*yScale,yGrid=yExtent/10,extent=10
 const xLines=Array.from({length:21},(_,i)=>i-10),yLines=Array.from({length:21},(_,i)=>(i-10)*yGrid)
 const xNumbers=xLines.filter(n=>n!==0&&Math.abs(n)<10&&n%2===0),yNumbers=yLines.filter(n=>n!==0&&Math.abs(n)<yExtent&&Math.round(n/yGrid)%2===0)
 const targets:{t:number;x:number;y:number}[]=[]
 for(let x=-extent;x<=extent;x++){
  const y=parentY(family,x);if(y!==null&&whole(y)&&Math.abs(y)<=yExtent)targets.push({t:x,x,y})
  const gy=childY(family,x,values);if(gy!==null&&whole(gy)&&Math.abs(gy)<=yExtent)targets.push({t:parentInput(x,values),x,y:gy})
 }
 function tap(e:PointerEvent<SVGSVGElement>){e.preventDefault();const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),nearest=targets.map(v=>({v,d:Math.hypot(sx(v.x)-p.x,sy(v.y)-p.y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<17)onToggle(nearest.v.t)}
 // Points mode: parent inputs 0…4 (the right half; the left mirrors it for these parents), plus any tapped ones
 const shown=showPoints?[...new Set([...pinned,0,1,2,3,4])]:pinned
 const pairs=shown.map(t=>mapPoint(family,t,values)).filter(m=>m!==null)
 const visible=(p:{x:number;y:number})=>Math.abs(p.x)<=extent&&Math.abs(p.y)<=yExtent
 const anchors=pairs.flatMap(m=>[...(visible(m.parent)?[{x:sx(m.parent.x),y:sy(m.parent.y),text:pointLabel(m.parent.x,m.parent.y),curve:'f' as const,t:m.parent.x}]:[]),...(visible(m.child)&&!(showPoints&&m.child.x===m.parent.x&&m.child.y===m.parent.y)?[{x:sx(m.child.x),y:sy(m.child.y),text:pointLabel(m.child.x,m.child.y),curve:'g' as const,t:m.parent.x}]:[])])
 // Axis numbers count as obstacles so labels do not cover them
 const axisMarks=[...xNumbers.map(n=>({x:sx(n),y:sy(0)+11})),...yNumbers.map(n=>({x:sx(0)-12,y:sy(n)})),{x:sx(0)-8,y:sy(0)+11}]
 const labels=showPoints?sideLabels(anchors,[...anchors,...axisMarks]):coordinateLabels(anchors,{fontSize:13})
 return <svg className={`a2x-graph ${lag?'a2x-lead':''}`} viewBox="22 22 456 456" role="group" aria-label="Parent f dashed blue and transformed g solid red. Tap an integer point on either curve to label it and its matching point." onPointerDown={tap}>
  <defs><clipPath id="a2x-clip"><rect x="40" y="40" width="420" height="420"/></clipPath><marker id="a2x-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#8a6d3b" strokeWidth="1.6"/></marker></defs>
  <rect x="40" y="40" width="420" height="420" fill="white"/>
  {xLines.map(n=><path key={'x'+n} d={`M ${sx(n)} 40 V 460`} stroke="#d4dee6" strokeWidth="1"/>)}{yLines.map(n=><path key={'y'+n} d={`M 40 ${sy(n)} H 460`} stroke="#d4dee6" strokeWidth="1"/>)}
  <path d="M 32 250 H 468 M 250 468 V 32" stroke="#37536d" strokeWidth="2"/>
  <path d="M468 250l-9-5v10zM32 250l9-5v10zM250 32l-5 9h10zM250 468l-5-9h10z" fill="#37536d"/>
  <g className="a2x-axis-numbers" aria-hidden="true">{xNumbers.map(n=><text key={'x'+n} x={sx(n)} y={sy(0)+16} textAnchor="middle">{n}</text>)}{yNumbers.map(n=><text key={'y'+n} x={sx(0)-6} y={sy(n)+4} textAnchor="end">{n}</text>)}<text x={sx(0)-6} y={sy(0)+16} textAnchor="end">0</text></g>
  <text className="a2x-axis-name" x="470" y="240">x</text><text className="a2x-axis-name" x="258" y="34">y</text>
  <g clipPath="url(#a2x-clip)">
   <g transform={`translate(250 250) scale(${scale} ${yScale})`}>
    {curveSegments(family,identityVars,Math.max(10,yExtent)).map((d,i)=><path key={'f'+i} d={d} fill="none" stroke="#245ecb" strokeWidth="2.9" strokeDasharray="6.7 4.6" vectorEffect="non-scaling-stroke" pointerEvents="none"/>)}
    {curveSegments(family,curve,Math.max(10,yExtent)).map((d,i)=><path key={'g'+i} d={d} fill="none" stroke="#b84d13" strokeWidth="3.15" vectorEffect="non-scaling-stroke" pointerEvents="none"/>)}
   </g>
   {pairs.map(m=>Math.hypot(m.parent.x-m.child.x,m.parent.y-m.child.y)>.4&&<path key={'link'+m.parent.x} d={`M ${sx(m.parent.x)} ${sy(m.parent.y)} L ${sx(m.child.x)} ${sy(m.child.y)}`} stroke="#8a6d3b" strokeWidth="1.4" strokeDasharray="4 4" markerEnd="url(#a2x-arrow)" pointerEvents="none"/>)}
   {targets.filter(p=>p.t===p.x&&parentY(family,p.x)===p.y).map(p=><circle key={`hit-${p.x}`} cx={sx(p.x)} cy={sy(p.y)} r="9" fill="transparent" role="button" tabIndex={0} aria-label={`Parent point ${pointLabel(p.x,p.y)}`} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onToggle(p.t)}}}/>)}
   {pairs.map(m=><g key={'pts'+m.parent.x} pointerEvents="none"><circle className="a2x-point" cx={sx(m.parent.x)} cy={sy(m.parent.y)} r="6" fill="#245ecb" stroke="white" strokeWidth="2"/><circle className="a2x-point" cx={sx(m.child.x)} cy={sy(m.child.y)} r="6" fill="#b84d13" stroke="white" strokeWidth="2"/></g>)}
   {labels.map((l,i)=>{const cx=Math.max(l.left,Math.min(l.left+l.width,l.x)),cy=Math.max(l.top,Math.min(l.top+l.height,l.y));return Math.hypot(cx-l.x,cy-l.y)>14?<path key={'lead'+i} d={`M ${l.x} ${l.y} L ${cx} ${cy}`} stroke={l.curve==='f'?'#174aa5':'#943b0c'} strokeWidth="1.2" opacity=".7" pointerEvents="none"/>:null})}
   {labels.map((l,i)=><g key={i} pointerEvents="none"><text x={l.left+l.width/2} y={l.top+13} textAnchor="middle" fontSize={showPoints?15:13} fontWeight="700" fontFamily="Arial, sans-serif" fill={l.curve==='f'?'#174aa5':'#943b0c'} stroke="white" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">{l.text}</text></g>)}
  </g>
 </svg>
}
