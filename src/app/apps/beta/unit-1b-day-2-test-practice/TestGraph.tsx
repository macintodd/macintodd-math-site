'use client'
import {useId} from 'react'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {lineFor} from '@/lib/day2-test-practice'
export default function TestGraph({index=1,triangle=false,count=10,points=[],onPoint}:{index?:number;triangle?:boolean;count?:number;points?:number[];onPoint?:(x:number)=>void}){
 const id=useId(),{translate:t}=useWidgetLanguage(),{m,b}=lineFor(index),sx=(x:number)=>220+x*23,sy=(y:number)=>220-y*23
 const run=index===0?7:5,rise=index===0?3:-3,end=b+rise,extent=Array.from({length:17},(_,i)=>i-8)
 const selectable=index===1?[-5,0,5]:[]
 return <svg className="dt-graph" viewBox="0 0 440 440" role="group" aria-label={t(triangle?'Line graph with counted rise and run':'Line graph. Tap an integer point on the line to show its coordinates.')}>
  <defs><clipPath id={id}><rect x="36" y="36" width="368" height="368"/></clipPath></defs>
  <rect x="36" y="36" width="368" height="368" fill="white"/>
  {extent.map(n=><g key={n}><path d={`M${sx(n)} 36V404M36 ${sy(n)}H404`} stroke={n===0?'#53677d':'#dce4eb'} strokeWidth={n===0?1.8:1}/>{n!==0&&n%2===0&&<><text x={sx(n)} y="237" textAnchor="middle">{n}</text><text x="211" y={sy(n)+4} textAnchor="end">{n}</text></>}</g>)}
  <text x="415" y="225">x</text><text x="225" y="25">y</text><path clipPath={`url(#${id})`} d={`M${sx(-8)} ${sy(-8*m+b)}L${sx(8)} ${sy(8*m+b)}`} stroke="#0f3460" strokeWidth="3.5" fill="none"/>
  {triangle&&<g className="dt-triangle"><path d={`M${sx(0)} ${sy(b)}H${sx(run)}V${sy(end)}`} fill="none" stroke="#a65324" strokeWidth="3" strokeDasharray="7 4"/>{Array.from({length:Math.min(count,run)},(_,n)=><g key={n}><path d={`M${sx(n+1)} ${sy(b)-5}v10`} stroke="#a65324" strokeWidth="2"/><text x={sx(n+.5)} y={sy(b)+(index===0?23:-12)} textAnchor="middle">{n+1}</text></g>)}{Array.from({length:Math.max(0,Math.min(count-run,Math.abs(rise)))},(_,n)=><text key={n} x={sx(run)+14} y={sy(b+Math.sign(rise)*(n+.5))+4}>{Math.sign(rise)*(n+1)}</text>)}<circle cx={sx(0)} cy={sy(b)} r="7" fill="#2f6b4f"/><circle cx={sx(run)} cy={sy(end)} r="7" fill="#a65324"/><path d={`M${sx(-3)} ${sy(b)-38}L${sx(0)-10} ${sy(b)-8}l-9 -1m9 1l-2 -9`} fill="none" stroke="#2f6b4f" strokeWidth="2.5"/><text x={sx(-5.5)} y={sy(b)-45} fill="#24563f">{t('y-intercept')} (0, {b})</text></g>}
  {selectable.map(x=>{const y=m*x+b,selected=points.includes(x);return <g key={x}>{selected&&<g><circle cx={sx(x)} cy={sy(y)} r="7" fill="#a65324" stroke="white" strokeWidth="2"/><rect x={sx(x)+9} y={sy(y)+8} width="78" height="25" fill="white" fillOpacity=".94" rx="3"/><text className="dt-coordinate" x={sx(x)+14} y={sy(y)+27}>({x}, {y})</text></g>}{onPoint&&<circle cx={sx(x)} cy={sy(y)} r="38" fill="transparent" role="button" tabIndex={0} aria-label={`${t('Toggle point')} (${x}, ${y})`} aria-pressed={selected} onClick={()=>onPoint(x)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPoint(x)}}}/>}</g>})}
 </svg>
}
