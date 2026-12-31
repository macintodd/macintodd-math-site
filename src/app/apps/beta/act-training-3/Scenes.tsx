'use client'
import type {ReactNode} from 'react'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 3 scenes: a phone battery after it is unplugged, B = 96 − 8h, with a battery-vs-hours graph.
 *  Pure drawings driven by the three buttons of each slide. */
const NAVY='#13294b',ORANGE='#e06a26',BLUE='#1f5fc4',GREEN='#1f9d55',RED='#c0392b',GOLD='#f2b632',PURPLE='#7b3fb3'
const battColor=(v:number)=>v>50?GREEN:v>20?GOLD:RED

function Phone({x,y,level,label,w=120}:{x:number;y:number;level:number;label?:string;w?:number}){
 const h=w*1.9,inner=h-40,fill=Math.max(0,Math.min(100,level))
 return <g transform={`translate(${x},${y})`}>
  <rect width={w} height={h} rx="18" fill="#1d2b3c"/><rect x="8" y="22" width={w-16} height={h-44} rx="8" fill="#eaf1f8"/>
  <rect x={w/2-14} y="8" width="28" height="6" rx="3" fill="#56677c"/>
  <rect x="20" y={34} width={w-40} height={inner-24} rx="8" fill="#fff" stroke="#33506b" strokeWidth="3"/><rect x={w/2-12} y={26} width="24" height="8" rx="2" fill="#33506b"/>
  <rect x="25" y={34+5+(inner-34)*(1-fill/100)} width={w-50} height={(inner-34)*fill/100} rx="5" fill={battColor(fill)}/>
  <text x={w/2} y={h/2+12} textAnchor="middle" className="pb-svg-phone">{Math.round(level)}%</text>
  {label&&<text x={w/2} y={h+22} textAnchor="middle" className="pb-svg-small">{label}</text>}
 </g>
}
/** Battery-vs-hours axes. */
function Axes({gx0,gx1,gy0,gy1,xMax,yMax,xStep,yStep,show,children}:{gx0:number;gx1:number;gy0:number;gy1:number;xMax:number;yMax:number;xStep:number;yStep:number;show:(s:string)=>string;children:(X:(v:number)=>number,Y:(v:number)=>number)=>ReactNode}){
 const X=(v:number)=>gx0+(gx1-gx0)*v/xMax,Y=(v:number)=>gy0-(gy0-gy1)*v/yMax
 return <g>
  {Array.from({length:xMax/xStep+1},(_,i)=><line key={'v'+i} x1={X(i*xStep)} x2={X(i*xStep)} y1={gy0} y2={gy1} stroke="#e3e9f0"/>)}
  {Array.from({length:yMax/yStep+1},(_,i)=><line key={'h'+i} y1={Y(i*yStep)} y2={Y(i*yStep)} x1={gx0} x2={gx1} stroke="#e3e9f0"/>)}
  <line x1={gx0} x2={gx1} y1={gy0} y2={gy0} stroke={NAVY} strokeWidth="2.5"/><line x1={gx0} x2={gx0} y1={gy0} y2={gy1} stroke={NAVY} strokeWidth="2.5"/>
  {Array.from({length:xMax/xStep+1},(_,i)=><text key={'xl'+i} x={X(i*xStep)} y={gy0+20} textAnchor="middle" className="pb-svg-small">{i*xStep}</text>)}
  {Array.from({length:yMax/yStep+1},(_,i)=><text key={'yl'+i} x={gx0-8} y={Y(i*yStep)+5} textAnchor="end" className="pb-svg-small">{i*yStep}</text>)}
  <text x={(gx0+gx1)/2} y={gy0+42} textAnchor="middle" className="pb-svg-axis" fill={NAVY}>{show('hours unplugged')}</text>
  <text transform={`translate(${gx0-44},${(gy0+gy1)/2}) rotate(-90)`} textAnchor="middle" className="pb-svg-axis" fill={NAVY}>{show('battery %')}</text>
  {children(X,Y)}
 </g>
}

/** Jumbotron graphic for the scouting report: a phone at 96% with the equation glowing under it. */
export function ScoutPhone({show}:{show:(s:string)=>string}){
 return <svg className="pb-svg" viewBox="0 0 320 300" role="img" aria-label={`${show('Battery')} 96%, B = 96 − 8h`}>
  <Phone x={100} y={6} level={96} w={120}/>
  <rect x="40" y="248" width="240" height="44" rx="10" fill="#0b1630" stroke={GOLD} strokeWidth="2"/><text x="160" y="278" textAnchor="middle" className="pb-svg-led-mid" style={{fontSize:24}}>B = 96 − 8h</text>
 </svg>
}

/** The starting level is simply there, never filled up: filling is a slope idea (teacher, Dec 31 2026).
 *  Step 1: the starting value. Unplug at 100, 60 or 96 percent; the start lands on the y-axis. */
