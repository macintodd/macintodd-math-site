import type {RationalSketch} from '@/lib/rational-test-review'

/** f(x) = k + c/(x − a) on an equal-unit −6…6 grid. Branches are drawn separately (never across the asymptote);
 *  dashed asymptotes, open circle for the hole. Accurate geometry — no hand-drawn distortion. */
export default function RationalSketchGraph({g,name='f'}:{g:RationalSketch;name?:string}){
 const u=27,sx=(x:number)=>190+x*u,sy=(y:number)=>190-y*u,f=(x:number)=>g.k+g.c/(x-g.a)
 const branch=(from:number,to:number)=>{let d='';for(let i=0;i<=400;i++){const x=from+(to-from)*i/400,y=f(x);if(!Number.isFinite(y)||Math.abs(y)>7.5){continue}d+=`${d?'L':'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`}return d}
 const left=branch(-7,g.a-1e-3),right=branch(g.a+1e-3,7),ticks=Array.from({length:13},(_,i)=>i-6)
 const holeY=g.hole===undefined?null:f(g.hole)
 const label=`Graph of ${name}: vertical asymptote x = ${g.a}, horizontal asymptote y = ${g.k}${g.hole!==undefined?`, open circle (hole) at (${g.hole}, ${Number(holeY!.toFixed(2))})`:''}.`
 return <svg className="rtr-graph" viewBox="0 0 380 380" role="img" aria-label={label}>
  <defs><clipPath id={`rtr-clip-${g.a}-${g.k}-${g.c}-${g.hole}`}><rect x={sx(-6)} y={sy(6)} width={12*u} height={12*u}/></clipPath></defs>
  <rect x={sx(-6)} y={sy(6)} width={12*u} height={12*u} fill="#fff"/>
  {ticks.map(n=><path key={n} d={`M${sx(n)} ${sy(6)}V${sy(-6)}M${sx(-6)} ${sy(n)}H${sx(6)}`} stroke="#dfe7ee" strokeWidth="1"/>)}
  <path d={`M${sx(-6)} ${sy(0)}H${sx(6)}M${sx(0)} ${sy(6)}V${sy(-6)}`} stroke="#4c6580" strokeWidth="1.6"/>
  {ticks.filter(n=>n&&n%2===0).map(n=><g key={n} className="rtr-tick"><text x={sx(n)} y={sy(0)+15} textAnchor="middle">{n}</text><text x={sx(0)-6} y={sy(n)+4} textAnchor="end">{n}</text></g>)}
  <text className="rtr-axis" x={sx(6)+6} y={sy(0)+4}>x</text><text className="rtr-axis" x={sx(0)-4} y={sy(6)-6}>y</text>
  <g clipPath={`url(#rtr-clip-${g.a}-${g.k}-${g.c}-${g.hole})`}>
   <path d={`M${sx(g.a)} ${sy(6)}V${sy(-6)}M${sx(-6)} ${sy(g.k)}H${sx(6)}`} stroke="#a65324" strokeWidth="1.8" strokeDasharray="7 5"/>
   {[left,right].map((d,i)=><path key={i} d={d} fill="none" stroke="#174d8c" strokeWidth="3" strokeLinejoin="round"/>)}
   {holeY!==null&&<circle cx={sx(g.hole!)} cy={sy(holeY)} r="5.5" fill="#fff" stroke="#174d8c" strokeWidth="2.5"/>}
  </g>
 </svg>
}
