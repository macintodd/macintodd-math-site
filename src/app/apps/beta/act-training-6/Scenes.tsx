'use client'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 6 scenes: a guard's points per game (12, 15, 9, 20, 14). Read the graph's labels and scale, level the
 *  stacks to find the mean, line up for the median and watch an outlier drag the mean, a shot chart table, and a crowd
 *  line graph. Pure drawings driven by the buttons. */
const NAVY='#13294b',ORANGE='#e06a26',BLUE='#1f5fc4',GREEN='#1f9d55',RED='#c0392b',GOLD='#f2b632'
const PTS=[12,15,9,20,14]

/** Jumbotron graphic: the stat sheet with game 6 blank and the average goal. */
export function ScoutStats({show}:{show:(s:string)=>string}){
 return <svg className="pb-svg" viewBox="0 0 330 300" role="img" aria-label={`${show('STAT SHEET')}: 12, 15, 9, 20, 14, ?; ${show('AVG GOAL')} 15`}>
  <rect x="20" y="10" width="290" height="280" rx="16" fill="#0b1a33" stroke="#fff" strokeWidth="3"/>
  <text x="165" y="42" textAnchor="middle" className="pb-svg-led-label">{show('STAT SHEET')}</text>
  {[...PTS,null].map((v,i)=><g key={i} transform={`translate(${40+(i%3)*90},${62+Math.floor(i/3)*82})`}><rect width="70" height="68" rx="8" fill="#13294b" stroke="#33506b" strokeWidth="2"/><text x="35" y="20" textAnchor="middle" className="pb-svg-led-small">G{i+1}</text><text x="35" y="56" textAnchor="middle" className={`pb-svg-led-mid${v===null?' pb-blink':''}`}>{v??'?'}</text></g>)}
  <text x="165" y="258" textAnchor="middle" className="pb-svg-led-small">{show('AVG GOAL')}</text><text x="165" y="282" textAnchor="middle" className="pb-svg-led-mid" style={{fill:'#7ee2a8',fontSize:24}}>15</text>
 </svg>
}

