import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {Round6Figure} from '@/lib/preact-26-30'

const ink='#294957'
const rad=(d:number)=>d*Math.PI/180
/** Round 6 figures: an isosceles triangle on a line with an exterior-angle bisector, and a rectangle with a border. */
export default function Figure({figure}:{figure:Round6Figure}){
 const {translate:t}=useWidgetLanguage()
 if(figure.kind==='bisector'){
  // A(0,0), C(2,0) on line AD, B above the middle of AC; CE bisects the exterior angle BCD.
  const a=figure.base,h=Math.tan(rad(a)),theta=90-a/2
  const k=Math.min(70,150/h),ox=30,oy=40+h*k
  const P=(x:number,y:number)=>[ox+x*k,oy-y*k] as const
  const A=P(0,0),C=P(2,0),B=P(1,h),D=P(3.45,0),Ez=[2+1.25*Math.cos(rad(theta)),1.25*Math.sin(rad(theta))],E=P(Ez[0],Ez[1])
  const arc=(cx:number,cy:number,r:number,from:number,to:number)=>`M${cx+r*Math.cos(rad(from))} ${cy-r*Math.sin(rad(from))}A${r} ${r} 0 0 0 ${cx+r*Math.cos(rad(to))} ${cy-r*Math.sin(rad(to))}`
  const at=(c:readonly number[],r:number,dir:number)=>[c[0]+r*Math.cos(rad(dir)),c[1]-r*Math.sin(rad(dir))+5]
  const baseAt=at(A,40,a/2),bisAt=at(C,46,theta/2)
  return <svg className="preact6-figure" viewBox={`0 0 300 ${Math.round(oy+30)}`} role="img" aria-label={t('An isosceles triangle ABC with C on line AD and ray CE')}>
   <path d={`M${A[0]-14} ${A[1]}L${D[0]} ${D[1]}`} stroke={ink} strokeWidth="2"/>
   <polygon points={[A,B,C].map(p=>p.join(',')).join(' ')} fill="#fff" stroke={ink} strokeWidth="2"/>
   <path d={`M${C[0]} ${C[1]}L${E[0]} ${E[1]}`} stroke={ink} strokeWidth="2"/>
   <path d={`M${E[0]} ${E[1]}l${-7*Math.cos(rad(theta-25))} ${7*Math.sin(rad(theta-25))}M${E[0]} ${E[1]}l${-7*Math.cos(rad(theta+25))} ${7*Math.sin(rad(theta+25))}`} stroke={ink} strokeWidth="2"/>
   {/* tick marks on the equal sides */}
   {[[A,B],[B,C]].map(([p,q],i)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),nx=-dy/l*6,ny=dx/l*6;return <path key={i} d={`M${mx-nx} ${my-ny}L${mx+nx} ${my+ny}`} stroke={ink} strokeWidth="2"/>})}
   {figure.baseLabel&&<><path d={arc(A[0],A[1],24,0,a)} fill="none" stroke={ink} strokeWidth="1.3"/><text x={baseAt[0]} y={baseAt[1]} textAnchor="middle" fontSize="14" data-no-translate>{figure.baseLabel}</text></>}
   <path d={arc(C[0],C[1],20,0,theta)} fill="none" stroke={ink} strokeWidth="1.3"/>
   <path d={arc(C[0],C[1],24,theta,180-a)} fill="none" stroke={ink} strokeWidth="1.3"/>
   {figure.bisectLabel&&<text x={bisAt[0]+4} y={bisAt[1]} textAnchor="start" fontSize="14" data-no-translate>{figure.bisectLabel}</text>}
   {([['A',A,-6,20],['B',B,0,-10],['C',C,0,20],['D',D,4,20],['E',E,10,-4]] as const).map(([n,p,dx,dy])=><text key={n} x={p[0]+dx} y={p[1]+dy} textAnchor="middle" fontSize="16" fontFamily="Georgia,serif" data-no-translate>{n}</text>)}
  </svg>
 }
 // border: drawn to scale from the numbers in the labels
 const num=(s:string)=>parseFloat(s)
 const b=num(figure.width)
 const [w,l]=figure.outer?[num(figure.outer[0])-2*b,num(figure.outer[1])-2*b]:[num(figure.inner[0]),num(figure.inner[1])]
 const W=Math.max(w,l),L=Math.min(w,l),swap=l>w // draw the longer side across
 const k=Math.min(220/(W+2*b),130/(L+2*b)),ow=(W+2*b)*k,oh=(L+2*b)*k,x0=(300-ow)/2,y0=34
 const ix=x0+b*k,iy=y0+b*k,iw=W*k,ih=L*k
 const across=swap?1:0,down=swap?0:1
 return <svg className="preact6-figure" viewBox={`0 0 300 ${Math.round(y0+oh+40)}`} role="img" aria-label={t('A rectangle inside a larger rectangle with a border of equal width')}>
  <rect x={x0} y={y0} width={ow} height={oh} fill="#d9e4ec" stroke={ink} strokeWidth="2"/>
  <rect x={ix} y={iy} width={iw} height={ih} fill="#fff" stroke={ink} strokeWidth="2"/>
  {figure.outer?<>
   <text x={x0+ow/2} y={y0-10} textAnchor="middle" fontSize="14" data-no-translate>{figure.outer[across]}</text>
   <text x={x0+ow+8} y={y0+oh/2+5} fontSize="14" data-no-translate>{figure.outer[down]}</text>
   <text x={ix+iw/2} y={iy+ih/2+5} textAnchor="middle" fontSize="18" data-no-translate>?</text>
  </>:<>
   <text x={ix+iw/2} y={iy+20} textAnchor="middle" fontSize="14" data-no-translate>{figure.inner[across]}</text>
   <text x={ix+iw-8} y={iy+ih/2+5} textAnchor="end" fontSize="14" data-no-translate>{figure.inner[down]}</text>
  </>}
  <path d={`M${x0} ${y0+oh+12}H${ix}`} stroke={ink} strokeWidth="1.3"/>
  <path d={`M${x0} ${y0+oh+7}v10M${ix} ${y0+oh+7}v10`} stroke={ink} strokeWidth="1.3"/>
  <text x={x0} y={y0+oh+32} fontSize="14" data-no-translate>{figure.width}</text>
 </svg>
}
