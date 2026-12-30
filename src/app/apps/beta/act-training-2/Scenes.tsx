'use client'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 2 scenes: the Generals box score (23 baskets, 52 points → 17 twos, 6 threes).
 *  Orange = 2-pointers (x), blue = 3-pointers (y). Every scene is a pure drawing driven by the three buttons. */
const ORANGE='#e06a26',BLUE='#1f5fc4',GOLD='#f2b632',NAVY='#13294b',SKY='#0b74b3'
const N=23,TWOS=17,THREES=6

/** Jumbotron box score for the scouting report. */
export function BoxScore({show}:{show:(s:string)=>string}){
 return <svg className="pb-svg" viewBox="0 0 320 190" role="img" aria-label={`${show('made baskets')} 23, ${show('points')} 52, ${show('3-pointers')} ?`}>
  <rect x="4" y="4" width="312" height="182" rx="14" fill="#0b1630" stroke="#2b4a7a" strokeWidth="3"/>
  <text x="160" y="34" textAnchor="middle" className="pb-svg-led-label">GENERALS</text>
  <text x="160" y="92" textAnchor="middle" className="pb-svg-led-big">52</text>
  <g className="pb-svg-led-small"><text x="60" y="140" textAnchor="middle">{show('made baskets')}</text><text x="160" y="140" textAnchor="middle">{show('2-pointers')}</text><text x="260" y="140" textAnchor="middle">{show('3-pointers')}</text></g>
  <g className="pb-svg-led-mid"><text x="60" y="174" textAnchor="middle">23</text><text x="160" y="174" textAnchor="middle" className="pb-blink">?</text><text x="260" y="174" textAnchor="middle" className="pb-blink">?</text></g>
 </svg>
}

/** 23 made shots on a half court: 17 inside the arc, 6 outside (hand-placed spots). */
const inside=[[150,80],[215,72],[385,72],[450,80],[110,140],[175,128],[425,128],[490,140],[300,112],[248,168],[352,168],[150,200],[450,200],[215,250],[385,250],[300,290],[300,215]]
const outside=[[50,250],[550,250],[95,345],[505,345],[205,385],[395,385]]
const ARC='M 28 40 L 28 140 A 300 300 0 0 0 572 140 L 572 40'
/** The part being talked about is bright and the other part fades. SKY = what the question wants (still the 3-pointers). */
export function CourtScene({active,seen,show}:Omit<SceneProps,'stamp'>){
 const twos=seen.includes(0),threes=seen.includes(1)||active===2,ask=active===2,outer=ask?SKY:BLUE
 const ball=(x:number,y:number,color:string|null,k:string,dim:boolean)=><g key={k} transform={`translate(${x},${y})`} opacity={dim?.35:1} className="pb-fade"><circle r={dim||active===null?12:15} fill={color??'#c7cfd8'} stroke="#fff" strokeWidth="2.5"/>{!color&&<text y="5" textAnchor="middle" className="pb-svg-q">?</text>}</g>
 const tag=(x:number,on:boolean,color:string,text:string)=><g className="pb-tag"><rect x={x} y="418" width="290" height="38" rx="10" fill={on?color:'#fff'} stroke={color} strokeWidth="3"/><text x={x+145} y="443" textAnchor="middle" className="pb-svg-label" fill={on?'#fff':color}>{show(text)}</text></g>
 return <svg className="pb-svg" viewBox="0 0 600 500" role="img" aria-label={`${show('x = number of 2-pointers')}. ${show('y = number of 3-pointers')}.`}>
  <rect x="0" y="0" width="600" height="410" rx="14" fill={ask?'#8fcbee':active===1?'#8eaee8':active===0?'#e9edf2':threes?'#c9d9f3':'#e9c89a'} className="pb-fade"/>
  <path d={`${ARC} Z`} fill={active===0?'#f39a5f':active!==null?'#f3ede6':twos?'#f8d2b6':'#f1d6b0'} className="pb-fade"/>
  <path d={ARC} fill="none" stroke="#fff" strokeWidth="5"/>
  <rect x="240" y="40" width="120" height="170" fill="none" stroke="#fff" strokeWidth="5"/><circle cx="300" cy="210" r="60" fill="none" stroke="#fff" strokeWidth="5"/>
  <path d="M 0 40 H 600" stroke="#fff" strokeWidth="6"/><rect x="270" y="30" width="60" height="6" fill={NAVY}/><circle cx="300" cy="52" r="13" fill="none" stroke={ORANGE} strokeWidth="5"/>
  {inside.map(([x,y],i)=>ball(x,y,twos?'#c2540f':null,'i'+i,active===1||ask))}{outside.map(([x,y],i)=>ball(x,y,threes?outer:null,'o'+i,active===0))}
  {twos&&tag(6,active===0,'#b9500f','x = number of 2-pointers')}
  {threes&&tag(304,active===1||ask,outer,'y = number of 3-pointers')}
  {ask&&<g className="pb-tag"><rect x="6" y="462" width="588" height="34" rx="10" fill={SKY}/><text x="300" y="485" textAnchor="middle" className="pb-svg-note">{show('The question asks for y: a number of shots, not points.')}</text></g>}
 </svg>
}

