import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {relationPoints,type RelationFigure,type Round5Figure} from '@/lib/preact-21-25'

const ink='#294957',curve='#1c3f5c'
/** Small first-quadrant graph like the test's answer choices (no scale). */
export function RelationGraph({figure,label}:{figure:Round5Figure;label:string}){
 const f=figure as RelationFigure,sx=(x:number)=>30+x*19,sy=(y:number)=>215-y*19,paths=relationPoints(f.shape),dots=f.shape.includes('dots')
 return <svg className="preact6-graph" viewBox="0 0 248 240" role="img" aria-label={label}><rect x={sx(0)} y={sy(10.3)} width={sx(10.3)-sx(0)} height={sy(0)-sy(10.3)} fill="#fff"/>
  <path d={`M${sx(0)} ${sy(0)}H${sx(10.6)}M${sx(0)} ${sy(0)}V${sy(10.6)}`} stroke={ink} strokeWidth="1.6"/>
  <path d={`M${sx(10.6)-1} ${sy(0)-4}L${sx(10.6)+6} ${sy(0)}L${sx(10.6)-1} ${sy(0)+4}M${sx(0)-4} ${sy(10.6)+1}L${sx(0)} ${sy(10.6)-6}L${sx(0)+4} ${sy(10.6)+1}`} fill={ink}/>
  <text x={sx(0)-4} y={sy(0)+14} textAnchor="end" fontStyle="italic">O</text><text x={sx(10.6)+2} y={sy(0)-8} fontStyle="italic">x</text><text x={sx(0)+7} y={sy(10.6)} fontStyle="italic">y</text>
  {dots?paths.map((p,i)=><circle key={i} cx={sx(p[0][0])} cy={sy(p[0][1])} r="5" fill={curve}/>):paths.map((p,i)=><path key={i} d={'M'+p.map(([x,y])=>`${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join('L')} fill="none" stroke={curve} strokeWidth="3"/>)}</svg>
}
export default function Figure({figure}:{figure:Round5Figure}){
 const {translate:t}=useWidgetLanguage()
 if(figure.kind==='equilateral'){
  // base 2 units (−1..1 when centred, 0..2 otherwise), height √3
  const left=figure.origin==='center'?-1:0,h=Math.sqrt(3)*(figure.down?-1:1),k=78,ox=figure.origin==='center'?150:70,oy=figure.down?55:175
  const X=(x:number)=>ox+x*k,Y=(y:number)=>oy-y*k
  return <svg className="preact6-figure" viewBox="0 0 300 230" role="img" aria-label={t('An equilateral triangle on the coordinate plane with two vertices labeled')}>
   <path d={`M20 ${Y(0)}H280M${X(0)} ${figure.down?215:20}V${figure.down?18:212}`} stroke={ink} strokeWidth="1.6"/>
   <path d={`M272 ${Y(0)-4}L282 ${Y(0)}L272 ${Y(0)+4}Z`} fill={ink}/><path d={figure.down?`M${X(0)-4} 26L${X(0)} 16L${X(0)+4} 26Z`:`M${X(0)-4} 28L${X(0)} 18L${X(0)+4} 28Z`} fill={ink}/>
   <text x="284" y={Y(0)-6} fontStyle="italic" fontSize="15">x</text><text x={X(0)+7} y={figure.down?24:26} fontStyle="italic" fontSize="15">y</text>
   <polygon points={`${X(left)},${Y(0)} ${X(left+2)},${Y(0)} ${X(left+1)},${Y(h)}`} fill="#eef3f7" stroke={curve} strokeWidth="2.6"/>
   <text x={X(left)-(figure.origin==='center'?4:-4)} y={Y(0)+(figure.down?-8:20)} textAnchor={figure.origin==='center'?'end':'start'} fontSize="15" data-no-translate>{figure.labels[0]}</text>
   <text x={X(left+2)+4} y={Y(0)+(figure.down?-8:20)} textAnchor="middle" fontSize="15" data-no-translate>{figure.labels[1]}</text>
  </svg>
 }
 if(figure.kind==='right'){
  // A left, C right angle at bottom right, B above C; angle A drawn roughly to size
  const a=figure.angle*Math.PI/180,base=200,height=Math.min(170,base*Math.tan(a)),w=height/Math.tan(a),Ax=150-w/2,Cx=150+w/2,y0=200
  const L=figure.labels,mid=(x1:number,y1:number,x2:number,y2:number)=>[(x1+x2)/2,(y1+y2)/2]
  const [abx,aby]=mid(Ax,y0,Cx,y0-height),[bcx,bcy]=mid(Cx,y0,Cx,y0-height),[acx]=mid(Ax,y0,Cx,y0)
  return <svg className="preact6-figure" viewBox="0 0 300 235" role="img" aria-label={t('A right triangle ABC with the right angle at C')}>
   <polygon points={`${Ax},${y0} ${Cx},${y0} ${Cx},${y0-height}`} fill="#fff" stroke={curve} strokeWidth="2.4"/>
   <path d={`M${Cx-14} ${y0}V${y0-14}H${Cx}`} fill="none" stroke={ink} strokeWidth="1.6"/>
   <text x={Ax-6} y={y0+18} fontSize="16" fontFamily="Georgia,serif" data-no-translate>A</text><text x={Cx+4} y={y0+18} fontSize="16" fontFamily="Georgia,serif" data-no-translate>C</text><text x={Cx-4} y={y0-height-8} fontSize="16" fontFamily="Georgia,serif" data-no-translate>B</text>
   <text x={Ax+30} y={y0-8} fontSize="14" data-no-translate>{figure.angle}°</text>
   {L.AB&&<text x={abx-12} y={aby-6} textAnchor="end" fontSize="16" data-no-translate>{L.AB}</text>}
   {L.BC&&<text x={bcx+8} y={bcy+5} fontSize="16" data-no-translate>{L.BC}</text>}
   {L.AC&&<text x={acx} y={y0+20} textAnchor="middle" fontSize="16" data-no-translate>{L.AC}</text>}
  </svg>
 }
 return <div className="preact6-figure-wrap"><RelationGraph figure={figure} label={t('Graph')}/></div>
}
