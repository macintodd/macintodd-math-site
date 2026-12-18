'use client'
import type {LineAnswer,LineShade} from '@/lib/s1-extra-practice'
import {lineCorrect} from '@/lib/s1-extra-practice'

/** Touch number line from −10 to 10. Tap a tick to put a closed dot there; tap the dot again to make it open; a third
 *  tap removes it. Shade buttons appear for the dots placed. After checking, the correct graph is drawn above in blue. */
const W=520,y=46,sx=(x:number)=>30+(x+10)*23
function Drawn({a,tone,lift=0}:{a:LineAnswer;tone:string;lift?:number}){
 const ps=[...a.points].sort((p,q)=>p.x-q.x),Y=y-lift,L=sx(-10)-14,R=sx(10)+14
 const segs:[number,number,boolean,boolean][]=[]
 if(a.shade==='left'&&ps[0])segs.push([L,sx(ps[0].x),true,false])
 if(a.shade==='right'&&ps.at(-1))segs.push([sx(ps.at(-1)!.x),R,false,true])
 if(a.shade==='between'&&ps.length===2)segs.push([sx(ps[0].x),sx(ps[1].x),false,false])
 if(a.shade==='outside'&&ps.length===2){segs.push([L,sx(ps[0].x),true,false]);segs.push([sx(ps[1].x),R,false,true])}
 return <g>
  {segs.map(([a1,b1,la,ra],i)=><g key={i}><path d={`M${a1} ${Y}H${b1}`} stroke={tone} strokeWidth="6" strokeLinecap="round"/>{la&&<path d={`M${a1-6} ${Y}l13 -9v18z`} fill={tone}/>}{ra&&<path d={`M${b1+6} ${Y}l-13 -9v18z`} fill={tone}/>}</g>)}
  {ps.map(p=><circle key={p.x} cx={sx(p.x)} cy={Y} r="8" fill={p.closed?tone:'#fff'} stroke={tone} strokeWidth="3"/>)}
 </g>
}
export default function NumberLineInput({value,onChange,answer,checked}:{value:LineAnswer;onChange:(v:LineAnswer)=>void;answer:LineAnswer;checked:boolean}){
 function tap(e:React.PointerEvent<SVGSVGElement>){
  if(checked)return
  const box=e.currentTarget.getBoundingClientRect(),x=Math.round(((e.clientX-box.left)*(W/box.width)-30)/23-10)
  if(Math.abs(x)>10)return
  const i=value.points.findIndex(p=>p.x===x)
  let points=value.points
  if(i<0)points=[...value.points.slice(value.points.length>=2?1:0),{x,closed:true}]
  else if(value.points[i].closed)points=value.points.map((p,j)=>j===i?{...p,closed:false}:p)
  else points=value.points.filter((_,j)=>j!==i)
  const keep:Record<number,LineShade[]>={0:['none'],1:['none','left','right'],2:['none','between','outside']}
  onChange({points,shade:keep[points.length].includes(value.shade)?value.shade:'none'})
 }
 const n=value.points.length,shades:{id:LineShade;label:string}[]=n===1?[{id:'left',label:'Shade left ◀'},{id:'right',label:'Shade right ▶'}]:n===2?[{id:'between',label:'Shade between ◀▶'},{id:'outside',label:'Shade both outsides'}]:[]
 const ok=checked&&lineCorrect(answer,value)
 return <div className="xp-nl">
  <svg viewBox={`0 0 ${W} 80`} role="application" aria-label={`Number line from −10 to 10. Tap a number to place a dot; tap again for an open dot; a third tap removes it. ${value.points.map(p=>`${p.closed?'closed':'open'} dot at ${p.x}`).join(', ')||'No dots yet'}. Shading: ${value.shade}.`} onPointerDown={tap} className={checked?'':'xp-plot-live'}>
   <rect x="0" y="0" width={W} height="80" fill="#fff"/>
   {checked&&!ok&&<Drawn a={answer} tone="#1f5fa8" lift={22}/>}
   <path d={`M14 ${y}H${W-14}`} stroke="#33475b" strokeWidth="1.8"/><path d={`M8 ${y}l9 -5v10zM${W-8} ${y}l-9 -5v10z`} fill="#33475b"/>
   {Array.from({length:21},(_,i)=>i-10).map(t=><g key={t}><path d={`M${sx(t)} ${y-7}V${y+7}`} stroke="#33475b"/><text x={sx(t)} y={y+24} textAnchor="middle" className="eoc-tick">{t}</text></g>)}
   <Drawn a={value} tone={checked?(ok?'#16713e':'#b23a2a'):'#0f3460'}/>
  </svg>
  <div className="xp-nl-bar">
   {!checked&&shades.map(s=><button key={s.id} type="button" aria-pressed={value.shade===s.id} className={`eoc-btn eoc-btn-small ${value.shade===s.id?'xp-on':''}`} onClick={()=>onChange({...value,shade:value.shade===s.id?'none':s.id})}>{s.label}</button>)}
   {!checked&&n>0&&<button type="button" className="eoc-btn eoc-btn-small" onClick={()=>onChange({points:[],shade:'none'})}>Clear</button>}
   {checked&&!ok&&<span className="xp-nl-note">The correct graph is drawn above in blue.</span>}
  </div>
 </div>
}