/** Step 1: read the labels and the scale before the numbers. */
export function LabelsScene({seen,show}:SceneProps){
 const Y=(v:number)=>330-v*11,t=seen.includes(0),s=seen.includes(1),bar=seen.includes(2)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('Points by game')}: 12, 15, 9, 20, 14; ${show('each line = 4 points')}`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <text x="330" y="36" textAnchor="middle" className="pb-svg-title" style={t?{fill:ORANGE}:undefined}>{show('Points by game')}</text>{t&&<rect x="210" y="12" width="240" height="34" rx="8" fill="none" stroke={GOLD} strokeWidth="3" className="pb-tag"/>}
  {[0,4,8,12,16,20,24].map(v=><g key={v}><line x1="80" x2="590" y1={Y(v)} y2={Y(v)} stroke={s?'#9fb4cc':'#e3e9f0'} strokeWidth={s?2:1}/><text x="66" y={Y(v)+5} textAnchor="end" className="pb-svg-small" style={s?{fill:ORANGE,fontWeight:800}:undefined}>{v}</text></g>)}
  {PTS.map((v,i)=>{const x=110+i*96,on=bar&&i===3
   return <g key={i}><rect x={x} y={Y(v)} width="56" height={v*11} fill={on?ORANGE:BLUE} opacity={bar&&!on?.45:1}/><text x={x+28} y="352" textAnchor="middle" className="pb-svg-small">{show('Game')} {i+1}</text>
    {on&&<g className="pb-tag"><line x1="80" x2={x} y1={Y(v)} y2={Y(v)} stroke={ORANGE} strokeWidth="3" strokeDasharray="6 5"/><text x={x+28} y={Y(v)-10} textAnchor="middle" className="pb-svg-label" fill={ORANGE}>20</text></g>}</g>})}
  {s&&<g className="pb-tag"><rect x="90" y="54" width="170" height="30" rx="8" fill="#fff6d8" stroke={GOLD} strokeWidth="2"/><text x="175" y="75" textAnchor="middle" className="pb-svg-small" fill={NAVY}>{show('each line = 4 points')}</text></g>}
  <text x="22" y="200" className="pb-svg-small" transform="rotate(-90 22 200)" textAnchor="middle">{show('points')}</text>
 </svg>
}

/** Step 2: stack the points, level them to the mean, then find what game 6 needs. */
export function LevelScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1400),U=11,base=330,lev=seen.includes(1),goal=seen.includes(2)
 const f=active===1?p:lev?1:0
 const h=(v:number,avg:number)=>v+(avg-v)*f
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('total')} 70, ${show('mean')} 14; 15 × 6 = 90, 90 − 70 = 20`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><line x1="40" x2="600" y1={base} y2={base} stroke="#33506b" strokeWidth="2"/>
  {PTS.map((v,i)=>{const x=120+i*78,hh=h(v,14)
   return <g key={i}>{Array.from({length:Math.round(hh)},(_,k)=><rect key={k} x={x} y={base-(k+1)*U} width="56" height={U-2} rx="2" fill={BLUE} opacity={.55+.45*((k%5)/4)}/>)}
    <text x={x+28} y={base+22} textAnchor="middle" className="pb-svg-small">G{i+1}</text>{!lev&&<text x={x+28} y={base-v*U-8} textAnchor="middle" className="pb-svg-label" fill={NAVY}>{v}</text>}</g>})}
  {goal&&<g className="pb-tag">{Array.from({length:20},(_,k)=><rect key={k} x={120+5*78} y={base-(k+1)*U} width="56" height={U-2} rx="2" fill={GREEN}/>)}<text x={120+5*78+28} y={base-20*U-8} textAnchor="middle" className="pb-svg-label" fill={GREEN}>20</text><text x={120+5*78+28} y={base+22} textAnchor="middle" className="pb-svg-small">G6</text>
   <line x1="110" x2="590" y1={base-15*U} y2={base-15*U} stroke={GREEN} strokeWidth="3" strokeDasharray="8 6"/></g>}
  {lev&&<g className="pb-tag"><line x1="110" x2={goal?590:510} y1={base-14*U} y2={base-14*U} stroke={ORANGE} strokeWidth="3"/><text x="12" y={base-14*U+6} className="pb-svg-label" fill={ORANGE}>{show('mean')} 14</text></g>}
  {seen.includes(0)&&<g className="pb-tag"><rect x="360" y="16" width="240" height="40" rx="10" fill="#eef3f8"/><text x="480" y="43" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('total')}: 70</text></g>}
  {goal&&<g className="pb-tag"><rect x="40" y="16" width="300" height="40" rx="10" fill="#fff6d8" stroke={GOLD} strokeWidth="2"/><text x="190" y="43" textAnchor="middle" className="pb-svg-label" fill={GREEN}>15 × 6 = 90 → 90 − 70 = 20</text></g>}
 </svg>
}

