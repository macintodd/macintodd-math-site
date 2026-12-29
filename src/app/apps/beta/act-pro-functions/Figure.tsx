import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {curveY,type FunctionFigure} from '@/lib/act-pro-functions'

const ink='#294957',curve='#1c5fc4',unit=17,mid=160,edge=8
const X=(x:number)=>mid+x*unit,Y=(y:number)=>mid-y*unit
const lines=Array.from({length:2*edge+1},(_,i)=>i-edge)
/** The graph in the question: a grid from −8 to 8 with every second number labeled. */
export default function Figure({figure:f}:{figure:FunctionFigure}){
 const {translate:t}=useWidgetLanguage()
 const pts=f.kind==='path'?f.points:Array.from({length:161},(_,i)=>f.h-8+i/10).map(x=>[x,curveY(f,x)] as [number,number]).filter(([x,y])=>Math.abs(x)<=edge+.01&&Math.abs(y)<=edge+1)
 return <svg className="pro-graph" viewBox="0 0 320 320" role="img" aria-label={t('A graph on a grid from negative 8 to 8')}>
  <clipPath id="pro-graph-clip"><rect x={X(-edge)-6} y={Y(edge)-6} width={2*edge*unit+12} height={2*edge*unit+12}/></clipPath>
  <path d={lines.map(n=>`M${X(n)} ${Y(-edge)}V${Y(edge)}M${X(-edge)} ${Y(n)}H${X(edge)}`).join('')} stroke="#d5dee6" strokeWidth="1"/>
  <path d={`M${X(-edge)-8} ${Y(0)}H${X(edge)+8}M${X(0)} ${Y(-edge)+8}V${Y(edge)-8}`} stroke={ink} strokeWidth="1.8"/>
  <path d={`M${X(edge)+6} ${Y(0)-4}l8 4l-8 4ZM${X(0)-4} ${Y(edge)-6}l4 -8l4 8Z`} fill={ink}/>
  <path d={'M'+pts.map(([x,y])=>`${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')} fill="none" stroke={curve} strokeWidth="3.2" strokeLinejoin="round" clipPath="url(#pro-graph-clip)"/>
  <g data-no-translate fill={ink} fontFamily="Arial,sans-serif" fontSize="12" stroke="#fff" strokeWidth="3" paintOrder="stroke">{lines.filter(n=>n&&n%2===0).map(n=><g key={n}><text x={X(n)} y={Y(0)+13} textAnchor="middle">{n<0?`−${-n}`:n}</text><text x={X(0)-5} y={Y(n)+4} textAnchor="end">{n<0?`−${-n}`:n}</text></g>)}
   <text x={X(edge)+6} y={Y(0)-9} fontStyle="italic" fontFamily="Georgia,serif" fontSize="15">x</text><text x={X(0)+9} y={Y(edge)-4} fontStyle="italic" fontFamily="Georgia,serif" fontSize="15">y</text></g>
  {f.kind==='path'&&[f.points[0],f.points[f.points.length-1]].map(([x,y],i)=><circle key={i} cx={X(x)} cy={Y(y)} r="5.5" fill={f.closed[i]?curve:'#fff'} stroke={curve} strokeWidth="2.8"/>)}
 </svg>
}
