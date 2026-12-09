import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {InequalityFigure,Point,ScatterFigure,SixFigure} from '@/lib/preact-six-ten'

const ink='#294957',grid='#dce3e7'
/** Keep the part of a polygon on one side of the boundary line (Sutherland–Hodgman against one half-plane). */
function clip(poly:Point[],keep:(p:Point)=>number){
 const out:Point[]=[]
 poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],a=keep(p),b=keep(q);if(a>=0)out.push(p);if((a>=0)!==(b>=0)){const t=a/(a-b);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}})
 return out
}
function Axes({sx,sy,lo,hi,numbers}:{sx:(x:number)=>number;sy:(y:number)=>number;lo:number;hi:number;numbers:boolean}){
 const ticks=Array.from({length:hi-lo+1},(_,i)=>lo+i)
 return <>{ticks.map(v=><g key={v}><path d={`M${sx(v)} ${sy(lo)}V${sy(hi)}M${sx(lo)} ${sy(v)}H${sx(hi)}`} stroke={grid}/>{numbers&&v!==0&&v%2===0&&<><text x={sx(v)} y={sy(0)+13} textAnchor="middle">{v}</text><text x={sx(0)-5} y={sy(v)+4} textAnchor="end">{v}</text></>}</g>)}
  <path d={`M${sx(lo)} ${sy(0)}H${sx(hi)+6}M${sx(0)} ${sy(lo)}V${sy(hi)-6}`} stroke={ink} strokeWidth="1.6"/>
  <path d={`M${sx(hi)+1} ${sy(0)-4}L${sx(hi)+8} ${sy(0)}L${sx(hi)+1} ${sy(0)+4}M${sx(0)-4} ${sy(hi)-1}L${sx(0)} ${sy(hi)-8}L${sx(0)+4} ${sy(hi)-1}`} fill={ink}/>
  <text x={sx(hi)+4} y={sy(0)-8} fontStyle="italic">x</text><text x={sx(0)+7} y={sy(hi)-2} fontStyle="italic">y</text></>
}
export function InequalityGraph({f,label}:{f:InequalityFigure;label:string}){
 const lo=-6,hi=6,sx=(x:number)=>20+(x-lo)*17,sy=(y:number)=>224-(y-lo)*17,line=(x:number)=>f.m*x+f.b
 const box:Point[]=[[lo,lo],[hi,lo],[hi,hi],[lo,hi]],region=clip(box,([x,y])=>f.above?y-line(x):line(x)-y)
 const edge:Point[]=[[lo,line(lo)],[hi,line(hi)]] // the svg clipPath keeps it inside the grid
 const id=`ineq-${f.m}-${f.b}-${f.above}-${f.strict}`.replace(/\./g,'_')
 return <svg className="preact6-graph" viewBox="0 0 248 248" role="img" aria-label={label}><defs><clipPath id={id}><rect x={sx(lo)} y={sy(hi)} width={sx(hi)-sx(lo)} height={sy(lo)-sy(hi)}/></clipPath></defs>
  <rect x={sx(lo)} y={sy(hi)} width={sx(hi)-sx(lo)} height={sy(lo)-sy(hi)} fill="#fff"/>
  <polygon points={region.map(([x,y])=>`${sx(x)},${sy(y)}`).join(' ')} fill="#9fb3c4" fillOpacity=".55"/>
  <Axes sx={sx} sy={sy} lo={lo} hi={hi} numbers/>
  <g clipPath={`url(#${id})`}><path d={`M${sx(edge[0][0])} ${sy(edge[0][1])}L${sx(edge[1][0])} ${sy(edge[1][1])}`} stroke="#1c3f5c" strokeWidth="2.6" strokeDasharray={f.strict?'8 6':undefined}/></g></svg>
}
export function ScatterGraph({f,label}:{f:ScatterFigure;label:string}){
 const sx=(x:number)=>26+x*20,sy=(y:number)=>222-y*20
 return <svg className="preact6-graph" viewBox="0 0 248 248" role="img" aria-label={label}><rect x={sx(0)} y={sy(10.4)} width={sx(10.4)-sx(0)} height={sy(0)-sy(10.4)} fill="#fff"/>
  <path d={`M${sx(0)} ${sy(0)}H${sx(10.6)}M${sx(0)} ${sy(0)}V${sy(10.6)}`} stroke={ink} strokeWidth="1.6"/>
  <path d={`M${sx(10.6)-1} ${sy(0)-4}L${sx(10.6)+6} ${sy(0)}L${sx(10.6)-1} ${sy(0)+4}M${sx(0)-4} ${sy(10.6)+1}L${sx(0)} ${sy(10.6)-6}L${sx(0)+4} ${sy(10.6)+1}`} fill={ink}/>
  <text x={sx(0)-4} y={sy(0)+14} textAnchor="end" fontStyle="italic">O</text><text x={sx(10.6)+2} y={sy(0)-8} fontStyle="italic">x</text><text x={sx(0)+7} y={sy(10.6)} fontStyle="italic">y</text>
  {f.points.map(([x,y],i)=><circle key={i} cx={sx(x)} cy={sy(y)} r="4.2" fill="#1c3f5c"/>)}</svg>
}
export default function Figure({figure}:{figure:SixFigure}){
 const {translate:t}=useWidgetLanguage()
 if(figure.kind==='quadrants')return <svg className="preact6-figure preact6-quadrants" viewBox="0 0 300 210" role="img" aria-label={t('Quadrants of the coordinate plane: I upper right, II upper left, III lower left, IV lower right')}>
  <path d="M30 105H262M150 195V22" stroke={ink} strokeWidth="1.8"/><path d="M262 100L272 105L262 110ZM145 22L150 12L155 22Z" fill={ink}/>
  <text x="278" y="110" fontStyle="italic">x</text><text x="146" y="10" fontStyle="italic" textAnchor="end">y</text><text x="143" y="122" fontStyle="italic" textAnchor="end">O</text>
  {[['I',210,62],['II',90,62],['III',90,160],['IV',210,160]].map(([r,x,y])=><text key={r} x={x} y={y} textAnchor="middle" fontSize="24" fontFamily="Georgia,serif">{r}</text>)}</svg>
 if(figure.kind==='diameters'){
  const cx=150,cy=140,r=118,rays:number[]=[];let a=figure.start;for(const s of figure.angles){rays.push(a);a+=s}
  const at=(deg:number,rad:number)=>[cx+rad*Math.cos(deg*Math.PI/180),cy-rad*Math.sin(deg*Math.PI/180)]
  return <svg className="preact6-figure" viewBox="0 0 300 280" role="img" aria-label={t('A circle with three diameters through its center, making six angles')}><circle cx={cx} cy={cy} r={r} fill="#fff" stroke={ink} strokeWidth="2"/>
   {rays.slice(0,3).map((deg,i)=>{const [x1,y1]=at(deg,r),[x2,y2]=at(deg+180,r);return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={ink} strokeWidth="2"/>})}
   {figure.labels.map((label,i)=>{if(!label)return null;const mid=rays[i]+figure.angles[i]/2,[x,y]=at(mid,figure.angles[i]<45?82:62);return <text key={i} x={x} y={y+7} textAnchor="middle" fontSize="20" fontStyle={label==='x'?'italic':undefined} fontWeight="bold" fill="#1c3f5c" data-no-translate>{label}</text>})}</svg>
 }
 if(figure.kind==='inequality')return <div className="preact6-figure-wrap"><InequalityGraph f={figure} label={t('Graph of a linear inequality: a boundary line with one side shaded')}/></div>
 return <div className="preact6-figure-wrap"><ScatterGraph f={figure} label={t('A scatterplot of data points')}/></div>
}
