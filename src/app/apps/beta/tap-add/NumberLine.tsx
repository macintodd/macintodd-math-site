'use client'
/** Number line that follows the count: one hop per tap, larger-number hops in green (solid), smaller-number hops in orange (dashed). */
export function NumberLine({first:top,second:bottom,count,compact=false}:{first:number;second:number;count:number;compact?:boolean}){
 const max=top+bottom<=10?10:20,W=640,L=34,R=W-34,y=compact?70:110,step=(R-L)/max,x=(k:number)=>L+k*step
 const hops=Array.from({length:count},(_,k)=>k+1)
 const h=compact?112:190
 return <svg className={`ta-line ${compact?'ta-line-compact':''}`} viewBox={`0 0 ${W} ${h}`} role="img" aria-label={`Number line from 0 to ${max}. The counter is on ${count}.`}>
  <line x1={L-14} x2={R+14} y1={y} y2={y} className="ta-line-axis"/>
  <path d={`M${L-14} ${y} l10 -7 m-10 7 l10 7 M${R+14} ${y} l-10 -7 m10 7 l-10 7`} className="ta-line-axis"/>
  {Array.from({length:max+1},(_,k)=><g key={k}>
   <line x1={x(k)} x2={x(k)} y1={y-9} y2={y+9} className={`ta-line-tick ${k===count?'ta-line-tick-on':''}`}/>
   <text x={x(k)} y={y+(compact?28:34)} textAnchor="middle" className={`ta-line-num ${k===count&&count>0?'ta-line-num-on':''} ${k===top&&count>=top&&count>0?'ta-line-num-top':''}`}>{k}</text>
  </g>)}
  {hops.map(k=>{const a=x(k-1),b=x(k),peak=y-Math.min(step*0.9,compact?34:54),blue=k<=top
   return <path key={k} d={`M${a} ${y-4} Q${(a+b)/2} ${peak} ${b} ${y-4}`} className={`ta-hop ${blue?'ta-hop-top':'ta-hop-bottom'} ${k===count?'ta-hop-new':''}`}/>})}
  {!compact&&count>=top&&top>0&&<g className="ta-brace ta-brace-top"><path d={`M${x(0)} ${y+52} q0 10 10 10 H${x(top)-10} q10 0 10 -10`}/><text x={(x(0)+x(top))/2} y={y+80} textAnchor="middle">{top}</text></g>}
  {!compact&&count>top&&<g className="ta-brace ta-brace-bottom"><path d={`M${x(top)} ${y+52} q0 10 10 10 H${x(count)-10} q10 0 10 -10`}/><text x={(x(top)+x(count))/2} y={y+80} textAnchor="middle">{count-top}</text></g>}
  <g className="ta-bug" style={{transform:`translate(${x(count)}px, ${y-(compact?20:24)}px)`}} aria-hidden="true">
   <ellipse cx="0" cy="6" rx="15" ry="12" fill="#3fae5a" stroke="#1d5e2e" strokeWidth="2"/>
   <circle cx="-6" cy="-5" r="6" fill="#fff" stroke="#1d5e2e" strokeWidth="2"/><circle cx="6" cy="-5" r="6" fill="#fff" stroke="#1d5e2e" strokeWidth="2"/>
   <circle cx="-5" cy="-4" r="2.6" fill="#1b2430"/><circle cx="7" cy="-4" r="2.6" fill="#1b2430"/>
   <path d="M-6 10 q6 5 12 0" fill="none" stroke="#1d5e2e" strokeWidth="2" strokeLinecap="round"/>
  </g>
 </svg>
}
