'use client'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 4 scenes: the team's sports-drink mix (2 scoops : 3 cups). The drink's color shows the ratio:
 *  same ratio = same color. Pure drawings driven by the three buttons of each slide. */
const NAVY='#13294b',ORANGE='#e06a26',BLUE='#1f5fc4',GREEN='#1f9d55',RED='#c0392b',GOLD='#f2b632'
/** Drink color from scoops per cup: pale at 0, deep at 1.4+. */
function drink(ratio:number){const t=Math.max(0,Math.min(1,ratio/1.4)),mix=(a:number,c:number)=>Math.round(a+(c-a)*t);return `rgb(${mix(214,40)},${mix(236,110)},${mix(255,215)})`}

function Pitcher({x,y,cups,scoops,max,label,verdict,good}:{x:number;y:number;cups:number;scoops:number;max:number;label:string;verdict?:string;good?:boolean}){
 const h=200,w=120,level=h*cups/max
 return <g transform={`translate(${x},${y})`}>
  {Array.from({length:scoops},(_,i)=><g key={i} transform={`translate(${12+(i%4)*26},${-34-Math.floor(i/4)*22})`}><path d="M0 8 Q 10 -6 20 8 Z" fill={BLUE}/><rect x="-2" y="8" width="24" height="5" rx="2" fill={NAVY}/></g>)}
  <path d={`M 0 0 L ${w} 0 L ${w-10} ${h} L 10 ${h} Z`} fill="#f3f7fb" stroke="#33506b" strokeWidth="4"/>
  <path d={`M ${w} 30 q 34 10 30 60 q -4 40 -34 50`} fill="none" stroke="#33506b" strokeWidth="6"/>
  <clipPath id={`pc-${x}`}><path d={`M 0 0 L ${w} 0 L ${w-10} ${h} L 10 ${h} Z`}/></clipPath>
  <rect x="0" y={h-level} width={w} height={level} fill={drink(scoops/Math.max(1,cups))} clipPath={`url(#pc-${x})`} className="pb-fade"/>
  {Array.from({length:max},(_,i)=><line key={i} x1="4" x2="18" y1={h-h*(i+1)/max} y2={h-h*(i+1)/max} stroke="#33506b" strokeWidth="2"/>)}
  <text x={w/2} y={h+30} textAnchor="middle" className="pb-svg-label" fill={NAVY}>{label}</text>
  {verdict&&<g className="pb-tag"><rect x={w/2-75} y={h+42} width="150" height="34" rx="9" fill={good?GREEN:RED}/><text x={w/2} y={h+65} textAnchor="middle" className="pb-svg-note">{verdict}</text></g>}
 </g>
}

/** Jumbotron graphic: a pitcher (2 : 3) next to the big cooler with 45 cups and a question mark for the scoops. */
export function ScoutCooler({show}:{show:(s:string)=>string}){
 return <svg className="pb-svg" viewBox="0 0 330 300" role="img" aria-label="2 scoops : 3 cups, 45 cups → ? scoops">
  <rect x="150" y="70" width="160" height="200" rx="18" fill="#e06a26" stroke="#fff" strokeWidth="3"/><rect x="150" y="70" width="160" height="40" rx="18" fill="#fff"/><text x="230" y="98" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('TEAM')}</text>
  <rect x="166" y="126" width="128" height="120" rx="10" fill={drink(2/3)}/><text x="230" y="182" textAnchor="middle" className="pb-svg-led-mid">45</text><text x="230" y="208" textAnchor="middle" className="pb-svg-small" style={{fill:NAVY}}>{show('cups of water')}</text>
  <text x="230" y="50" textAnchor="middle" className="pb-svg-led-big pb-blink" style={{fontSize:44}}>? </text>
  <text x="70" y="40" textAnchor="middle" className="pb-svg-led-mid" style={{fontSize:24}}>2 : 3</text>
  <path d="M 20 70 L 120 70 L 112 240 L 28 240 Z" fill={drink(2/3)} stroke="#fff" strokeWidth="3"/><text x="70" y="270" textAnchor="middle" className="pb-svg-led-small">{show('scoops')} : {show('cups')}</text>
 </svg>
}

