import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {cubicValue,type Round3Figure} from '@/lib/preact-11-15'

const ink='#294957'
export default function Figure({figure}:{figure:Round3Figure}){
 const {translate:t}=useWidgetLanguage()
 if(figure.kind==='parallelogram'){
  const pts={A:figure.A,B:figure.B,C:figure.C,D:figure.D},xs=Object.values(pts).map(p=>p[0]),ys=Object.values(pts).map(p=>p[1])
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),k=Math.min(250/(maxX-minX),170/(maxY-minY))
  const sx=(x:number)=>25+(x-minX)*k+(250-(maxX-minX)*k)/2,sy=(y:number)=>30+(maxY-y)*k+(170-(maxY-minY)*k)/2
  const P=(n:keyof typeof pts)=>[sx(pts[n][0]),sy(pts[n][1])] as const,E=[sx(0),sy(0)] as const
  const mid=(a:readonly number[],b:readonly number[])=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  // a label just outside the segment's midpoint, away from the centre E
  const place=(a:readonly number[],b:readonly number[],gap:number,away:readonly number[])=>{const [mx,my]=mid(a,b),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);let nx=-dy/len,ny=dx/len;if((mx-away[0])*nx+(my-away[1])*ny<0){nx=-nx;ny=-ny}return [mx+nx*gap,my+ny*gap]}
  const center=[sx(0),sy(0)],L=figure.labels
  const segLabel=(text:string|undefined,a:readonly number[],b:readonly number[],ref:readonly number[],gap:number)=>{if(!text)return null;const [x,y]=place(a,b,gap,ref);return <text x={x} y={y+5} textAnchor="middle" fontSize="15" data-no-translate>{text}</text>}
  const off=(n:keyof typeof pts)=>{const [x,y]=P(n),dx=x-E[0],dy=y-E[1],l=Math.hypot(dx,dy);return [x+dx/l*14,y+dy/l*14+5]}
  return <svg className="preact6-figure" viewBox="0 0 300 230" role="img" aria-label={t('A parallelogram with its two diagonals crossing at E')}>
   <polygon points={(['A','B','C','D'] as const).map(n=>P(n).join(',')).join(' ')} fill="#fff" stroke={ink} strokeWidth="2"/>
   <path d={`M${P('A')}L${P('C')}M${P('B')}L${P('D')}`} stroke={ink} strokeWidth="1.6"/>
   <circle cx={E[0]} cy={E[1]} r="3" fill={ink}/>
   {(['A','B','C','D'] as const).map(n=>{const [x,y]=off(n);return <text key={n} x={x} y={y} textAnchor="middle" fontSize="16" fontFamily="Georgia,serif" data-no-translate>{n}</text>})}
   <text x={E[0]+10} y={E[1]-6} fontSize="15" fontFamily="Georgia,serif" data-no-translate>E</text>
   {segLabel(L.AD,P('A'),P('D'),center,13)}{segLabel(L.DC,P('D'),P('C'),center,13)}
   {segLabel(L.AE,P('A'),E,P('B'),12)}{segLabel(L.EC,E,P('C'),P('D'),12)}{segLabel(L.BE,P('B'),E,P('C'),12)}{segLabel(L.ED,E,P('D'),P('A'),12)}
  </svg>
 }
 // polynomial graph with letters on the x-axis, no scale (like the test)
 const lo=-6.2,hi=6.2,N=160,vals=Array.from({length:N+1},(_,i)=>{const x=lo+(hi-lo)*i/N;return [x,cubicValue(figure,x)]}),ys=vals.map(v=>v[1])
 const top=Math.max(...ys,0.1),bottom=Math.min(...ys,-0.1),k=150/(top-bottom),sx=(x:number)=>18+(x-lo)*(264/(hi-lo)),sy=(y:number)=>30+(top-y)*k
 return <svg className="preact6-figure" viewBox="0 0 300 215" role="img" aria-label={t('The graph of a polynomial function with six labeled points on the x-axis')}>
  <path d={`M10 ${sy(0)}H290M${sx(0)} 22V200`} stroke={ink} strokeWidth="1.4"/>
  <path d={'M'+vals.map(([x,y])=>`${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join('L')} fill="none" stroke="#1c3f5c" strokeWidth="2.6"/>
  {figure.marks.map((m,i)=><g key={i}><path d={`M${sx(m)} ${sy(0)-5}V${sy(0)+5}`} stroke={ink} strokeWidth="1.4"/><text x={sx(m)+(m===-1?-7:m===1?7:0)} y={sy(0)+19} textAnchor="middle" fontSize="16" fontStyle="italic" fontFamily="Georgia,serif" data-no-translate>{'abcdef'[i]}</text></g>)}
 </svg>
}
