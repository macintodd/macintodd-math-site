'use client'
import type {Plot,Pt} from '@/lib/s1-extra-practice'
import {onTarget} from '@/lib/s1-extra-practice'

/** Tap-to-plot coordinate grid with equal units. Taps snap to whole-number points; tapping a point again removes it.
 *  After checking, the correct graph is drawn and each plotted point turns green (on the graph) or red (off it). */
export default function PlotGrid({plot,points,onChange,checked,disabled}:{plot:Plot;points:Pt[];onChange:(p:Pt[])=>void;checked:boolean;disabled:boolean}){
 const R=plot.range,size=420,pad=22,u=(size-2*pad)/(2*R),sx=(x:number)=>pad+(x+R)*u,sy=(y:number)=>pad+(R-y)*u
 const ticks=Array.from({length:2*R+1},(_,i)=>i-R),t=plot.target
 function tap(e:React.PointerEvent<SVGSVGElement>){
  if(disabled||checked)return
  const box=e.currentTarget.getBoundingClientRect(),scale=size/box.width
  const x=Math.round(((e.clientX-box.left)*scale-pad)/u-R),y=Math.round(R-((e.clientY-box.top)*scale-pad)/u)
  if(Math.abs(x)>R||Math.abs(y)>R)return
  const i=points.findIndex(p=>p.x===x&&p.y===y)
  if(i>=0)onChange(points.filter((_,j)=>j!==i))
  else if(points.length<plot.need)onChange([...points,{x,y}])
  else onChange([...points.slice(1),{x,y}])
 }
 const curve=(()=>{
  if(!checked||t.kind==='points')return ''
  if(t.kind==='vline')return `M${sx(t.x)} ${pad}V${size-pad}`
  if(t.kind==='line')return `M${sx(-R-1)} ${sy(t.m*(-R-1)+t.b)}L${sx(R+1)} ${sy(t.m*(R+1)+t.b)}`
  const xs:number[]=[];for(let x=-R-1;x<=R+1.0001;x+=0.05)xs.push(x);xs.push(t.h);xs.sort((a,b)=>a-b)
  return xs.map((x,i)=>{const y=t.kind==='quad'?t.a*(x-t.h)**2+t.k:t.a*Math.abs(x-t.h)+t.k;return `${i?'L':'M'}${sx(x).toFixed(1)} ${sy(Math.max(-3*R,Math.min(3*R,y))).toFixed(1)}`}).join('')
 })()
 // Line preview through two plotted points before checking (lines only), so students see what they drew.
 const preview=!checked&&(t.kind==='line'||t.kind==='vline')&&points.length===2&&!(points[0].x===points[1].x&&points[0].y===points[1].y)?(()=>{
  const [a,b]=points;if(a.x===b.x)return `M${sx(a.x)} ${pad}V${size-pad}`
  const m=(b.y-a.y)/(b.x-a.x),c=a.y-m*a.x;return `M${sx(-R-1)} ${sy(m*(-R-1)+c)}L${sx(R+1)} ${sy(m*(R+1)+c)}`})():''
 return <div className="xp-plot">
  <svg viewBox={`0 0 ${size} ${size}`} role="application" aria-label={`Coordinate grid from ${-R} to ${R}. Tap to plot a point. ${points.length} of ${plot.need} points plotted${points.length?': '+points.map(p=>`(${p.x}, ${p.y})`).join(', '):''}.`} onPointerDown={tap} className={disabled||checked?'':'xp-plot-live'}>
   <defs><clipPath id="xp-plot-clip"><rect x={pad} y={pad} width={size-2*pad} height={size-2*pad}/></clipPath></defs>
   <rect x={pad} y={pad} width={size-2*pad} height={size-2*pad} fill="#fff"/>
   {ticks.map(v=><path key={v} d={`M${sx(v)} ${pad}V${size-pad}M${pad} ${sy(v)}H${size-pad}`} stroke="#dfe7ee" strokeWidth="1"/>)}
   <path d={`M${pad} ${sy(0)}H${size-pad}M${sx(0)} ${pad}V${size-pad}`} stroke="#33475b" strokeWidth="1.8"/>
   {ticks.filter(v=>v!==0&&v%2===0).map(v=><g key={`l${v}`} className="eoc-tick"><text x={sx(v)} y={sy(0)+15} textAnchor="middle">{v}</text><text x={sx(0)-5} y={sy(v)+4} textAnchor="end">{v}</text></g>)}
   <g clipPath="url(#xp-plot-clip)">
    {preview&&<path d={preview} fill="none" stroke="#8aa6c4" strokeWidth="2.5" strokeDasharray="8 6"/>}
    {curve&&<path d={curve} fill="none" stroke="#1f5fa8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>}
   </g>
   {checked&&(t.kind==='abs'||t.kind==='quad')&&!points.some(p=>p.x===t.h&&p.y===t.k)&&(()=>{const vx=sx(t.h),vy=sy(t.k),up=t.a>0,dy=up?62:-62,lx=vx+(t.h>R-4?-14:14),ly=vy+dy
    return <g className="xp-arrow" aria-label={`The vertex is at (${t.h}, ${t.k}).`} role="img"><path d={`M${lx} ${ly}L${vx+(lx>vx?5:-5)} ${vy+(up?12:-12)}`} stroke="#b23a2a" strokeWidth="3.5" strokeLinecap="round"/><path d={`M${vx} ${vy+(up?6:-6)}l${-7} ${up?14:-14}l14 0z`} fill="#b23a2a"/><circle cx={vx} cy={vy} r="7" fill="none" stroke="#b23a2a" strokeWidth="3"/><text x={lx} y={ly+(up?18:-8)} textAnchor="middle" className="xp-arrow-label">{`vertex (${t.h}, ${t.k})`}</text></g>})()}
   {checked&&t.kind==='points'&&t.pts.filter(q=>!points.some(p=>p.x===q.x&&p.y===q.y)).map(q=><g key={`want${q.x},${q.y}`}><circle cx={sx(q.x)} cy={sy(q.y)} r="9" fill="none" stroke="#1f5fa8" strokeWidth="3" strokeDasharray="4 3"/><text x={sx(q.x)+11} y={sy(q.y)+18} className="xp-plot-label xp-plot-want">{`(${q.x}, ${q.y})`}</text></g>)}
   {points.map((p,i)=>{const ok=onTarget(t,p);return <g key={`${p.x},${p.y}`}><circle cx={sx(p.x)} cy={sy(p.y)} r="9" fill={checked?(ok?'#16713e':'#b23a2a'):'#0f3460'} stroke="#fff" strokeWidth="2.5"/><text x={sx(p.x)+11} y={sy(p.y)-10} className="xp-plot-label">{`(${p.x}, ${p.y})`}</text>{!checked&&<text x={sx(p.x)} y={sy(p.y)+4} textAnchor="middle" className="xp-plot-n" aria-hidden="true">{i+1}</text>}</g>})}
  </svg>
  <div className="xp-plot-bar"><span>{`Points: ${points.length} of ${plot.need}`}</span>{!checked&&points.length>0&&<button type="button" className="eoc-btn eoc-btn-small" disabled={disabled} onClick={()=>onChange([])}>Clear points</button>}</div>
 </div>
}