/** Step 1: same ratio = same taste. */
export function PitcherScene({seen,show}:SceneProps){
 const sets=[{s:2,c:3,label:'2 : 3'},{s:4,c:6,label:'4 : 6'},{s:4,c:3,label:'4 : 3'}]
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('ratio')} 2 : 3, 4 : 6, 4 : 3`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><text x="20" y="34" className="pb-svg-small">{show('scoops')} : {show('cups of water')}</text>
  {sets.map((st,i)=>seen.includes(i)?<Pitcher key={i} x={40+i*195} y={110} cups={st.c} scoops={st.s} max={6} label={st.label} verdict={i===0?undefined:show(i===1?'same taste':'too strong')} good={i===1}/>:<g key={i} opacity=".25"><Pitcher x={40+i*195} y={110} cups={0} scoops={0} max={6} label="?"/></g>)}
 </svg>
}

/** Step 2: unit rate, the better buy. */
export function BuyScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1200),packs=[{name:'Pack A',n:12,cost:9,label:'12 bottles for $9',color:BLUE},{name:'Pack B',n:8,cost:7,label:'8 bottles for $7',color:ORANGE}]
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('Pack A')} $0.75 ${show('per bottle')}, ${show('Pack B')} $0.875 ${show('per bottle')}`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  {packs.map((pk,i)=>{const on=seen.includes(i),f=active===i?p:1,per=pk.cost/pk.n,y=40+i*150
   return <g key={i} opacity={on?1:.3}>
    <text x="20" y={y+20} className="pb-svg-label" fill={pk.color}>{show(pk.name)} · {show(pk.label)}</text>
    {Array.from({length:pk.n},(_,k)=><g key={k} transform={`translate(${24+k*34},${y+34})`}><rect width="22" height="46" rx="6" fill={pk.color} opacity={on&&k<Math.ceil(f*pk.n)?1:.35}/><rect x="6" y="-8" width="10" height="10" rx="2" fill={NAVY}/></g>)}
    {on&&<g className="pb-tag"><rect x="24" y={y+96} width={per*340*f} height="26" rx="6" fill={pk.color}/><text x={30+per*340*f} y={y+115} className="pb-svg-label" fill={NAVY}>${(pk.cost).toFixed(0)} ÷ {pk.n} = ${per.toFixed(3).replace(/0$/,'')} {show('per bottle')}</text></g>}
   </g>})}
  {seen.includes(2)&&<g className="pb-tag"><rect x="150" y="345" width="320" height="42" rx="10" fill={GREEN}/><text x="310" y="373" textAnchor="middle" className="pb-svg-note">{show('better buy')}: {show('Pack A')} ($0.75)</text></g>}
 </svg>
}

