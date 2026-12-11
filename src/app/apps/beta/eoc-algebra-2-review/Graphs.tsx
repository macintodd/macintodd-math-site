import type {Curve,GraphSpec} from '@/lib/eoc-a2-review'

const toneColor={blue:'#1f5fa8',red:'#b23a2a',ink:'#16334c'} as const
function value(c:Curve,x:number){return c.kind==='line'?c.m*x+c.b:c.kind==='quad'?c.a*(x-c.h)**2+c.k:c.a*Math.abs(x-c.h)+c.k}

/** Accurate equal-unit coordinate plane. Decoration never distorts the mathematics. */
export function PlaneGraph({spec,small=false,label}:{spec:Extract<GraphSpec,{kind:'plane'}>;small?:boolean;label?:string}){
 const R=spec.range,size=small?220:320,pad=small?12:18,u=(size-2*pad)/(2*R),sx=(x:number)=>pad+(x+R)*u,sy=(y:number)=>pad+(R-y)*u
 const ticks=Array.from({length:2*R+1},(_,i)=>i-R),every=R>6?2:1,id=`clip-${R}-${small?'s':'l'}`
 const paths=spec.curves.map(c=>{
  if(c.kind==='line')return `M${sx(-R-1)} ${sy(value(c,-R-1))}L${sx(R+1)} ${sy(value(c,R+1))}`
  const pts:string[]=[];const xs:number[]=[];for(let x=-R-1;x<=R+1.0001;x+=0.05)xs.push(x);if(c.kind==='abs')xs.push(c.h);xs.sort((a,b)=>a-b)
  for(const x of xs){const y=value(c,x);if(Math.abs(y)<=R*3)pts.push(`${pts.length?'L':'M'}${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`)}
  return pts.join('')})
 const desc=label??`Coordinate plane from ${-R} to ${R} on both axes.`
 return <svg className={`eoc-plane ${small?'eoc-plane-small':''}`} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={desc}>
  <defs><clipPath id={id}><rect x={pad} y={pad} width={size-2*pad} height={size-2*pad}/></clipPath></defs>
  <rect x={pad} y={pad} width={size-2*pad} height={size-2*pad} fill="#fff"/>
  {ticks.map(t=><g key={t}><path d={`M${sx(t)} ${pad}V${size-pad}M${pad} ${sy(t)}H${size-pad}`} stroke={t%5===0&&R>6?'#c9d6e2':'#e3eaf0'} strokeWidth="1"/></g>)}
  <path d={`M${pad} ${sy(0)}H${size-pad}M${sx(0)} ${pad}V${size-pad}`} stroke="#33475b" strokeWidth="1.6"/>
  {!small&&ticks.filter(t=>t!==0&&t%every===0).map(t=><g key={`l${t}`} className="eoc-tick"><text x={sx(t)} y={sy(0)+13} textAnchor="middle">{t}</text><text x={sx(0)-4} y={sy(t)+4} textAnchor="end">{t}</text></g>)}
  <g clipPath={`url(#${id})`}>{spec.curves.map((c,i)=><path key={i} d={paths[i]} fill="none" stroke={toneColor[c.tone??'blue']} strokeWidth={small?2.6:3} strokeDasharray={c.dashed?'9 6':undefined} strokeLinecap="round" strokeLinejoin="round"/>)}</g>
  {(spec.points??[]).map((p,i)=><g key={`p${i}`}><circle cx={sx(p.x)} cy={sy(p.y)} r={small?3:4} fill="#16334c"/>{p.label&&<text className="eoc-point-label" x={sx(p.x)+7} y={sy(p.y)-8}>{p.label}</text>}</g>)}
  {spec.curves.filter(c=>c.label).map((c,i)=>{const x=c.kind==='line'?R-2:c.h+(c.dashed?-1:1)*Math.min(2.6,Math.sqrt(Math.max(1,(R*0.75)/Math.max(Math.abs(c.a),0.5))));const y=Math.max(-R+1,Math.min(R-1,value(c,x)));return <text key={`c${i}`} className="eoc-curve-label" x={sx(x)+(c.dashed?-30:8)} y={sy(y)} fill={toneColor[c.tone??'blue']}>{`${c.label}(x)`}</text>})}
 </svg>
}

export function NumberLine({spec}:{spec:Extract<GraphSpec,{kind:'numberline'}>}){
 const sx=(x:number)=>30+(x+10)*22,y=34,b=sx(spec.boundary),end=spec.dir==='left'?14:sx(10)+16
 return <svg className="eoc-numberline" viewBox="0 0 500 62" role="img" aria-label={`Number line: ${spec.open?'open':'closed'} circle at ${spec.boundary}, shaded to the ${spec.dir}.`}>
  <path d={`M14 ${y}H486`} stroke="#33475b" strokeWidth="1.6"/><path d={`M8 ${y}l9 -5v10zM492 ${y}l-9 -5v10z`} fill="#33475b"/>
  {Array.from({length:21},(_,i)=>i-10).map(t=><g key={t}><path d={`M${sx(t)} ${y-6}V${y+6}`} stroke="#33475b"/><text x={sx(t)} y={y+22} textAnchor="middle" className="eoc-tick">{t}</text></g>)}
  <path d={`M${b} ${y}H${end}`} stroke="#1f5fa8" strokeWidth="5" strokeLinecap="round"/>
  <path d={spec.dir==='left'?`M${end-4} ${y}l12 -8v16z`:`M${end+4} ${y}l-12 -8v16z`} fill="#1f5fa8"/>
  <circle cx={b} cy={y} r="7" fill={spec.open?'#fff':'#1f5fa8'} stroke="#1f5fa8" strokeWidth="3"/>
 </svg>
}

export function Graph({spec,small}:{spec:GraphSpec;small?:boolean}){return spec.kind==='plane'?<PlaneGraph spec={spec} small={small}/>:<NumberLine spec={spec}/>}
