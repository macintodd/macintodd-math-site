'use client'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 5 scenes: a dunk highlight clip that doubles every day races a clip that gains 500 a day; percent change as
 *  a multiplier; the shot arc and its differences (quadratic); reading V = 50(2)ᵈ. Pure drawings driven by the buttons. */
const NAVY='#13294b',ORANGE='#e06a26',BLUE='#1f5fc4',GREEN='#1f9d55',RED='#c0392b',GOLD='#f2b632'
const fmt=(v:number)=>Math.round(v).toLocaleString('en-US')

/** Jumbotron graphic: a phone with the clip, its view counter and the doubling. */
export function ScoutClip({show}:{show:(s:string)=>string}){
 return <svg className="pb-svg" viewBox="0 0 330 300" role="img" aria-label={`50 ${show('views')}, ×2 ${show('every day')}, ${show('DAY')} 6 ?`}>
  <rect x="85" y="10" width="160" height="280" rx="26" fill="#0b1a33" stroke="#fff" strokeWidth="3"/><rect x="97" y="34" width="136" height="110" rx="10" fill={BLUE}/>
  <circle cx="165" cy="70" r="16" fill={ORANGE}/><path d="M152 70 h26 M165 54 v32" stroke={NAVY} strokeWidth="2"/><path d="M120 128 q 30 -60 60 -50" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="5 5"/>
  <path d="M158 100 l 18 10 l -18 10 z" fill="#fff" opacity=".9"/>
  <text x="165" y="178" textAnchor="middle" className="pb-svg-led-mid">50</text><text x="165" y="200" textAnchor="middle" className="pb-svg-led-small">{show('views')}</text>
  <text x="165" y="232" textAnchor="middle" className="pb-svg-led-mid" style={{fill:'#7ee2a8',fontSize:24}}>×2</text><text x="165" y="252" textAnchor="middle" className="pb-svg-led-small">{show('every day')}</text>
  <text x="165" y="280" textAnchor="middle" className="pb-svg-led-small pb-blink" style={{fill:'#ffcf4d'}}>{show('DAY')} 6: ?</text>
 </svg>
}