export function StartScene({active,seen,show}:SceneProps){
 const starts=[100,60,96],cur=active===null?null:starts[active],level=cur??0
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={cur===null?show('Battery'):`${show('start: 96% at h = 0')}`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <Phone x={20} y={60} level={level} w={130}/>
  <Axes gx0={240} gx1={590} gy0={340} gy1={40} xMax={12} yMax={100} xStep={2} yStep={20} show={show}>{(X,Y)=><>
   {seen.map(i=>starts[i]).filter(v=>v!==cur).map(v=><circle key={v} cx={X(0)} cy={Y(v)} r="7" fill="#9db0c4"/>)}
   {cur!==null&&<g className="pb-tag"><path d={`M 150 ${60+247*(1-level/100)} L ${X(0)-10} ${Y(level)}`} stroke={GOLD} strokeWidth="3" strokeDasharray="6 5"/><circle cx={X(0)} cy={Y(level)} r="10" fill={ORANGE}/><circle cx={X(0)} cy={Y(level)} r="17" className="acttank-ring"/>
    <rect x={X(0)+22} y={Y(level)-18} width="230" height="36" rx="8" fill={NAVY}/><text x={X(0)+137} y={Y(level)+6} textAnchor="middle" className="pb-svg-note">(0, {cur}) · {show('y-intercept')}</text></g>}
  </>}</Axes>
 </svg>
}

/** Step 2: slope as the change for ONE step, drawn as a staircase on B = 96 − 8h. */
export function StairScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1500)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={show('slope = −8')}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <Axes gx0={70} gx1={590} gy0={340} gy1={30} xMax={12} yMax={100} xStep={1} yStep={20} show={show}>{(X,Y)=>{
   const step=(h:number,k:string,lab:boolean)=><g key={k}><path d={`M ${X(h)} ${Y(96-8*h)} H ${X(h+1)} V ${Y(96-8*(h+1))}`} fill="none" stroke={ORANGE} strokeWidth="5" strokeLinejoin="round"/>{lab&&<><text x={(X(h)+X(h+1))/2} y={Y(96-8*h)-10} textAnchor="middle" className="pb-svg-small" fill={NAVY}>{show('1 hour')}</text><text x={X(h+1)+8} y={(Y(96-8*h)+Y(96-8*(h+1)))/2+5} className="pb-svg-label" fill={RED}>−8</text></>}</g>
   return <>
    <line x1={X(0)} y1={Y(96)} x2={X(12)} y2={Y(0)} stroke={BLUE} strokeWidth="4"/>
    {seen.includes(0)&&(active!==0||p>.3)&&step(0,'s0',true)}
    {seen.includes(1)&&[8,9,10].filter((_,i)=>active!==1||p>i/3).map((h,i)=>step(h,'s'+h,i===2))}
    {seen.includes(1)&&(active!==1||p>.95)&&<text x={X(12)} y={Y(44)} textAnchor="end" className="pb-svg-label pb-tag" fill={RED}>3 {show('hours')}: −24</text>}
    {seen.includes(2)&&(active!==2||p>.2)&&<g className="pb-tag"><circle cx={X(2)} cy={Y(80)} r="8" fill={PURPLE}/><circle cx={X(7)} cy={Y(40)} r="8" fill={PURPLE}/>
     <path d={`M ${X(2)} ${Y(80)} H ${X(7)} V ${Y(40)}`} fill="none" stroke={PURPLE} strokeWidth="3" strokeDasharray="7 5"/>
     <text x={X(4.5)} y={Y(80)-10} textAnchor="middle" className="pb-svg-small" fill={PURPLE}>{show('change in x')}: 7 − 2 = 5</text><text x={X(7)+10} y={Y(60)} className="pb-svg-small" fill={PURPLE}>{show('change in y')}: 40 − 80 = −40</text>
     <rect x={X(7.4)} y={Y(52)} width="200" height="40" rx="10" fill={NAVY}/><text x={X(7.4)+100} y={Y(52)+26} textAnchor="middle" className="pb-svg-note">−40 ÷ 5 = −8</text></g>}
    <text x={X(0.4)} y={Y(8)} className="pb-svg-label" fill={BLUE}>B = 96 − 8h</text></>}}</Axes>
 </svg>
}

