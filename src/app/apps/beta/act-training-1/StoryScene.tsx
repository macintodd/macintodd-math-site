'use client'
import {amountAt,storyAmount,type Story} from '@/lib/act-training-day1-opening'
import Punch,{Glass,PipeFlow,Pour} from '../act-training/Punch'
/** Right side of "Linear problems are everywhere": a picture that changes with x, and the graph of the same problem.
 *  The full line is dotted; the solid part and the big point follow the slider. The orange dot is the starting amount. */
const top=54,bottom=330,gx0=350,gx1=730,H=400
export default function StoryScene({s,x,word}:{s:Story;x:number;word:(t:string)=>string}){
 const a=amountAt(s.start,s.rate,x),X=(v:number)=>gx0+(gx1-gx0)*v/s.xMax,Y=(v:number)=>bottom-(bottom-top)*v/s.yMax,ticks=[0,1,2,3,4,5].map(i=>s.yMax*i/5),xStep=s.xMax>10?4:s.xMax===8?1:2,xs=Array.from({length:s.xMax/xStep+1},(_,i)=>i*xStep),money=(v:number)=>s.money?`$${v}`:String(v),left=X(x)>gx1-110,crowded=!left&&Y(a)<top+24
 return <svg className="actp-scene" viewBox={`0 0 760 ${H}`} role="img" aria-label={`${word(s.label)}. x = ${x} ${word(s.xWord)}, y = ${storyAmount(s,x)}`}>
  <Picture s={s} x={x} a={a} word={word}/>
  <g>{ticks.map(v=><g key={v}><path d={`M ${gx0} ${Y(v)} H ${gx1}`} stroke="#dbe4ec"/><text x={gx0-10} y={Y(v)+6} textAnchor="end" className="actp-tick">{money(v)}</text></g>)}
   {xs.map(v=><g key={v}><path d={`M ${X(v)} ${top} V ${bottom}`} stroke="#dbe4ec"/><text x={X(v)} y={bottom+24} textAnchor="middle" className="actp-tick">{v}</text></g>)}
   <path d={`M ${gx0} ${top-6} V ${bottom} H ${gx1+8}`} fill="none" stroke="#33506b" strokeWidth="2.5"/>
   <text x={gx0-46} y={top-22} className="actp-axis">{word(s.yAxis)}</text><text x={(gx0+gx1)/2} y={bottom+52} textAnchor="middle" className="actp-axis">{word(s.xAxis)}</text>
   <path d={`M ${X(0)} ${Y(s.start)} L ${X(s.xMax)} ${Y(amountAt(s.start,s.rate,s.xMax))}`} stroke="#9db0c2" strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round"/>
   <path d={`M ${X(x)} ${bottom} V ${Y(a)} H ${gx0}`} fill="none" stroke="#1f5fc4" strokeWidth="2" strokeDasharray="6 5"/>
   <path d={`M ${X(0)} ${Y(s.start)} L ${X(x)} ${Y(a)}`} stroke="#14663a" strokeWidth="5" strokeLinecap="round"/>
   <circle cx={X(0)} cy={Y(s.start)} r="8" fill="#d9621f" stroke="#fff" strokeWidth="2.5"/><circle cx={X(x)} cy={Y(a)} r="9" fill="#1f5fc4" stroke="#fff" strokeWidth="3"/>
   <text x={X(x)+(left?-14:crowded?24:14)} y={Y(a)+(crowded?2:s.rate<0?-14:left?-14:24)} textAnchor={left?'end':'start'} className="actp-pt">({x}, {a})</text></g>
 </svg>
}
function Picture({s,x,a,word}:{s:Story;x:number;a:number;word:(t:string)=>string}){
 const big=<><text x="140" y="374" textAnchor="middle" className="actp-amount">{storyAmount(s,x)}</text>{!s.money&&<text x="140" y="394" textAnchor="middle" className="actp-axis">{word('gallons')}</text>}</>
 if(s.key==='fill'||s.key==='drain'){const lvl=320-250*a/100,on=x>0&&!(s.key==='drain'&&a<=0)
  return <g><defs><clipPath id="actp-tank"><rect x="60" y="70" width="160" height="250" rx="14"/></clipPath></defs>
   {s.key==='fill'&&<><path d="M 10 40 H 110 V 72" fill="none" stroke="#8ea3b5" strokeWidth="16" strokeLinejoin="round"/><path d="M 10 40 H 110 V 72" fill="none" stroke="#e4ecf2" strokeWidth="9" strokeLinejoin="round"/><PipeFlow d="M 10 40 H 110 V 72" on={on} width={9}/><circle cx="56" cy="40" r="13" fill={on?'#1f9d55':'#c0392b'} stroke="#fff" strokeWidth="3"/></>}
   {s.key==='drain'&&<><path d="M 214 306 H 262 V 330" fill="none" stroke="#8ea3b5" strokeWidth="16" strokeLinejoin="round"/><path d="M 214 306 H 262 V 330" fill="none" stroke="#e4ecf2" strokeWidth="9" strokeLinejoin="round"/><PipeFlow d="M 214 306 H 262 V 330" on={on} width={9}/><circle cx="240" cy="306" r="13" fill={on?'#1f9d55':'#c0392b'} stroke="#fff" strokeWidth="3"/><Pour x={262} y={330} y1={396} rate={on?10:0}/></>}
   <rect x="60" y="70" width="160" height="250" rx="14" fill="#f3f7fb" stroke="#33506b" strokeWidth="4"/><g clipPath="url(#actp-tank)"><Punch key={s.key} x0={60} x1={220} bottom={320} level={lvl} flow={s.key==='fill'?{x:110,y:70,rate:on?10:0}:undefined}/><Glass x0={60} x1={220} top={70} bottom={320}/></g><rect x="60" y="70" width="160" height="250" rx="14" fill="none" stroke="#33506b" strokeWidth="4"/>{big}</g>}
 if(s.key==='save'){const bills=Math.round(a/10)
  return <g><rect x="96" y="58" width="88" height="22" rx="8" fill="#8f3d0e"/><path d="M 84 88 Q 60 100 60 130 V 300 Q 60 326 88 326 H 192 Q 220 326 220 300 V 130 Q 220 100 196 88 Z" fill="#eef5fb" stroke="#33506b" strokeWidth="4"/>
   {Array.from({length:bills},(_,i)=><g key={i} transform={`translate(${i%2?142:74} ${306-Math.floor(i/2)*16})`}><rect width="64" height="14" rx="2" fill="#7cc79a" stroke="#14663a" strokeWidth="1.5"/><circle cx="32" cy="7" r="4" fill="#e9f7ee"/></g>)}{big}</g>}
 if(s.key==='ride'){
  return <g><rect x="50" y="58" width="180" height="92" rx="12" fill="#13294b"/><text x="140" y="84" textAnchor="middle" className="actp-meter-tag">$4 + $2 × {x}</text><text x="140" y="132" textAnchor="middle" className="actp-meter">${a}</text>
   <rect x="16" y="262" width="250" height="46" rx="6" fill="#5a6b7c"/><path d="M 24 285 H 262" stroke="#ffe08a" strokeWidth="3" strokeDasharray="14 10"/>
   {/* the teacher's car (picture supplied Dec 30, 2026) */}
   <image href="/images/act-ride-car.webp" x="0" y="238" width="118" height="35.2" className="actp-move" style={{transform:`translate(${10+136*x/s.xMax}px,0px)`}}/>
   <text x="140" y="340" textAnchor="middle" className="actp-amount">{x} {word('miles')}</text></g>}
 return <g><circle cx="140" cy="134" r="76" fill="#fffcf3" stroke="#33506b" strokeWidth="5"/>{x>0&&<path d={`M 140 134 L 140 66 A 68 68 0 ${x>6?1:0} 1 ${140+68*Math.sin(x*Math.PI/6)} ${134-68*Math.cos(x*Math.PI/6)} Z`} fill="#f6d9a8"/>}{Array.from({length:12},(_,i)=><circle key={i} cx={140+62*Math.sin(i*Math.PI/6)} cy={134-62*Math.cos(i*Math.PI/6)} r="4" fill="#33506b"/>)}<path d="M 140 134 V 82" stroke="#33506b" strokeWidth="4" strokeLinecap="round"/><path d={`M 140 134 L ${140+42*Math.sin(x*Math.PI/6)} ${134-42*Math.cos(x*Math.PI/6)}`} stroke="#d9621f" strokeWidth="7" strokeLinecap="round"/>
  <text x="140" y="240" textAnchor="middle" className="actp-axis">{x} {word('hours')}</text>{Array.from({length:x},(_,i)=><g key={i} transform={`translate(${i%4*52+38} ${256+Math.floor(i/4)*36})`}><rect width="46" height="28" rx="4" fill="#7cc79a" stroke="#14663a" strokeWidth="2"/><text x="23" y="20" textAnchor="middle" className="actp-bill">$15</text></g>)}{big}</g>
}
