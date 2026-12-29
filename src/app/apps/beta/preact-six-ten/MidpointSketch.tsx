import type {RoundQuestion} from '@/lib/preact-rounds'
type Point=[number,number]
/** "Draw this sketch" for midpoint questions (teacher, Dec 29 2026): start, midpoint and stop on one line, with the
 *  same x-jump and y-jump drawn twice as a staircase (x label outside the step, y label inside it, so labels never overlap). Not to scale; it shows the direction and the equal jumps. */
export default function MidpointSketch({q,show}:{q:RoundQuestion<unknown>;show:(s:string)=>string}){
 if(!/^(missing-start|missing-start-vertical|midpoint|missing-stop)$/.test(q.variant))return null
 const {S,M,E,d}=q.data as {S:Point;M:Point;E:Point;d:Point},found=q.variant==='midpoint'?'M':q.variant==='missing-stop'?'E':'S'
 const sx=d[0]===0?0:Math.sign(d[0])*(d[1]===0?130:120),sy=d[1]===0?0:-Math.sign(d[1])*(d[0]===0?70:72)
 const m={x:240,y:118},s={x:m.x-sx,y:m.y-sy},e={x:m.x+sx,y:m.y+sy}
 const sign=(v:number)=>v<0?`−${-v}`:`+${v}`,pts=(p:Point)=>`(${p[0]}, ${p[1]})`
 const legs=(a:{x:number;y:number},b:{x:number;y:number},k:string)=>{const c={x:b.x,y:a.y}
  return <g key={k}>
   {sx!==0&&<><line x1={a.x} y1={a.y} x2={c.x} y2={c.y} className="ms-leg" markerEnd="url(#ms-arrow)"/><text x={(a.x+c.x)/2} y={a.y+(sy<0?24:-12)} className="ms-jump" textAnchor="middle">x: {sign(d[0])}</text></>}
   {sy!==0&&<><line x1={c.x} y1={c.y} x2={b.x} y2={b.y} className="ms-leg" markerEnd="url(#ms-arrow)"/><text x={c.x+(sx<0?10:-10)} y={(c.y+b.y)/2+6} className="ms-jump" textAnchor={sx<0?'start':'end'}>y: {sign(d[1])}</text></>}
  </g>}
 const label=(p:{x:number;y:number},name:string,value:Point,key:string)=>{
  const end=key==='M'?(sx===0?false:sx>0):key==='S'?sx>0:sx<0,dx=sx===0?14:end?-14:14
  const dy=key==='M'?(sx===0?5:(s.y>m.y?-16:30)):sy===0?-16:5
  return <text x={p.x+dx} y={p.y+dy} textAnchor={sx===0?'start':end?'end':'start'} className={`ms-label ${key===found?'ms-found':''}`}><tspan>{show(name)}</tspan><tspan x={p.x+dx} dy="18">{pts(value)}</tspan></text>}
 return <figure className="ms-sketch">
  <figcaption>{show('Draw this sketch:')}</figcaption>
  <svg viewBox={`0 ${Math.min(s.y,e.y)-62} 480 ${Math.abs(s.y-e.y)+124}`} role="img" aria-label={show('Sketch: start, midpoint and stop on one line with equal jumps')}>
   <defs><marker id="ms-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#2a6fdb"/></marker></defs>
   <line x1={s.x} y1={s.y} x2={e.x} y2={e.y} className="ms-path"/>
   {legs(s,m,'a')}{legs(m,e,'b')}
   {([['S',s],['M',m],['E',e]] as const).map(([k,p])=><circle key={k} cx={p.x} cy={p.y} r={k===found?10:8} className={k===found?'ms-dot ms-found':'ms-dot'}/>)}
   {label(s,'Start',S,'S')}{label(m,'Midpoint',M,'M')}{label(e,'Stop',E,'E')}
  </svg>
  <p>{show('The jump from the start to the midpoint is the same as the jump from the midpoint to the stop.')}</p>
 </figure>
}