/** Rows of 23 balls used by the count clue, value clue and the Swap. */
function Balls({colors,labels,lit,flip}:{colors:(string|null)[];labels?:(string|null)[];lit?:number;flip?:number}){
 return <g>{colors.map((c,i)=>{const row=i<12?0:1,col=row?i-12:i,x=40+col*44+(row?22:0),y=row?150:96,on=lit===undefined||i<lit
  return <g key={i} transform={`translate(${x},${y})`} className={flip===i?'pb-flip':undefined} opacity={on?1:.25}><circle r="18" fill={c??'#c7cfd8'} stroke="#fff" strokeWidth="3"/><path d="M -18 0 H 18 M 0 -18 V 18" stroke="#0003" strokeWidth="1.5"/>{labels?.[i]&&<text y="-24" textAnchor="middle" className="pb-svg-small" fill={NAVY}>{labels[i]}</text>}</g>})}</g>
}
const split=(twos:number)=>Array.from({length:N},(_,i)=>i<twos?ORANGE:BLUE)

export function CountScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,2300),lit=active===0?Math.round(p*N):undefined,grouped=seen.includes(1)
 return <svg className="pb-svg" viewBox="0 0 600 340" role="img" aria-label={`${show('COUNT clue')}: x + y = 23`}>
  <rect width="600" height="340" rx="14" fill="#fff"/>
  <text x="20" y="40" className="pb-svg-title">{show('made baskets')}: <tspan className="pb-svg-led-ink">{active===0?lit:23}</tspan></text>
  <Balls colors={grouped?split(TWOS):Array(N).fill(null)} labels={active===0?Array.from({length:N},(_,i)=>i<(lit??0)?'1':null):undefined} lit={lit}/>
  {grouped&&<g className="pb-tag"><circle cx="40" cy="206" r="9" fill={ORANGE}/><text x="56" y="212" className="pb-svg-label" fill={ORANGE}>x = {show('2-pointers')}</text><circle cx="330" cy="206" r="9" fill={BLUE}/><text x="346" y="212" className="pb-svg-label" fill={BLUE}>y = {show('3-pointers')}</text></g>}
  {seen.includes(2)&&<g className="pb-tag"><text x="300" y="250" textAnchor="middle" className="pb-svg-small" fill={NAVY}>{show('COUNT clue')} · {show('each basket counts 1')}</text><rect x="120" y="258" width="360" height="66" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="300" y="304" textAnchor="middle" className="pb-svg-eq"><tspan fill={ORANGE}>x</tspan> + <tspan fill={BLUE}>y</tspan> = 23</text></g>}
 </svg>
}

