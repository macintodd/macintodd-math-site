'use client'
import Punch,{Glass,PipeFlow,Pour} from './Punch'
/** Lesson tank with an optional volume-vs-time graph drawn in the SAME svg, so the tank's gallon scale and the
 *  graph's y-axis line up exactly. Big, easy-to-read labels; IN (top) and OUT (bottom) valves show a moving
 *  stream while they are open. Pure drawing: the parent owns the time and the volume. */
export type TankLine={start:number;rate:number;tEnd:number;color:string;live?:boolean;end?:string}
export type TankSpot='gallons'|'minutes'|'rate'|null
const top=60,bottom=350,tankL=70,tankR=250,gx0=360,gx1=730
const fmt=(v:number)=>Number.isInteger(v)?String(v):v.toFixed(1)

export default function TankScene({volume,capacity,inRate=0,outRate=0,minutes,graph,levels=[],spot=null,note,word,valveRate,pointer=null,replay,onValve,valveLabel,origin,yAxis,clock,pulse=false,blinkUnits=false,pointerLabel}:{
 /** Caption over the time the valve has been open. The clock sits left of the tank, or over the graph. */clock?:string;/** The punch pulses to draw the eye. */pulse?:boolean;/** The word gallons at the top of the scale (or the IN label, for the rate) blinks. */blinkUnits?:boolean;/** Word above the flashing arrow. */pointerLabel?:string;
 /** Shown on the IN valve while it is closed, so the rate can be read before it opens. */valveRate?:number;/** A flashing arrow at the starting amount on the scale, or at the IN valve. */pointer?:'start'|'rate'|null;/** A button under the clock that plays the filling again (only with the clock beside the tank). */replay?:{label:string;go:()=>void;busy:boolean};/** Makes the IN valve a button. */onValve?:()=>void;valveLabel?:string;/** Points at (0, 0) on the graph with this caption. */origin?:string;yAxis?:string;volume:number;capacity:number;inRate?:number;outRate?:number;minutes?:number;graph?:{xMax:number;lines:TankLine[]};levels?:number[];spot?:TankSpot;note?:string;word:(en:string)=>string}){
 const y=(v:number)=>bottom-(bottom-top)*Math.max(0,Math.min(capacity,v))/capacity,level=y(volume),ticks=[0,.2,.4,.6,.8,1].map(f=>f*capacity)
 const x=(t:number)=>graph?gx0+(gx1-gx0)*t/graph.xMax:0,width=graph?760:380,inOpen=inRate>0,shownRate=inRate||valveRate||0,outOpen=outRate>0,mid=note?bottom-50:(top+bottom)/2
 const label=`${word('Gallons in tank')}: ${fmt(volume)}. ${inOpen?`${word('IN')} ${word('open')} ${inRate} ${word('gal/min')}.`:''} ${outOpen?`${word('OUT')} ${word('open')} ${outRate} ${word('gal/min')}.`:''}`
 return <svg className="acttank" viewBox={clock&&!graph?`-124 0 ${width+116} 430`:`0 0 ${width} 430`} role="img" aria-label={label}>
  <defs><clipPath id="acttank-clip"><rect x={tankL} y={top} width={tankR-tankL} height={bottom-top} rx="14"/></clipPath></defs>
  {/* IN pipe and valve */}
  <path d={`M 8 30 H 120 V ${top+2}`} fill="none" stroke="#8ea3b5" strokeWidth="18" strokeLinejoin="round"/><path d={`M 8 30 H 120 V ${top+2}`} fill="none" stroke="#e4ecf2" strokeWidth="10" strokeLinejoin="round"/><PipeFlow d={`M 8 30 H 120 V ${top+2}`} on={inOpen}/>
  <g transform="translate(60,30)"><circle r="15" fill={inOpen?'#1f9d55':'#c0392b'} stroke="#fff" strokeWidth="3"/><path d="M -9 0 H 9" stroke="#fff" strokeWidth="4" transform={`rotate(${inOpen?90:0})`}/></g>
  <text x="8" y="14" className={`acttank-tag ${blinkUnits&&pointer==='rate'?'acttank-blink':''}`}>{word('IN')} · {word(inOpen?'open':'closed')}{shownRate?` · ${shownRate} ${word('gal/min')}`:''}</text>
  {onValve&&<g role="button" tabIndex={0} aria-label={valveLabel} className="acttank-valve" onClick={onValve} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onValve()}}}><circle cx="60" cy="30" r="26" fill="transparent"/><circle cx="60" cy="30" r="15" className="acttank-ring"/></g>}
  {/* tank body */}
  <rect x={tankL} y={top} width={tankR-tankL} height={bottom-top} rx="14" fill="#f3f7fb" stroke="#33506b" strokeWidth="4"/>
  <g clipPath="url(#acttank-clip)"><Punch x0={tankL} x1={tankR} bottom={bottom} level={level} snap flow={{x:120,y:top,rate:inOpen?inRate:0}} pulse={pulse}/><Glass x0={tankL} x1={tankR} top={top} bottom={bottom}/></g>
  <rect x={tankL} y={top} width={tankR-tankL} height={bottom-top} rx="14" fill="none" stroke="#33506b" strokeWidth="4"/>
  {/* OUT pipe and valve at the bottom */}
  <path d={`M 110 ${bottom-2} V 380 H 10`} fill="none" stroke="#8ea3b5" strokeWidth="18" strokeLinejoin="round"/><path d={`M 110 ${bottom-2} V 380 H 10`} fill="none" stroke="#e4ecf2" strokeWidth="10" strokeLinejoin="round"/>
  <PipeFlow d={`M 110 ${bottom-2} V 380 H 10`} on={outOpen}/><Pour x={14} y={386} y1={430} rate={outRate}/>
  <g transform="translate(60,380)"><circle r="15" fill={outOpen?'#1f9d55':'#c0392b'} stroke="#fff" strokeWidth="3"/><path d="M -9 0 H 9" stroke="#fff" strokeWidth="4" transform={`rotate(${outOpen?90:0})`}/></g>
  <text x="140" y="386" className="acttank-tag">{word('OUT')} · {word(outOpen?'open':'closed')}{outOpen?` · ${outRate} ${word('gal/min')}`:''}</text>
  {/* gallon scale on the right edge of the tank, shared with the graph */}
  <g className={spot==='gallons'?'acttank-spot':''}>{ticks.map(v=><g key={v}><path d={`M ${tankR} ${y(v)} h 14`} stroke="#33506b" strokeWidth="2"/><text x={tankR+18} y={y(v)+6} className="acttank-scale">{fmt(v)}</text></g>)}
   <text x={tankR+4} y={top-14} className={`acttank-axis ${blinkUnits&&pointer==='start'?'acttank-blink':''}`}>{word('gallons')}</text></g>
  <rect x={tankL+71} y={mid-34} width="100" height="64" rx="12" fill="#ffffffee"/>
  <text x={tankL+121} y={mid+2} textAnchor="middle" className="acttank-big">{fmt(volume)}</text><text x={tankL+121} y={mid+22} textAnchor="middle" className="acttank-small">{word('gallons')}</text>
  {minutes!==undefined&&(clock?<g transform={graph?`translate(${gx1-230} -2)`:`translate(-120 150)`}><rect width={graph?158:172} height={graph?46:104} rx="12" fill="#13294b"/>{graph?<><text x="79" y="16" textAnchor="middle" className="acttank-cap">{clock}</text><text x="79" y="39" textAnchor="middle" className="acttank-time acttank-time-s">{minutes.toFixed(1)} {word('min')}</text></>:<><foreignObject x="6" y="8" width="160" height="42"><p className="acttank-cap-p">{clock}</p></foreignObject><text x="86" y="86" textAnchor="middle" className="acttank-time">{minutes.toFixed(1)} {word('min')}</text></>}</g>:<g className={spot==='minutes'?'acttank-spot':''}><rect x={tankL} y={402} width="170" height="26" rx="8" fill="#13294b"/><text x={tankL+85} y={420} textAnchor="middle" className="acttank-clock">⏱ {minutes.toFixed(1)} {word('min')}</text></g>)}
  {replay&&clock&&!graph&&<g transform="translate(-120 266)" role="button" tabIndex={0} aria-label={replay.label} aria-disabled={replay.busy} className={`acttank-replay ${replay.busy?'acttank-replay-busy':''}`} onClick={()=>{if(!replay.busy)replay.go()}} onKeyDown={e=>{if((e.key==='Enter'||e.key===' ')&&!replay.busy){e.preventDefault();replay.go()}}}><rect width="172" height="54" rx="12"/><path d="M 41 21 A 11 11 0 1 0 43 31" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"/><path d="M 45 13 V 24 H 34 Z" fill="#fff"/><text x="58" y="34">{replay.label}</text></g>}
  {spot==='rate'&&<rect x="2" y="0" width="230" height="44" rx="8" className="acttank-ring"/>}
  {spot==='gallons'&&<rect x={tankR-4} y={top-34} width="72" height={bottom-top+52} rx="10" className="acttank-ring"/>}
  {spot==='minutes'&&<rect x={tankL-4} y="398" width="178" height="34" rx="10" className="acttank-ring"/>}
  {pointer==='start'&&<g className="acttank-point" transform={`translate(${tankR+54} ${level})`}><path d="M 0 0 l 18 -14 v 8 h 34 v 12 h -34 v 8 z" fill="#d9621f" stroke="#fff" strokeWidth="2"/>{pointerLabel&&<text x="27" y="-20" textAnchor="middle" className="acttank-ptr">{pointerLabel}</text>}</g>}
  {pointer==='rate'&&<g className="acttank-point" transform="translate(142 32)"><path d="M 0 0 l 18 -14 v 8 h 34 v 12 h -34 v 8 z" fill="#14663a" stroke="#fff" strokeWidth="2"/>{pointerLabel&&<text x="58" y="-9" className="acttank-ptr acttank-ptr-rate">{pointerLabel}</text>}</g>}
  {note&&<foreignObject x={tankL+6} y={top+8} width={tankR-tankL-12} height="170"><p className="acttank-note">{note}</p></foreignObject>}
  {graph&&<g className="acttank-graph">
   {ticks.map(v=><path key={v} d={`M ${gx0} ${y(v)} H ${gx1}`} stroke="#dbe4ec"/>)}
   {Array.from({length:6},(_,i)=>graph.xMax*i/5).map(t=><g key={t}><path d={`M ${x(t)} ${top} V ${bottom}`} stroke="#dbe4ec"/><text x={x(t)} y={bottom+24} textAnchor="middle" className="acttank-scale">{fmt(t)}</text></g>)}
   <path d={`M ${gx0} ${top-6} V ${bottom} H ${gx1+8}`} fill="none" stroke="#33506b" strokeWidth="2.5"/>
   {ticks.map(v=><path key={v} d={`M ${gx0-6} ${y(v)} h 6`} stroke="#33506b" strokeWidth="2"/>)}
   <path d={`M ${tankR+66} ${y(volume)} H ${gx0}`} stroke="#c8203a" strokeDasharray="3 5" strokeWidth="1.5"/>
   <text x={(gx0+gx1)/2} y={bottom+50} textAnchor="middle" className="acttank-axis">{word('Time (minutes)')}</text>
   {yAxis&&<text x={gx0} y={top-22} className="acttank-axis">{yAxis}</text>}
   {levels.map(L=><g key={L}><path d={`M ${gx0} ${y(L)} H ${gx1}`} stroke="#6b7c8f" strokeDasharray="8 7" strokeWidth="2"/><text x={gx1+4} y={y(L)+5} className="acttank-small">{L}</text></g>)}
   {graph.lines.map((l,k)=>{const tEnd=Math.min(l.tEnd,graph.xMax),v=(t:number)=>l.start+l.rate*t,dots=Array.from({length:Math.floor(tEnd+1e-9)+1},(_,i)=>i)
    return <g key={k}><path d={`M ${x(0)} ${y(v(0))} L ${x(tEnd)} ${y(v(tEnd))}`} stroke={l.color} strokeWidth={l.live?5:4} fill="none" strokeLinecap="round"/>{dots.map(i=><circle key={i} cx={x(i)} cy={y(v(i))} r="4.5" fill={l.color} stroke="#fff" strokeWidth="1.5"/>)}
     {levels.map(L=>{if(l.rate===0)return null;const t=(L-l.start)/l.rate;return t>0&&t<=tEnd+1e-9?<g key={L}><circle cx={x(t)} cy={y(L)} r="7" fill="#fff" stroke={l.color} strokeWidth="3"/>{l.live&&<text x={x(t)+8} y={y(L)-9} className="acttank-pt">({fmt(t)}, {L})</text>}</g>:null})}
     {l.end&&<text x={x(tEnd)-10} y={y(v(tEnd))-10} textAnchor="end" className="acttank-pt">{l.end}</text>}</g>})}
   {origin&&<g><circle cx={x(0)} cy={y(0)} r="9" fill="#d9621f" stroke="#fff" strokeWidth="3"/><circle cx={x(0)} cy={y(0)} r="16" className="acttank-ring"/><g className="acttank-point"><path d={`M ${x(0)+20} ${y(0)-16} L ${x(0)+66} ${y(0)-58}`} stroke="#d9621f" strokeWidth="6" strokeLinecap="round"/><path d={`M ${x(0)+14} ${y(0)-10} l 24 -6 l -14 -16 z`} fill="#d9621f"/></g><rect x={x(0)+56} y={y(0)-122} width="200" height="60" rx="10" fill="#fff" stroke="#d9621f" strokeWidth="3"/><text x={x(0)+156} y={y(0)-96} textAnchor="middle" className="acttank-origin">(0, 0)</text><text x={x(0)+156} y={y(0)-74} textAnchor="middle" className="acttank-axis">{origin}</text></g>}
  </g>}
 </svg>
}