/** Step 3: sign and size. Three phones on the same graph: gaming drains fast, texting slowly, charging goes up. */
const modes=[{label:'Gaming',start:100,rate:-20,color:RED,rateLabel:'−20 per hour'},{label:'Texting',start:100,rate:-5,color:BLUE,rateLabel:'−5 per hour'},{label:'Charging',start:0,rate:25,color:GREEN,rateLabel:'+25 per hour'}]
export function CompareScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1800)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={show('steeper = faster')}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <Axes gx0={70} gx1={590} gy0={340} gy1={30} xMax={12} yMax={100} xStep={2} yStep={20} show={show}>{(X,Y)=><>
   {modes.map((mo,i)=>{if(!seen.includes(i))return null;const end=mo.rate<0?Math.min(12,mo.start/-mo.rate):Math.min(12,(100-mo.start)/mo.rate),t=active===i?end*p:end,v=mo.start+mo.rate*t
    return <g key={i}><line x1={X(0)} y1={Y(mo.start)} x2={X(t)} y2={Y(v)} stroke={mo.color} strokeWidth="5" strokeLinecap="round"/><circle cx={X(t)} cy={Y(v)} r="8" fill={mo.color}/>
     <text x={X(t)+(mo.rate<0&&t>10?-12:12)} y={Y(v)+(mo.rate>0?-8:mo.rate>-10?30:-12)} textAnchor={mo.rate<0&&t>10?'end':'start'} className="pb-svg-label" fill={mo.color}>{show(mo.label)} · {show(mo.rateLabel)}</text></g>})}
   {seen.length>=3&&<g className="pb-tag"><rect x={X(5.2)} y={Y(96)} width="240" height="40" rx="10" fill={NAVY}/><text x={X(5.2)+120} y={Y(96)+26} textAnchor="middle" className="pb-svg-note">{show('steeper = faster')}</text></g>}
  </>}</Axes>
 </svg>
}

/** Step 4: say what each number means, with the three callouts on the battery line. */
export function MeaningScene({seen,show}:SceneProps){
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('96 = battery at the start')}. ${show('−8 = loses 8% each hour')}. ${show('12 = dies after 12 hours')}.`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <Axes gx0={70} gx1={590} gy0={340} gy1={30} xMax={14} yMax={100} xStep={2} yStep={20} show={show}>{(X,Y)=><>
   <line x1={X(0)} y1={Y(96)} x2={X(12)} y2={Y(0)} stroke={BLUE} strokeWidth="4"/>
   {seen.includes(0)&&<g className="pb-tag"><circle cx={X(0)} cy={Y(96)} r="9" fill={ORANGE}/><rect x={X(0)+18} y={Y(96)-18} width="260" height="34" rx="8" fill={ORANGE}/><text x={X(0)+148} y={Y(96)+5} textAnchor="middle" className="pb-svg-note">{show('96 = battery at the start')}</text></g>}
   {seen.includes(1)&&<g className="pb-tag"><path d={`M ${X(4)} ${Y(64)} H ${X(5)} V ${Y(56)}`} fill="none" stroke={RED} strokeWidth="5"/><rect x={X(5)+14} y={Y(64)-12} width="250" height="34" rx="8" fill={RED}/><text x={X(5)+139} y={Y(64)+11} textAnchor="middle" className="pb-svg-note">{show('−8 = loses 8% each hour')}</text></g>}
   {seen.includes(2)&&<g className="pb-tag"><circle cx={X(12)} cy={Y(0)} r="9" fill={PURPLE}/><circle cx={X(12)} cy={Y(0)} r="16" className="acttank-ring"/><path d={`M ${X(0.6)+270} ${Y(24)} L ${X(12)-14} ${Y(0)-6}`} stroke={PURPLE} strokeWidth="3" strokeDasharray="6 5"/><rect x={X(0.6)} y={Y(30)} width="270" height="34" rx="8" fill={PURPLE}/><text x={X(0.6)+135} y={Y(30)+23} textAnchor="middle" className="pb-svg-note">{show('12 = dies after 12 hours')}</text><text x={X(12)} y={Y(0)-22} textAnchor="middle" className="pb-svg-small" fill={PURPLE}>{show('x-intercept')}</text></g>}
  </>}</Axes>
 </svg>
}

/** The ACT's three disguises for slope: a table, two points, and ax + by = c. */
export function DisguiseScene({seen,show}:SceneProps){
 return <div className="pb-cards">
  <div className={`pb-card ${seen.includes(0)?'pb-card-on':''}`}><h4>{show('From a table')}</h4><table className="pb-table"><tbody><tr><th>x</th><td>0</td><td>2</td><td>4</td><td>6</td></tr><tr><th>y</th><td>5</td><td>11</td><td>17</td><td>23</td></tr></tbody></table>
   {seen.includes(0)&&<p className="pb-tag"><b>+6</b> ÷ <b>+2</b> = <b className="pb-big">3</b></p>}</div>
  <div className={`pb-card ${seen.includes(1)?'pb-card-on':''}`}><h4>{show('From two points')}</h4><p className="pb-pts">(−1, 4) · (3, −4)</p>
   {seen.includes(1)&&<p className="pb-tag">(−4 − 4) ÷ (3 − (−1)) = −8 ÷ 4 = <b className="pb-big">−2</b></p>}</div>
  <div className={`pb-card ${seen.includes(2)?'pb-card-on':''}`}><h4>{show('From ax + by = c')}</h4><p className="pb-pts">3x + 2y = 12</p>
   {seen.includes(2)&&<div className="pb-tag"><p>{show('solve for y')}: 2y = −3x + 12</p><p>y = <b className="pb-big">−1.5</b>x + <b>6</b></p></div>}</div>
 </div>
}
