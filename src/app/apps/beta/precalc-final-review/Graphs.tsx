import {famValue,type GraphSpec} from '@/lib/pc-final-review'

const toneColor={blue:'#1f5fa8',red:'#b23a2a',ink:'#16334c'} as const

/** Accurate equal-unit coordinate plane. Curves are sampled densely and broken at gaps and asymptotes;
 *  decoration never distorts the mathematics. */
export function PlaneGraph({spec,small=false,label}:{spec:GraphSpec;small?:boolean;label?:string}){
 const R=spec.range,size=small?220:320,pad=small?12:18,u=(size-2*pad)/(2*R),sx=(x:number)=>pad+(x+R)*u,sy=(y:number)=>pad+(R-y)*u
 const ticks=Array.from({length:2*R+1},(_,i)=>i-R),every=R>6?2:1,id=`pcf-clip-${R}-${small?'s':'l'}`
 const paths=spec.curves.map(c=>{
  const lo=Math.max(-R-1,c.from??-Infinity),hi=Math.min(R+1,c.to??Infinity),xs:number[]=[]
  for(let x=lo;x<=hi+1e-9;x+=0.02)xs.push(x)
  xs.push(hi);if(c.h>=lo&&c.h<=hi&&c.family!=='recip')xs.push(c.h)
  xs.sort((a,b)=>a-b)
  let d='',prev:number|null=null,prevX=0
  for(const x of xs){
   const y=famValue(c,x)
   const jump=c.family==='recip'&&prev!==null&&Math.sign(x-c.h)!==Math.sign(prevX-c.h)
   if(!Number.isFinite(y)||Math.abs(y)>R*4||jump){prev=null;prevX=x;if(!Number.isFinite(y)||Math.abs(y)>R*4)continue}
   d+=`${prev===null?'M':'L'}${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`;prev=y;prevX=x
  }
  return d})
 const desc=label??`Coordinate plane from ${-R} to ${R} on both axes.`
 return <svg className={`pcf-plane ${small?'pcf-plane-small':''}`} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={desc}>
  <defs><clipPath id={id}><rect x={pad} y={pad} width={size-2*pad} height={size-2*pad}/></clipPath></defs>
  <rect x={pad} y={pad} width={size-2*pad} height={size-2*pad} fill="#fff"/>
  {ticks.map(t=><g key={t}><path d={`M${sx(t)} ${pad}V${size-pad}M${pad} ${sy(t)}H${size-pad}`} stroke={t%5===0&&R>6?'#c9d6e2':'#e3eaf0'} strokeWidth="1"/></g>)}
  <path d={`M${pad} ${sy(0)}H${size-pad}M${sx(0)} ${pad}V${size-pad}`} stroke="#33475b" strokeWidth="1.6"/>
  {!small&&ticks.filter(t=>t!==0&&t%every===0).map(t=><g key={`l${t}`} className="pcf-tick"><text x={sx(t)} y={sy(0)+13} textAnchor="middle">{t}</text><text x={sx(0)-4} y={sy(t)+4} textAnchor="end">{t}</text></g>)}
  <g clipPath={`url(#${id})`}>{spec.curves.map((c,i)=><path key={i} d={paths[i]} fill="none" stroke={toneColor[c.tone??'blue']} strokeWidth={small?2.6:3} strokeDasharray={c.dashed?'9 6':undefined} strokeLinecap="round" strokeLinejoin="round"/>)}</g>
  {(spec.points??[]).map((p,i)=><g key={`p${i}`}><circle cx={sx(p.x)} cy={sy(p.y)} r={small?3:4.5} fill={p.open?'#fff':'#16334c'} stroke="#16334c" strokeWidth="2"/>{p.label&&<text className="pcf-point-label" x={sx(p.x)+7} y={sy(p.y)-8}>{p.label}</text>}</g>)}
 </svg>
}

export function Graph({spec,small}:{spec:GraphSpec;small?:boolean}){return <PlaneGraph spec={spec} small={small}/>}
