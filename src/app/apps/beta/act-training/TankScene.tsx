'use client'
/** Lesson tank with an optional volume-vs-time graph drawn in the SAME svg, so the tank's gallon scale and the
 *  graph's y-axis line up exactly. Big, easy-to-read labels; IN (top) and OUT (bottom) valves show a moving
 *  stream while they are open. Pure drawing: the parent owns the time and the volume. */
export type TankLine={start:number;rate:number;tEnd:number;color:string;live?:boolean}
export type TankSpot='gallons'|'minutes'|'rate'|null
const top=60,bottom=350,tankL=70,tankR=250,gx0=360,gx1=730
const fmt=(v:number)=>Number.isInteger(v)?String(v):v.toFixed(1)

export default function TankScene({volume,capacity,inRate=0,outRate=0,minutes,graph,levels=[],spot=null,note,word}:{volume:number;capacity:number;inRate?:number;outRate?:number;minutes?:number;graph?:{xMax:number;lines:TankLine[]};levels?:number[];spot?:TankSpot;note?:string;word:(en:string)=>string}){
 const y=(v:number)=>bottom-(bottom-top)*Math.max(0,Math.min(capacity,v))/capacity,level=y(volume),ticks=[0,.2,.4,.6,.8,1].map(f=>f*capacity)
 const x=(t:number)=>graph?gx0+(gx1-gx0)*t/graph.xMax:0,width=graph?760:330,inOpen=inRate>0,outOpen=outRate>0,mid=note?bottom-50:(top+bottom)/2
 const label=`${word('Gallons in tank')}: ${fmt(volume)}. ${inOpen?`${word('IN')} ${word('open')} ${inRate} ${word('gal/min')}.`:''} ${outOpen?`${word('OUT')} ${word('open')} ${outRate} ${word('gal/min')}.`:''}`
 return <svg className="acttank" viewBox={`0 0 ${width} 430`} role="img" aria-label={label}>
  <defs><linearGradient id="acttank-punch" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ff6b5f"/><stop offset="1" stopColor="#c8203a"/></linearGradient><clipPath id="acttank-clip"><rect x={tankL} y={top} width={tankR-tankL} height={bottom-top} rx="14"/></clipPath></defs>
  {/* IN pipe and valve */}
  <path d={`M 8 30 H 120 V ${top+2}`} fill="none" stroke="#8ea3b5" strokeWidth="18" strokeLinejoin="round"/><path d={`M 8 30 H 120 V ${top+2}`} fill="none" stroke="#e4ecf2" strokeWidth="10" strokeLinejoin="round"/>
  <g transform="translate(60,30)"><circle r="15" fill={inOpen?'#1f9d55':'#c0392b'} stroke="#fff" strokeWidth="3"/><path d="M -9 0 H 9" stroke="#fff" strokeWidth="4" transform={`rotate(${inOpen?90:0})`}/></g>
  <text x="8" y="14" className="acttank-tag">{word('IN')} · {word(inOpen?'open':'closed')}{inOpen?` · ${inRate} ${word('gal/min')}`:''}</text>
  {/* tank body */}
  <rect x={tankL} y={top} width={tankR-tankL} height={bottom-top} rx="14" fill="#f3f7fb" stroke="#33506b" strokeWidth="4"/>
  <g clipPath="url(#acttank-clip)"><rect x={tankL} y={level} width={tankR-tankL} height={bottom-level} fill="url(#acttank-punch)"/>{volume>0&&<path d={`M ${tankL} ${level+2} Q ${tankL+45} ${level-4} ${tankL+90} ${level+2} T ${tankR} ${level+2}`} stroke="#ffc2bb" strokeWidth="3" fill="none"/>}
   {inOpen&&<path className="acttank-stream" d={`M 120 ${top} V ${Math.max(top+10,level)}`} stroke="#ff5a4e" strokeWidth="10"/>}</g>
  {/* OUT pipe and valve at the bottom */}
  <path d={`M 110 ${bottom-2} V 380 H 10`} fill="none" stroke="#8ea3b5" strokeWidth="18" strokeLinejoin="round"/><path d={`M 110 ${bottom-2} V 380 H 10`} fill="none" stroke="#e4ecf2" strokeWidth="10" strokeLinejoin="round"/>
  {outOpen&&<path className="acttank-stream" d="M 14 388 V 425" stroke="#ff5a4e" strokeWidth="10"/>}
  <g transform="translate(60,380)"><circle r="15" fill={outOpen?'#1f9d55':'#c0392b'} stroke="#fff" strokeWidth="3"/><path d="M -9 0 H 9" stroke="#fff" strokeWidth="4" transform={`rotate(${outOpen?90:0})`}/></g>
  <text x="140" y="386" className="acttank-tag">{word('OUT')} · {word(outOpen?'open':'closed')}{outOpen?` · ${outRate} ${word('gal/min')}`:''}</text>
  {/* gallon scale on the right edge of the tank, shared with the graph */}
  <g className={spot==='gallons'?'acttank-spot':''}>{ticks.map(v=><g key={v}><path d={`M ${tankR} ${y(v)} h 14`} stroke="#33506b" strokeWidth="2"/><text x={tankR+18} y={y(v)+6} className="acttank-scale">{fmt(v)}</text></g>)}
   <text x={tankR+4} y={top-14} className="acttank-axis">{word('gallons')}</text></g>
  <rect x={tankL+28} y={mid-34} width={tankR-tankL-56} height="64" rx="12" fill="#ffffffee"/>
  <text x={(tankL+tankR)/2} y={mid+2} textAnchor="middle" className="acttank-big">{fmt(volume)}</text><text x={(tankL+tankR)/2} y={mid+22} textAnchor="middle" className="acttank-small">{word('gallons')}</text>
  {minutes!==undefined&&<g className={spot==='minutes'?'acttank-spot':''}><rect x={tankL} y={402} width="170" height="26" rx="8" fill="#13294b"/><text x={tankL+85} y={420} textAnchor="middle" className="acttank-clock">⏱ {minutes.toFixed(1)} {word('min')}</text></g>}
  {spot==='rate'&&<rect x="2" y="0" width="230" height="44" rx="8" className="acttank-ring"/>}
  {spot==='gallons'&&<rect x={tankR-4} y={top-34} width="72" height={bottom-top+52} rx="10" className="acttank-ring"/>}
  {spot==='minutes'&&<rect x={tankL-4} y="398" width="178" height="34" rx="10" className="acttank-ring"/>}
  {note&&<foreignObject x={tankL+6} y={top+8} width={tankR-tankL-12} height="170"><p className="acttank-note">{note}</p></foreignObject>}
  {graph&&<g className="acttank-graph">
   {ticks.map(v=><path key={v} d={`M ${gx0} ${y(v)} H ${gx1}`} stroke="#dbe4ec"/>)}
   {Array.from({length:6},(_,i)=>graph.xMax*i/5).map(t=><g key={t}><path d={`M ${x(t)} ${top} V ${bottom}`} stroke="#dbe4ec"/><text x={x(t)} y={bottom+24} textAnchor="middle" className="acttank-scale">{fmt(t)}</text></g>)}
   <path d={`M ${gx0} ${top-6} V ${bottom} H ${gx1+8}`} fill="none" stroke="#33506b" strokeWidth="2.5"/>
   {ticks.map(v=><path key={v} d={`M ${gx0-6} ${y(v)} h 6`} stroke="#33506b" strokeWidth="2"/>)}
   <path d={`M ${tankR+66} ${y(volume)} H ${gx0}`} stroke="#c8203a" strokeDasharray="3 5" strokeWidth="1.5"/>
   <text x={(gx0+gx1)/2} y={bottom+50} textAnchor="middle" className="acttank-axis">{word('Time (minutes)')}</text>
   {levels.map(L=><g key={L}><path d={`M ${gx0} ${y(L)} H ${gx1}`} stroke="#6b7c8f" strokeDasharray="8 7" strokeWidth="2"/><text x={gx1+4} y={y(L)+5} className="acttank-small">{L}</text></g>)}
   {graph.lines.map((l,k)=>{const tEnd=Math.min(l.tEnd,graph.xMax),v=(t:number)=>l.start+l.rate*t,dots=Array.from({length:Math.floor(tEnd+1e-9)+1},(_,i)=>i)
    return <g key={k}><path d={`M ${x(0)} ${y(v(0))} L ${x(tEnd)} ${y(v(tEnd))}`} stroke={l.color} strokeWidth={l.live?5:4} fill="none" strokeLinecap="round"/>{dots.map(i=><circle key={i} cx={x(i)} cy={y(v(i))} r="4.5" fill={l.color} stroke="#fff" strokeWidth="1.5"/>)}
     {levels.map(L=>{if(l.rate===0)return null;const t=(L-l.start)/l.rate;return t>0&&t<=tEnd+1e-9?<g key={L}><circle cx={x(t)} cy={y(L)} r="7" fill="#fff" stroke={l.color} strokeWidth="3"/>{l.live&&<text x={x(t)+8} y={y(L)-9} className="acttank-pt">({fmt(t)}, {L})</text>}</g>:null})}</g>})}
  </g>}
 </svg>
}