/** Step 1: the views race. A adds 500 a day, B doubles; B passes A on day 7. */
export function RaceScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1800),days=[0,1,2,3,4,5,6,7,8],A=(d:number)=>1000+500*d,B=(d:number)=>50*2**d,max=12800,H=250,base=320,x0=70,gap=62
 const showA=seen.includes(0),showB=seen.includes(1),race=seen.includes(2)
 const grow=(i:number)=>active===null?1:Math.min(1,Math.max(0,p*9-i))
 const fa=active===0?grow:()=>1,fb=active===1||active===2?grow:()=>1
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('Video A')} +500, ${show('Video B')} ×2; ${show('passes A on day 7')}`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <g className="pb-svg-small"><rect x="20" y="16" width="16" height="16" fill={BLUE}/><text x="42" y="30">{show('Video A')}: {show('+500 a day')}</text><rect x="300" y="16" width="16" height="16" fill={ORANGE}/><text x="322" y="30">{show('Video B')}: {show('×2 a day')}</text></g>
  <line x1={x0-14} x2="600" y1={base} y2={base} stroke="#33506b" strokeWidth="2"/>
  {days.map((d,i)=>{const x=x0+i*gap,ha=H*A(d)/max*fa(i),hb=H*B(d)/max*fb(i),win=race&&d>=7
   return <g key={d}>
    {showA&&<rect x={x-2} y={base-ha} width="24" height={ha} fill={BLUE} opacity={race&&d>=7?.45:1}/>}
    {showB&&<rect x={x+24} y={base-hb} width="24" height={Math.max(1,hb)} fill={ORANGE}/>}
    {showA&&active===0&&fa(i)>=1&&<text x={x+10} y={base-ha-6} textAnchor="middle" className="pb-svg-tiny" fill={BLUE}>{fmt(A(d))}</text>}
    {showB&&active!==0&&fb(i)>=1&&(d>=4||active===1)&&<text x={x+36} y={base-hb-6} textAnchor="middle" className="pb-svg-tiny" fill={win?GREEN:ORANGE}>{fmt(B(d))}</text>}
    <text x={x+23} y={base+22} textAnchor="middle" className="pb-svg-small">{d}</text>
   </g>})}
  <text x="330" y={base+44} textAnchor="middle" className="pb-svg-small">{show('day')}</text>
  {race&&p>=1&&<g className="pb-tag"><rect x="70" y="60" width="330" height="58" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="235" y="84" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('day')} 7: 4,500 vs 6,400</text><text x="235" y="108" textAnchor="middle" className="pb-svg-label" fill={GREEN}>{show('Video B')} {show('passes')} {show('Video A')}</text></g>}
 </svg>
}

/** Step 2: percent change is a multiplier. */
export function PercentScene({seen,show}:SceneProps){
 const rows=[{label:'savings',start:1000,f:1.1,tag:'grow 10%',color:GREEN,max:1500},{label:'car value',start:20000,f:0.8,tag:'lose 20%',color:RED,max:20000}]
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('grow 10%')} ×1.10, ${show('lose 20%')} ×0.80`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  {rows.map((r,i)=>{const on=seen.includes(i),y=24+i*170
   return <g key={i} opacity={on?1:.25}>
    <text x="20" y={y+18} className="pb-svg-label" fill={r.color}>{show(r.label)} · {show(r.tag)} → × {r.f.toFixed(2)}</text>
    {[0,1,2,3,4].map(t=>{const v=r.start*r.f**t,h=85*v/r.max,x=40+t*112
     return <g key={t} className={on?'pb-tag':undefined}><rect x={x} y={y+136-h} width="60" height={h} rx="5" fill={r.color} opacity={.35+t*.15}/><text x={x+30} y={y+130-h} textAnchor="middle" className="pb-svg-tiny" fill={NAVY}>${fmt(v)}</text><text x={x+30} y={y+154} textAnchor="middle" className="pb-svg-tiny" fill="#4b5b6e">{show('year')} {t}</text>
      {t>0&&on&&<text x={x-26} y={y+80} textAnchor="middle" className="pb-svg-tiny" fill={r.color}>×{r.f.toFixed(2)}</text>}</g>})}
   </g>})}
  {seen.includes(2)&&<g className="pb-tag"><rect x="330" y="6" width="280" height="30" rx="8" fill="#fff6d8" stroke={GOLD} strokeWidth="2"/><text x="470" y="27" textAnchor="middle" className="pb-svg-small" fill={NAVY}>+r%: ×(1 + r)  ·  −r%: ×(1 − r)</text></g>}
 </svg>
}

