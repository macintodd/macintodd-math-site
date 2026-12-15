import type {Curve,GraphSpec,Piece} from '@/lib/ap-precalc-eoc-review'

const toneColor={blue:'#1f5fa8',red:'#b23a2a',ink:'#16334c'} as const
const peval=(asc:number[],x:number)=>asc.reduceRight((acc,c)=>acc*x+c,0)

/** Accurate equal-unit coordinate plane. Decoration never distorts the mathematics. */
export function PlaneGraph({spec,small=false,label}:{spec:Extract<GraphSpec,{kind:'plane'}>;small?:boolean;label?:string}){
 const [x0,x1]=spec.x,[y0,y1]=spec.y,maxW=small?210:340,maxH=small?210:300,pad=small?10:20
 const u=Math.min((maxW-2*pad)/(x1-x0),(maxH-2*pad)/(y1-y0)),W=(x1-x0)*u+2*pad,H=(y1-y0)*u+2*pad
 const sx=(x:number)=>pad+(x-x0)*u,sy=(y:number)=>pad+(y1-y)*u
 const xs=Array.from({length:x1-x0+1},(_,i)=>x0+i),ys=Array.from({length:y1-y0+1},(_,i)=>y0+i),every=x1-x0>10?2:1
 const id=`apc-clip-${x0}-${x1}-${y0}-${y1}-${small?'s':'l'}`
 const curvePath=(c:Curve)=>{
  if(c.kind==='poly'){const pts:string[]=[];const n=Math.max(40,Math.round((c.to-c.from)*30));for(let i=0;i<=n;i++){const x=c.from+(c.to-c.from)*i/n;pts.push(`${i?'L':'M'}${sx(x).toFixed(2)} ${sy(peval(c.coef,x)).toFixed(2)}`)}return pts.join('')}
  return c.pieces.map((p:Piece)=>'seg' in p?p.seg.map(([x,y],i)=>`${i?'L':'M'}${sx(x)} ${sy(y)}`).join(''):(()=>{const {cx,cy,r,upper}=p.arc;return `M${sx(cx-r)} ${sy(cy)}A${r*u} ${r*u} 0 0 ${upper?1:0} ${sx(cx+r)} ${sy(cy)}`})()).join('')
 }
 const desc=label??`Coordinate plane, x from ${x0} to ${x1}, y from ${y0} to ${y1}.`
 return <svg className={`apc-plane ${small?'apc-plane-small':''}`} viewBox={`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`} role="img" aria-label={desc}>
  <defs><clipPath id={id}><rect x={pad} y={pad} width={W-2*pad} height={H-2*pad}/></clipPath></defs>
  <rect x={pad} y={pad} width={W-2*pad} height={H-2*pad} fill="#fff"/>
  {xs.map(t=><path key={`x${t}`} d={`M${sx(t)} ${pad}V${H-pad}`} stroke="#e3eaf0" strokeWidth="1"/>)}
  {ys.map(t=><path key={`y${t}`} d={`M${pad} ${sy(t)}H${W-pad}`} stroke="#e3eaf0" strokeWidth="1"/>)}
  {y0<=0&&y1>=0&&<path d={`M${pad} ${sy(0)}H${W-pad}`} stroke="#33475b" strokeWidth="1.6"/>}
  {x0<=0&&x1>=0&&<path d={`M${sx(0)} ${pad}V${H-pad}`} stroke="#33475b" strokeWidth="1.6"/>}
  {!small&&y0<=0&&y1>=0&&xs.filter(t=>t!==0&&t%every===0).map(t=><text key={`lx${t}`} className="apc-tick" x={sx(t)} y={sy(0)+13} textAnchor="middle">{t}</text>)}
  {!small&&x0<=0&&x1>=0&&ys.filter(t=>t!==0&&t%every===0).map(t=><text key={`ly${t}`} className="apc-tick" x={sx(0)-4} y={sy(t)+4} textAnchor="end">{t}</text>)}
  <g clipPath={`url(#${id})`}>{spec.curves.map((c,i)=><path key={i} d={curvePath(c)} fill="none" stroke={toneColor[c.tone??'blue']} strokeWidth={small?2.4:3} strokeLinecap="round" strokeLinejoin="round"/>)}</g>
  {(spec.points??[]).map((p,i)=><g key={`p${i}`}><circle cx={sx(p.x)} cy={sy(p.y)} r={small?2.6:4} fill="#16334c"/>{p.label&&<text className="apc-point-label" x={sx(p.x)+6} y={sy(p.y)-8}>{p.label}</text>}</g>)}
 </svg>
}

/** Time graph for a situation: first quadrant, hours labeled, no numbers on the vertical axis (only the shape matters). */
export function ContextGraph({spec,small=false}:{spec:Extract<GraphSpec,{kind:'context'}>;small?:boolean}){
 const W=small?300:340,H=small?190:250,left=small?30:44,bottom=small?42:46,top=10,right=10,yMax=Math.max(...spec.pts.map(p=>p[1]))*1.15
 const sx=(x:number)=>left+x/spec.xMax*(W-left-right),sy=(y:number)=>H-bottom-y/yMax*(H-bottom-top)
 return <svg className={`apc-context ${small?'apc-context-small':''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Graph of ${spec.yLabel} against ${spec.xLabel}: ${spec.pts.map(([x])=>`point at ${x} hours`).join(', ')}.`}>
  <rect x={left} y={top} width={W-left-right} height={H-bottom-top} fill="#fff"/>
  <path d={`M${left} ${top}V${H-bottom}H${W-right}`} stroke="#33475b" strokeWidth="1.6" fill="none"/>
  {Array.from({length:spec.xMax},(_,i)=>i+1).map(t=><g key={t}><path d={`M${sx(t)} ${H-bottom-4}V${H-bottom+4}`} stroke="#33475b"/><text className="apc-tick" x={sx(t)} y={H-bottom+17} textAnchor="middle">{t}</text></g>)}
  <text className="apc-axis-label" x={(left+W-right)/2} y={H-4} textAnchor="middle">{spec.xLabel}</text>
  <text className="apc-axis-label" x={12} y={(top+H-bottom)/2} textAnchor="middle" transform={`rotate(-90 12 ${(top+H-bottom)/2})`}>{spec.yLabel}</text>
  <path d={spec.pts.map(([x,y],i)=>`${i?'L':'M'}${sx(x)} ${sy(y)}`).join('')} fill="none" stroke="#16334c" strokeWidth={small?2.4:3} strokeLinejoin="round"/>
  {spec.pts.map(([x,y],i)=><circle key={i} cx={sx(x)} cy={sy(y)} r={small?2.6:3.5} fill="#16334c"/>)}
 </svg>
}

export function Graph({spec,small}:{spec:GraphSpec;small?:boolean}){return spec.kind==='plane'?<PlaneGraph spec={spec} small={small}/>:<ContextGraph spec={spec} small={small}/>}