export function ValueScene({active,seen,show}:SceneProps){
 const two=seen.includes(0),three=seen.includes(1),labels=Array.from({length:N},(_,i)=>i<TWOS?(two?'2':null):(three?'3':null))
 return <svg className="pb-svg" viewBox="0 0 600 330" role="img" aria-label={`${show('VALUE clue')}: 2x + 3y = 52`}>
  <rect width="600" height="330" rx="14" fill="#fff"/>
  <text x="20" y="40" className="pb-svg-title">{show('Points')}: <tspan className="pb-svg-led-ink">52</tspan></text>
  <Balls colors={split(TWOS)} labels={labels}/>
  {two&&<text x="150" y="218" className="pb-svg-label pb-tag" fill={ORANGE}>2x · {show('worth 2 each')}</text>}
  {three&&<text x="560" y="218" textAnchor="end" className="pb-svg-label pb-tag" fill={BLUE}>3y · {show('worth 3 each')}</text>}
  {seen.includes(2)&&<g className="pb-tag"><rect x="100" y="240" width="400" height="66" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth={active===2?5:3}/><text x="300" y="285" textAnchor="middle" className="pb-svg-eq"><tspan fill={ORANGE}>2x</tspan> + <tspan fill={BLUE}>3y</tspan> = 52</text><text x="300" y="234" textAnchor="middle" className="pb-svg-small" fill={NAVY}>{show('VALUE clue')}</text></g>}
 </svg>
}

/** The Swap: start with all 23 as 2-pointers (46), every swap to a 3 adds 1 point. */
export function SwapScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,active===2?3000:600)
 const swaps=!seen.includes(0)?-1:active===2?Math.max(1,Math.round(1+p*5)):seen.includes(2)?6:active===1||seen.includes(1)?1:0
 const colors=swaps<0?Array(N).fill(null):Array.from({length:N},(_,i)=>i>=N-swaps?BLUE:ORANGE),pts=swaps<0?0:46+swaps
 return <svg className="pb-svg" viewBox="0 0 600 360" role="img" aria-label={`${show('swaps')}: ${Math.max(0,swaps)}, ${show('Points')}: ${pts}`}>
  <rect width="600" height="360" rx="14" fill="#fff"/>
  <text x="20" y="40" className="pb-svg-title">{show('Points')}: <tspan className="pb-svg-led-ink">{swaps<0?'—':pts}</tspan> <tspan className="pb-svg-small" fill="#4b5b6e">/ {show('Need')} 52</tspan></text>
  <Balls colors={colors} flip={swaps>0?N-swaps:undefined}/>
  {swaps>=0&&<g className="pb-tag"><text x="20" y="214" className="pb-svg-label" fill={NAVY}>{show('Every swap: +1 point')}</text>
   <g transform="translate(20,232)">{Array.from({length:7},(_,k)=><g key={k} transform={`translate(${k*80},0)`} opacity={k<=swaps?1:.25}><rect width="74" height="56" rx="8" fill={k===swaps?'#fff6d8':'#f3f7fb'} stroke={k===swaps?GOLD:'#c7cfd8'} strokeWidth="2"/><text x="37" y="22" textAnchor="middle" className="pb-svg-small" fill={BLUE}>{show('threes')}: {k}</text><text x="37" y="46" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{46+k}</text></g>)}</g></g>}
  {swaps===6&&<g className="pb-tag"><rect x="90" y="300" width="420" height="44" rx="10" fill="#1f9d55"/><text x="300" y="329" textAnchor="middle" className="pb-svg-note">{show('Got it: 17 twos and 6 threes.')}</text></g>}
 </svg>
}