/** Step 3: the shot arc. Heights 6, 13, 18, 21, 22, 21, 18, 13, 6: differences 7, 5, 3, 1, … change by −2 every step. */
export function ArcScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1600),hs=[6,13,18,21,22,21,18,13,6],X=(i:number)=>70+i*62,Y=(h:number)=>325-h*8.5
 const shot=seen.includes(0),d1=seen.includes(1),d2=seen.includes(2),k=active===0?p*8:8,bi=Math.min(8,Math.floor(k)),fr=k-bi
 const bx=X(bi)+(bi<8?(X(bi+1)-X(bi))*fr:0),hb=bi<8?hs[bi]+(hs[bi+1]-hs[bi])*fr:hs[8]
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('height (ft)')}: ${hs.join(', ')}; ${show('differences')} 7, 5, 3, 1, −1, −3, −5, −7; ${show('second differences')} −2`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><line x1="50" x2="600" y1="330" y2="330" stroke="#33506b" strokeWidth="2"/>
  <text x="20" y="30" className="pb-svg-small">{show('height (ft)')}</text>
  <path d={hs.map((h,i)=>`${i?'L':'M'}${X(i)} ${Y(h)}`).join(' ')} fill="none" stroke="#c7cfd8" strokeWidth="2" strokeDasharray="4 6"/>
  {hs.map((h,i)=><g key={i} opacity={shot&&(active!==0||i<=k)?1:.25}><circle cx={X(i)} cy={Y(h)} r="6" fill={NAVY}/><text x={X(i)} y={Y(h)-12} textAnchor="middle" className="pb-svg-tiny" fill={NAVY}>{h}</text><text x={X(i)} y="352" textAnchor="middle" className="pb-svg-tiny" fill="#4b5b6e">{i}</text></g>)}
  {shot&&<circle cx={bx} cy={Y(hb)} r="13" fill={ORANGE} stroke={NAVY} strokeWidth="2"/>}
  {d1&&hs.slice(1).map((h,i)=><text key={i} x={(X(i)+X(i+1))/2} y="376" textAnchor="middle" className="pb-svg-label pb-tag" fill={h>hs[i]?BLUE:RED}>{h-hs[i]>0?'+':'−'}{Math.abs(h-hs[i])}</text>)}
  {d2&&<g className="pb-tag"><rect x="360" y="40" width="240" height="64" rx="10" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="480" y="66" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('second differences')}: −2</text><text x="480" y="92" textAnchor="middle" className="pb-svg-small" fill={GREEN}>{show('same change every step: quadratic')}</text>
   <text x={X(4)} y={Y(22)-30} textAnchor="middle" className="pb-svg-label" fill={GREEN}>{show('peak')}</text></g>}
 </svg>
}

/** Step 4: read V = 50(2)ᵈ, then walk to day 6. */
export function ModelScene({seen,show}:SceneProps){
 const chain=[50,100,200,400,800,1600,3200]
 return <div className="pb-chain">
  <p className="pb-model">V = <span className={seen.includes(0)?'pb-mark-start':''}>50</span>(<span className={seen.includes(1)?'pb-mark-rate':''}>2</span>)<sup>d</sup></p>
  {seen.includes(0)&&<p className="pb-tag">50 = {show('start')}: {show('views')} {show('day')} 0</p>}
  {seen.includes(1)&&<p className="pb-tag">2 = {show('factor')}: ×2 {show('every day')}</p>}
  {seen.includes(2)&&<div className="pb-chain-row pb-tag" style={{flexWrap:'wrap',fontSize:20}}>{chain.map((v,i)=><span key={i} style={{display:'inline-flex',alignItems:'center',gap:8}}>{i>0&&<b style={{color:GREEN}}>×2</b>}<span className="pb-chain-chip" style={i===6?{background:GREEN}:undefined}>{fmt(v)}</span></span>)}</div>}
  {seen.includes(2)&&<p className="pb-prop-win pb-tag">50(2)⁶ = 3,200 {show('views on day 6')}</p>}
 </div>
}

/** The three tells: table, story, equation. */
export function TellsScene({seen,show}:SceneProps){
 return <div className="pb-cards">
  <div className={`pb-card ${seen.includes(0)?'pb-card-on':''}`}><h4>{show('From a table')}</h4><table className="pb-table"><tbody><tr><th>x</th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th>y</th><td>3</td><td>6</td><td>12</td><td>24</td></tr></tbody></table>
   {seen.includes(0)&&<p className="pb-tag">×2, ×2, ×2 → <b className="pb-big">{show('multiply by 2: exponential')}</b></p>}</div>
  <div className={`pb-card ${seen.includes(1)?'pb-card-on':''}`}><h4>{show('From a story')}</h4><p className="pb-pts">“{show('loses 15% per year')}”</p>
   {seen.includes(1)&&<p className="pb-tag">100% − 15% = 85% → <b className="pb-big">{show('multiply by 0.85: exponential')}</b></p>}</div>
  <div className={`pb-card ${seen.includes(2)?'pb-card-on':''}`}><h4>{show('From an equation')}</h4><p className="pb-pts">y = 4x² − 3</p>
   {seen.includes(2)&&<p className="pb-tag"><b className="pb-big">{show('x is squared: quadratic')}</b></p>}</div>
 </div>
}