/** Step 3: scale both parts by the same number — the ratio table fills the team cooler. */
export function CoolerScene({seen,show}:SceneProps){
 const cols=[{k:1,on:true},{k:2,on:seen.includes(0)},{k:5,on:seen.includes(1)},{k:15,on:seen.includes(2)}],top=cols.filter(c=>c.on).pop()!.k
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('ratio table')}: 2 : 3, 4 : 6, 10 : 15, 30 : 45`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><text x="20" y="36" className="pb-svg-title">{show('ratio table')}</text>
  <g transform="translate(20,60)"><rect width="110" height="50" fill="#eef3f8" stroke="#c7cfd8" strokeWidth="2"/><text x="55" y="32" textAnchor="middle" className="pb-svg-small">{show('scoops')}</text><rect y="50" width="110" height="50" fill="#eef3f8" stroke="#c7cfd8" strokeWidth="2"/><text x="55" y="82" textAnchor="middle" className="pb-svg-small">{show('cups')}</text>
   {cols.map((c,i)=><g key={c.k} transform={`translate(${110+i*80},0)`} opacity={c.on?1:.2} className={c.on&&i>0?'pb-tag':undefined}><rect width="80" height="50" fill="#fff" stroke="#c7cfd8" strokeWidth="2"/><text x="40" y="34" textAnchor="middle" className="pb-svg-label" fill={BLUE}>{2*c.k}</text><rect y="50" width="80" height="50" fill="#fff" stroke="#c7cfd8" strokeWidth="2"/><text x="40" y="84" textAnchor="middle" className="pb-svg-label" fill={ORANGE}>{3*c.k}</text>{i>0&&c.on&&<text x="40" y="128" textAnchor="middle" className="pb-svg-label" fill={GREEN}>×{c.k}</text>}</g>)}</g>
  <g transform="translate(460,150)"><rect width="130" height="190" rx="16" fill={ORANGE}/><rect x="12" y={22+150*(1-top/15)} width="106" height={150*top/15} rx="8" fill={drink(2/3)} className="pb-fade"/><text x="65" y="-10" textAnchor="middle" className="pb-svg-small">{show('team cooler')}</text><text x="65" y="215" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{2*top} : {3*top}</text></g>
  {seen.includes(2)&&<g className="pb-tag"><rect x="20" y="230" width="400" height="80" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="220" y="262" textAnchor="middle" className="pb-svg-label" fill={NAVY}>45 ÷ 3 = 15</text><text x="220" y="294" textAnchor="middle" className="pb-svg-label" fill={GREEN}>2 × 15 = 30 {show('scoops')}</text></g>}
 </svg>
}

/** Proportion with labels lined up, then cross multiply. */
export function ProportionScene({seen,show}:SceneProps){
 const lab=seen.includes(0),cross=seen.includes(1),solve=seen.includes(2)
 return <div className="pb-prop">
  <div className="pb-prop-row">
   <div className="pb-prop-labels" style={{visibility:lab?'visible':'hidden'}}><span>{show('scoops on top')}</span><span>{show('cups on the bottom')}</span></div>
   <span className="pb-prop-eq"><div className="pb-frac"><span>2</span><span>3</span></div><b>=</b><div className="pb-frac"><span className="pb-x">x</span><span>45</span></div>
    {cross&&<svg className="pb-cross pb-tag" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 22 L 82 78 M 18 78 L 82 22" stroke={GOLD} strokeWidth="5"/></svg>}</span>
  </div>
  {cross&&<p className="pb-prop-line pb-tag">3 · x = 2 · 45 → 3x = 90</p>}
  {solve&&<p className="pb-prop-line pb-prop-win pb-tag">x = 90 ÷ 3 = 30 {show('scoops')}</p>}
  <p className="pb-prop-trap">✗ 2/3 = 45/x <span>({show('labels flipped')}: x = 67.5)</span></p>
 </div>
}

/** Unit conversion chain: 5 gallons → ounces → 12-ounce cups. */
export function ConvertScene({seen,show}:SceneProps){
 return <div className="pb-chain">
  <div className="pb-chain-row"><span className="pb-chain-chip">{show('5 gallons')}</span>
   {seen.includes(0)&&<><b>×</b><span className="pb-frac pb-tag"><span>128 <i>{show('ounces')}</i></span><span>1 <i className="pb-cancel">{show('gallon')}</i></span></span></>}
   {seen.includes(1)&&<><b>×</b><span className="pb-frac pb-tag"><span>1 <i>{show('drink cup')}</i></span><span>12 <i className="pb-cancel">{show('ounces')}</i></span></span></>}</div>
  {seen.includes(0)&&<p className="pb-tag">5 × 128 = 640 {show('ounces')} · {show('128 ounces per gallon')}</p>}
  {seen.includes(1)&&<p className="pb-tag">640 ÷ 12 = 53.3 · {show('12 ounces per cup')}</p>}
  {seen.includes(2)&&<p className="pb-prop-win pb-tag">{show('53 full cups (round down)')}</p>}
 </div>
}