/** Every clue is a line of possible answers; the solution is where they cross. */
export function CrossScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1400),x0=70,x1=570,y0=330,y1=30,X=(v:number)=>x0+(x1-x0)*v/26,Y=(v:number)=>y0-(y0-y1)*v/18
 const c1=Array.from({length:24},(_,x)=>[x,23-x]).filter(([,y])=>y<=18),c2=Array.from({length:27},(_,x)=>[x,(52-2*x)/3]).filter(([,y])=>Number.isInteger(y)&&y>=0&&y<=18)
 const part=(list:number[][],k:number)=>active===k?list.slice(0,Math.max(1,Math.ceil(p*list.length))):list
 return <svg className="pb-svg" viewBox="0 0 600 380" role="img" aria-label={show('Only (17, 6) fits BOTH clues.')}>
  <rect width="600" height="380" rx="14" fill="#fff"/>
  {Array.from({length:14},(_,i)=><line key={'v'+i} x1={X(i*2)} x2={X(i*2)} y1={y0} y2={y1} stroke="#e3e9f0"/>)}{Array.from({length:10},(_,i)=><line key={'h'+i} y1={Y(i*2)} y2={Y(i*2)} x1={x0} x2={x1} stroke="#e3e9f0"/>)}
  <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={NAVY} strokeWidth="2.5"/><line x1={x0} x2={x0} y1={y0} y2={y1} stroke={NAVY} strokeWidth="2.5"/>
  {[0,5,10,15,20,25].map(v=><text key={v} x={X(v)} y={y0+20} textAnchor="middle" className="pb-svg-small">{v}</text>)}{[0,5,10,15].map(v=><text key={v} x={x0-10} y={Y(v)+5} textAnchor="end" className="pb-svg-small">{v}</text>)}
  <text x={(x0+x1)/2} y={y0+42} textAnchor="middle" className="pb-svg-axis" fill={ORANGE}>{show('number of 2-pointers (x)')}</text>
  <text transform={`translate(18,${(y0+y1)/2}) rotate(-90)`} textAnchor="middle" className="pb-svg-axis" fill={BLUE}>{show('number of 3-pointers (y)')}</text>
  {seen.includes(0)&&<g><line x1={X(5)} y1={Y(18)} x2={X(23)} y2={Y(0)} stroke={ORANGE} strokeWidth="3" strokeDasharray="6 6" opacity=".6"/>{part(c1,0).map(([x,y])=><circle key={'a'+x} cx={X(x)} cy={Y(y)} r="5.5" fill={ORANGE}/>)}<text x={X(12.5)} y={Y(17.2)} className="pb-svg-small" fill={ORANGE}>● x + y = 23 · {show('every (x, y) with 23 baskets')}</text></g>}
  {seen.includes(1)&&<g><line x1={X(0)} y1={Y(52/3)} x2={X(26)} y2={Y(0)} stroke={BLUE} strokeWidth="3" strokeDasharray="6 6" opacity=".6"/>{part(c2,1).map(([x,y])=><rect key={'b'+x} x={X(x)-6} y={Y(y)-6} width="12" height="12" fill={BLUE}/>)}<text x={X(12.5)} y={Y(15.6)} className="pb-svg-small" fill={BLUE}>■ 2x + 3y = 52 · {show('every (x, y) worth 52 points')}</text></g>}
  {seen.includes(2)&&<g className="pb-tag"><circle cx={X(17)} cy={Y(6)} r="16" className="acttank-ring"/><path d={`M ${X(17)+12} ${Y(6)-12} L ${X(17)+34} ${Y(6)-40}`} stroke={NAVY} strokeWidth="3"/><rect x={X(17)+30} y={Y(6)-72} width="100" height="36" rx="10" fill={NAVY}/><text x={X(17)+80} y={Y(6)-47} textAnchor="middle" className="pb-svg-note">(17, 6)</text><text x={x1} y={Y(12.6)} textAnchor="end" className="pb-svg-label" fill="#1f9d55">{show('Only (17, 6) fits BOTH clues.')}</text></g>}
 </svg>
}

/** Stack and Subtract (elimination), ticket example: 150 tickets, $5 student, $8 adult, $990. */
export function StackScene({seen,show}:SceneProps){
 const s=seen.includes(0),mult=seen.includes(1),sub=seen.includes(2)
 return <div className="pb-stack" role="img" aria-label="s + a = 150, 5s + 8a = 990, 3a = 240, a = 80, s = 70">
  <p className="pb-stack-story">{show('150 tickets')} · {show('student $5')} · {show('adult $8')} · {show('$990 in all')}</p>
  {!s&&<p className="pb-stack-hint">{show('Stack the clues')}</p>}
  {s&&<div className="pb-stack-rows">
   <div className="pb-row"><span/><span>5s</span><span>+</span><span>8a</span><span>=</span><span>990</span></div>
   <div className={`pb-row ${mult?'pb-row-mult':''}`}><span className="pb-badge" hidden={!mult}>{sub?'−':'×5'}</span><span>{mult?'5s':'s'}</span><span>+</span><span>{mult?'5a':'a'}</span><span>=</span><span>{mult?'750':'150'}</span></div>
   {sub&&<><div className="pb-rule"/><div className="pb-row pb-row-out"><span/><span className="pb-gone">0s</span><span/><span>3a</span><span>=</span><span>240</span></div><div className="pb-row pb-row-out pb-row-win"><span/><span/><span/><span>a</span><span>=</span><span>80</span></div><p className="pb-stack-end">s = 150 − 80 = 70</p></>}
  </div>}
 </div>
}