/** Step 3: line them up, take the middle; an outlier drags the mean but barely moves the median. */
export function MedianScene({seen,show}:SceneProps){
 const sorted=seen.includes(0),mid=seen.includes(1),out=seen.includes(2),xs=out?[9,12,14,15,20,40]:sorted?[9,12,14,15,20]:PTS
 const W=88,x0=310-xs.length*W/2,mean=xs.reduce((a,v)=>a+v,0)/xs.length,med=xs.length%2?xs[2]:(xs[2]+xs[3])/2
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('in order')}: ${xs.join(', ')}; ${show('median')} ${med}; ${show('mean')} ${mean}`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  {xs.map((v,i)=>{const isMid=mid&&(xs.length%2?i===2:i===2||i===3),o=out&&i===5
   return <g key={`${v}-${i}`} transform={`translate(${x0+i*W},90)`} className={o?'pb-tag':undefined}><rect width={W-14} height="74" rx="12" fill={o?RED:isMid?GREEN:NAVY}/><text x={(W-14)/2} y="48" textAnchor="middle" className="pb-svg-led-mid" style={{fill:'#fff'}}>{v}</text>
    {isMid&&<path d={`M${(W-14)/2} 84 l -10 14 h 20 z`} fill={GREEN}/>}</g>})}
  {mid&&<text x="310" y="226" textAnchor="middle" className="pb-svg-label pb-tag" fill={GREEN}>{show('median')} = {med}</text>}
  {mid&&<text x="310" y="262" textAnchor="middle" className="pb-svg-label pb-tag" fill={ORANGE}>{show('mean')} = {Math.round(mean*10)/10}</text>}
  {out&&<g className="pb-tag"><rect x="90" y="292" width="440" height="80" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="310" y="324" textAnchor="middle" className="pb-svg-label" fill={NAVY}>40 = {show('outlier')}: {show('mean')} 14 → 18.3</text><text x="310" y="356" textAnchor="middle" className="pb-svg-label" fill={GREEN}>{show('median')} 14 → 14.5</text></g>}
 </svg>
}

/** Step 4: the shot chart two-way table; divide by the right total. */
export function ShotTableScene({active,seen,show}:SceneProps){
 const mode=active??(seen.length?seen[seen.length-1]:-1)
 const on=(r:number,c:number)=>mode===0?r===2&&(c===0||c===2):mode===1?r===1&&(c===0||c===2):mode===2?c===0&&(r===1||r===2):false
 const rows:[string,number,number,number][]=[[show('two-pointers'),45,30,75],[show('three-pointers'),15,35,50],[show('total'),60,65,125]]
 const ans=['60/125 = 12/25','15/50 = 3/10','15/60 = 1/4'][mode]??''
 return <div className="pb-cards">
  <table className="pb-table"><thead><tr><th></th><th>{show('made')}</th><th>{show('missed')}</th><th>{show('total')}</th></tr></thead>
   <tbody>{rows.map((r,i)=><tr key={i}><th>{r[0]}</th>{[1,2,3].map(c=><td key={c} style={on(i,c-1)?{background:'#fff1c2',outline:`3px solid ${GOLD}`}:undefined}>{r[c]}</td>)}</tr>)}</tbody></table>
  {ans&&<p key={mode} className="pb-prop-win pb-tag" style={{fontSize:30,margin:'6px 0'}}>{ans}</p>}
  {mode===2&&<p className="pb-tag" style={{color:RED,fontWeight:800,margin:0}}>✗ 15/50 · ✗ 15/125</p>}
 </div>
}

/** Read a line graph: a point, the biggest jump, the average rate. */
export function CrowdScene({seen,show}:SceneProps){
 const fans=[150,180,170,240,230,260],X=(i:number)=>100+i*92,Y=(v:number)=>340-(v-100)*1.3
 const pt=seen.includes(0),jump=seen.includes(1),rate=seen.includes(2)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('Home crowd')}: ${fans.join(', ')}; ${show('biggest jump')} +70`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><text x="330" y="34" textAnchor="middle" className="pb-svg-title">{show('Home crowd')}</text>
  {[100,150,200,250,300].map(v=><g key={v}><line x1="80" x2="600" y1={Y(v)} y2={Y(v)} stroke="#e3e9f0"/><text x="70" y={Y(v)+5} textAnchor="end" className="pb-svg-small">{v}</text></g>)}
  <text x="560" y={Y(300)-8} textAnchor="end" className="pb-svg-tiny" fill="#4b5b6e">{show('each line = 50 fans')}</text>
  <path d={fans.map((v,i)=>`${i?'L':'M'}${X(i)} ${Y(v)}`).join(' ')} fill="none" stroke={BLUE} strokeWidth="4"/>
  {jump&&<path d={`M${X(2)} ${Y(170)} L${X(3)} ${Y(240)}`} stroke={ORANGE} strokeWidth="8" className="pb-tag"/>}
  {rate&&<path d={`M${X(0)} ${Y(150)} L${X(5)} ${Y(260)}`} stroke={GREEN} strokeWidth="3" strokeDasharray="8 6" className="pb-tag"/>}
  {fans.map((v,i)=><g key={i}><circle cx={X(i)} cy={Y(v)} r="7" fill={pt&&i===3?ORANGE:NAVY}/><text x={X(i)} y="366" textAnchor="middle" className="pb-svg-small">{show('Game')} {i+1}</text></g>)}
  {pt&&<g className="pb-tag"><line x1="80" x2={X(3)} y1={Y(240)} y2={Y(240)} stroke={ORANGE} strokeWidth="2" strokeDasharray="5 5"/><text x={X(3)} y={Y(240)-14} textAnchor="middle" className="pb-svg-label" fill={ORANGE}>240</text></g>}
  {jump&&<text x={(X(2)+X(3))/2+34} y={Y(205)+6} className="pb-svg-label pb-tag" fill={ORANGE}>+70</text>}
  {rate&&<g className="pb-tag"><rect x="270" y="282" width="330" height="36" rx="10" fill="#fff6d8" stroke={GOLD} strokeWidth="2"/><text x="435" y="307" textAnchor="middle" className="pb-svg-label" fill={GREEN}>(260 − 150) ÷ 5 = 22 {show('per game')}</text></g>}
 </svg>
}
