import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {GeoFigure} from '@/lib/act-pro-draw'

const ink='#294957',blue='#1c5fc4'
const capital=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1)
/** The drawing in the question: lines, dots and labels from act-pro-draw.ts. */
export default function Figure({figure:g}:{figure:GeoFigure}){
 const {translate:t}=useWidgetLanguage()
 return <svg className="pro-graph" style={{maxWidth:Math.round(g.w*1.15)}} viewBox={`0 0 ${g.w} ${g.h}`} role="img" aria-label={t(g.alt)}>
  {g.items.map((x,i)=>x.t==='path'?<path key={i} d={x.d} fill={x.fill?'#eaf2fc':'none'} stroke={x.thin?'#8aa0b0':x.strong?blue:ink} strokeWidth={x.thin?1.4:x.strong?4:2.4} strokeDasharray={x.dash?'6 5':undefined} strokeLinejoin="round" strokeLinecap="round"/>:x.t==='dot'?<circle key={i} cx={x.at[0]} cy={x.at[1]} r={x.r??3.6} fill={ink}/>:null)}
  <g data-no-translate fill="#122b38" stroke="#fff" strokeWidth="4" paintOrder="stroke" textAnchor="middle" fontSize="18" fontWeight="600" fontFamily="Arial,sans-serif">{g.items.map((x,i)=>x.t==='text'?<text key={i} x={x.at[0]} y={x.at[1]+6} {...(x.letter?{fontStyle:'italic',fontFamily:'Georgia,serif',fontSize:20}:x.words?{fontSize:16}:{})} {...(x.turn?{transform:`rotate(-90 ${x.at[0]} ${x.at[1]})`}:{})}>{x.words?capital(t(x.s)):x.s}</text>:null)}</g>
 </svg>
}
