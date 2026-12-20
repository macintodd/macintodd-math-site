'use client'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 8 scenes: the court as a coordinate grid with the basket at (0, 0). A player at (9, 12) runs across 9
 *  and up 12, so the straight cut is 15. The pass target midpoint, parallel and perpendicular passing lanes, the circle
 *  equation decoded, and area on the grid. Pure drawings driven by the buttons. */
const NAVY='#13294b',ORANGE='#e06a26',BLUE='#1f5fc4',GREEN='#1f9d55',RED='#c0392b',GOLD='#f2b632'

type G={ox:number;oy:number;u:number;x0:number;x1:number;y0:number;y1:number}
const gx=(g:G,x:number)=>g.ox+x*g.u,gy=(g:G,y:number)=>g.oy-y*g.u
function Grid({g,labels=true}:{g:G;labels?:boolean}){
 const xs=Array.from({length:g.x1-g.x0+1},(_,i)=>g.x0+i),ys=Array.from({length:g.y1-g.y0+1},(_,i)=>g.y0+i)
 return <g>{xs.map(x=><line key={'x'+x} x1={gx(g,x)} x2={gx(g,x)} y1={gy(g,g.y0)} y2={gy(g,g.y1)} stroke={x===0?'#33506b':'#e3e9f0'} strokeWidth={x===0?2:1}/>)}
  {ys.map(y=><line key={'y'+y} y1={gy(g,y)} y2={gy(g,y)} x1={gx(g,g.x0)} x2={gx(g,g.x1)} stroke={y===0?'#33506b':'#e3e9f0'} strokeWidth={y===0?2:1}/>)}
  {labels&&xs.filter(x=>x!==0&&x%2===0).map(x=><text key={'lx'+x} x={gx(g,x)} y={gy(g,0)+16} textAnchor="middle" className="pb-svg-tiny" fill="#6b7a8c">{x<0?'−'+(-x):x}</text>)}
  {labels&&ys.filter(y=>y!==0&&y%2===0).map(y=><text key={'ly'+y} x={gx(g,0)-6} y={gy(g,y)+4} textAnchor="end" className="pb-svg-tiny" fill="#6b7a8c">{y<0?'−'+(-y):y}</text>)}</g>
}
function Hoop({x,y}:{x:number;y:number}){return <g><circle cx={x} cy={y} r="10" fill="none" stroke={ORANGE} strokeWidth="4"/><circle cx={x} cy={y} r="3" fill={ORANGE}/></g>}

/** Jumbotron graphic: the court map with the basket at (0, 0) and the player at (9, 12). */
export function ScoutGrid({show}:{show:(s:string)=>string}){
 const g:G={ox:40,oy:262,u:17,x0:0,x1:15,y0:0,y1:14}
 return <svg className="pb-svg" viewBox="0 0 330 300" role="img" aria-label={`${show('COURT MAP')}: ${show('basket')} (0, 0), ${show('player')} (9, 12), ?`}>
  <rect x="8" y="8" width="314" height="284" rx="14" fill="#fff"/><Grid g={g} labels={false}/>
  <line x1={gx(g,0)} y1={gy(g,0)} x2={gx(g,9)} y2={gy(g,12)} stroke={ORANGE} strokeWidth="4" strokeDasharray="10 7"/>
  <Hoop x={gx(g,0)} y={gy(g,0)}/><circle cx={gx(g,9)} cy={gy(g,12)} r="10" fill={NAVY}/>
  <text x={gx(g,9)+14} y={gy(g,12)+5} className="pb-svg-label" fill={NAVY}>(9, 12)</text><text x={gx(g,0)+14} y={gy(g,0)+22} className="pb-svg-label" fill={ORANGE}>(0, 0)</text>
  <text x={gx(g,4)} y={gy(g,7)} textAnchor="middle" className="pb-svg-led-big pb-blink" style={{fontSize:40,fill:ORANGE}}>?</text>
 </svg>
}

/** Step 2: across 9, up 12, cut straight 15. */
export function DistanceScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,900),g:G={ox:50,oy:360,u:24,x0:0,x1:12,y0:0,y1:13},f=(i:number)=>active===i?p:1
 const ac=seen.includes(0),up=seen.includes(1),cut=seen.includes(2)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('across')} 9, ${show('up')} 12, √(81 + 144) = 15`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><Grid g={g}/>
  {ac&&<g><line x1={gx(g,0)} y1={gy(g,0)} x2={gx(g,9*f(0))} y2={gy(g,0)} stroke={BLUE} strokeWidth="7"/><text x={gx(g,4.5)} y={gy(g,0)-10} textAnchor="middle" className="pb-svg-label" fill={BLUE}>9</text></g>}
  {up&&<g><line x1={gx(g,9)} y1={gy(g,0)} x2={gx(g,9)} y2={gy(g,12*f(1))} stroke={ORANGE} strokeWidth="7"/><text x={gx(g,9)+12} y={gy(g,6)} className="pb-svg-label" fill={ORANGE}>12</text><rect x={gx(g,9)-14} y={gy(g,0)-14} width="14" height="14" fill="none" stroke={NAVY} strokeWidth="2"/></g>}
  {cut&&<g><line x1={gx(g,0)} y1={gy(g,0)} x2={gx(g,9*f(2))} y2={gy(g,12*f(2))} stroke={GREEN} strokeWidth="7"/><text x={gx(g,3.6)} y={gy(g,6.6)} className="pb-svg-title" fill={GREEN}>15</text></g>}
  <Hoop x={gx(g,0)} y={gy(g,0)}/><circle cx={gx(g,9)} cy={gy(g,12)} r="9" fill={NAVY}/><text x={gx(g,9)+14} y={gy(g,12)+5} className="pb-svg-small" fill={NAVY}>(9, 12)</text>
  <g transform="translate(390,110)">
   {ac&&<text className="pb-svg-label pb-tag" fill={BLUE}>Δx = 9 − 0 = 9</text>}
   {up&&<text y="40" className="pb-svg-label pb-tag" fill={ORANGE}>Δy = 12 − 0 = 12</text>}
   {cut&&<text y="80" className="pb-svg-label pb-tag" fill={GREEN}>√(81 + 144) = √225</text>}
   {cut&&<text y="122" className="pb-svg-title pb-tag" fill={GREEN}>= 15 ft</text>}
  </g>
 </svg>
}

/** Step 2: the pass target is the midpoint. */
export function MidpointScene({seen,show}:SceneProps){
 const g:G={ox:230,oy:300,u:30,x0:-6,x1:10,y0:-1,y1:8},ax=seen.includes(0),ay=seen.includes(1),tgt=seen.includes(2)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`(−4, 6), (8, 2), ${show('midpoint')} (2, 4)`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><Grid g={g}/>
  <line x1={gx(g,-4)} y1={gy(g,6)} x2={gx(g,8)} y2={gy(g,2)} stroke="#9fb4cc" strokeWidth="3" strokeDasharray="6 6"/>
  <circle cx={gx(g,-4)} cy={gy(g,6)} r="10" fill={BLUE}/><text x={gx(g,-4)} y={gy(g,6)-16} textAnchor="middle" className="pb-svg-label" fill={BLUE}>(−4, 6)</text>
  <circle cx={gx(g,8)} cy={gy(g,2)} r="10" fill={BLUE}/><text x={gx(g,8)} y={gy(g,2)-16} textAnchor="middle" className="pb-svg-label" fill={BLUE}>(8, 2)</text>
  {ax&&<g className="pb-tag"><line x1={gx(g,2)} x2={gx(g,2)} y1={gy(g,-1)} y2={gy(g,8)} stroke={ORANGE} strokeWidth="2" strokeDasharray="5 5"/><text x="20" y="30" className="pb-svg-label" fill={ORANGE}>x: (−4 + 8) ÷ 2 = 2</text></g>}
  {ay&&<g className="pb-tag"><line y1={gy(g,4)} y2={gy(g,4)} x1={gx(g,-6)} x2={gx(g,10)} stroke={GREEN} strokeWidth="2" strokeDasharray="5 5"/><text x="20" y="58" className="pb-svg-label" fill={GREEN}>y: (6 + 2) ÷ 2 = 4</text></g>}
  {tgt&&<g className="pb-tag"><circle cx={gx(g,2)} cy={gy(g,4)} r="13" fill={ORANGE} stroke={NAVY} strokeWidth="2"/><rect x={gx(g,2)-178} y={gy(g,4)+16} width="160" height="32" rx="8" fill="#fff6d8" stroke={GOLD} strokeWidth="2"/><text x={gx(g,2)-98} y={gy(g,4)+38} textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('pass target')} (2, 4)</text></g>}
 </svg>
}

/** Step 3: parallel and perpendicular passing lanes. */
export function LanesScene({seen,show}:SceneProps){
 const g:G={ox:230,oy:196,u:22,x0:-9,x1:9,y0:-6,y1:6},L=(m:number,b:number,c:string,w=4)=><line x1={gx(g,-9)} y1={gy(g,m*-9+b)} x2={gx(g,9)} y2={gy(g,m*9+b)} stroke={c} strokeWidth={w}/>
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('slope')} 2/3; ${show('parallel')} 2/3; ${show('perpendicular')} −3/2`}>
  <defs><clipPath id="lanes-clip"><rect x={gx(g,-9)} y={gy(g,6)} width={18*g.u} height={12*g.u}/></clipPath></defs>
  <rect width="620" height="400" rx="14" fill="#fff"/><Grid g={g}/>
  <g clipPath="url(#lanes-clip)">{L(2/3,0,NAVY)}{seen.includes(0)&&<g className="pb-tag">{L(2/3,-4,BLUE)}</g>}{seen.includes(1)&&<g className="pb-tag">{L(-3/2,0,ORANGE)}</g>}</g>
  <g transform="translate(448,100)">
   <text className="pb-svg-label" fill={NAVY}>{show('slope')}</text><text y="26" className="pb-svg-label" fill={NAVY}>m = 2/3</text>
   {seen.includes(0)&&<g className="pb-tag"><text y="80" className="pb-svg-label" fill={BLUE}>{show('parallel')}</text><text y="106" className="pb-svg-label" fill={BLUE}>m = 2/3</text></g>}
   {seen.includes(1)&&<g className="pb-tag"><text y="160" className="pb-svg-label" fill={ORANGE}>{show('perpendicular')}</text><text y="186" className="pb-svg-label" fill={ORANGE}>m = −3/2</text></g>}
  </g>
  {seen.includes(2)&&<g className="pb-tag"><rect x="115" y="346" width="230" height="44" rx="10" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="230" y="375" textAnchor="middle" className="pb-svg-label" fill={GREEN}>2/3 × (−3/2) = −1</text>
   <path d={`M ${gx(g,0)} ${gy(g,0)} m 12 -8 l 8 12 l -12 8`} fill="none" stroke={GREEN} strokeWidth="3"/></g>}
 </svg>
}

/** Step 4: decode (x − 2)² + (y + 1)² = 9. */
export function CircleEqScene({seen,show}:SceneProps){
 const g:G={ox:250,oy:230,u:30,x0:-3,x1:8,y0:-5,y1:3},cen=seen.includes(0),rad=seen.includes(1),on=seen.includes(2)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`(x − 2)² + (y + 1)² = 9: ${show('center')} (2, −1), ${show('radius')} 3`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <text x="310" y="40" textAnchor="middle" className="pb-svg-title" fill={NAVY}>(x <tspan fill={cen?ORANGE:NAVY}>− 2</tspan>)² + (y <tspan fill={cen?ORANGE:NAVY}>+ 1</tspan>)² = <tspan fill={rad?GREEN:NAVY}>9</tspan></text>
  <g transform="translate(0,20)"><Grid g={g}/>
   {rad&&<circle cx={gx(g,2)} cy={gy(g,-1)} r={3*g.u} fill={GREEN} fillOpacity=".12" stroke={GREEN} strokeWidth="4" className="pb-tag"/>}
   {cen&&<g className="pb-tag"><circle cx={gx(g,2)} cy={gy(g,-1)} r="8" fill={ORANGE}/><text x={gx(g,2)+12} y={gy(g,-1)+30} className="pb-svg-label" fill={ORANGE}>(2, −1)</text></g>}
   {rad&&<g className="pb-tag"><line x1={gx(g,2)} y1={gy(g,-1)} x2={gx(g,2)} y2={gy(g,2)} stroke={GREEN} strokeWidth="3"/><text x={gx(g,2)+8} y={gy(g,0.6)} className="pb-svg-label" fill={GREEN}>r = 3</text></g>}
   {on&&<g className="pb-tag"><circle cx={gx(g,5)} cy={gy(g,-1)} r="9" fill={BLUE}/><text x={gx(g,5)+12} y={gy(g,-1)+34} className="pb-svg-label" fill={BLUE}>(5, −1) ✓</text></g>}
  </g>
  <g transform="translate(470,120)">
   {cen&&<text className="pb-svg-small pb-tag" fill={ORANGE}>{show('flip the signs')}</text>}
   {rad&&<text y="34" className="pb-svg-small pb-tag" fill={GREEN}>r = √9 = 3 ({show('not 9')})</text>}
   {on&&<text y="68" className="pb-svg-small pb-tag" fill={BLUE}>3² + 0² = 9 ✓</text>}
  </g>
 </svg>
}

/** Area on the grid: flat base, straight-up height. */
export function AreaScene({seen,show}:SceneProps){
 const g:G={ox:90,oy:330,u:34,x0:-1,x1:10,y0:-1,y1:8},base=seen.includes(0),ht=seen.includes(1),area=seen.includes(2)
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`(0, 0), (8, 0), (2, 6): ${show('base')} 8, ${show('height')} 6, ${show('area')} 24`}>
  <rect width="620" height="400" rx="14" fill="#fff"/><Grid g={g}/>
  <polygon points={`${gx(g,0)},${gy(g,0)} ${gx(g,8)},${gy(g,0)} ${gx(g,2)},${gy(g,6)}`} fill={area?GREEN:BLUE} fillOpacity=".2" stroke={NAVY} strokeWidth="3"/>
  {[[0,0],[8,0],[2,6]].map(([x,y])=><g key={x}><circle cx={gx(g,x)} cy={gy(g,y)} r="7" fill={NAVY}/><text x={gx(g,x)+(x===8?10:-10)} y={gy(g,y)-12} textAnchor={x===8?'start':'end'} className="pb-svg-small" fill={NAVY}>({x}, {y})</text></g>)}
  {base&&<g className="pb-tag"><line x1={gx(g,0)} x2={gx(g,8)} y1={gy(g,0)+3} y2={gy(g,0)+3} stroke={ORANGE} strokeWidth="7"/><text x={gx(g,4)} y={gy(g,0)+48} textAnchor="middle" className="pb-svg-label" fill={ORANGE}>{show('base')} = 8</text></g>}
  {ht&&<g className="pb-tag"><line x1={gx(g,2)} x2={gx(g,2)} y1={gy(g,0)} y2={gy(g,6)} stroke={RED} strokeWidth="4" strokeDasharray="8 6"/><text x={gx(g,2)+10} y={gy(g,1.5)} className="pb-svg-label" fill={RED}>{show('height')} = 6</text></g>}
  {area&&<g className="pb-tag"><rect x="400" y="40" width="200" height="70" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="500" y="70" textAnchor="middle" className="pb-svg-label" fill={NAVY}>½ × 8 × 6</text><text x="500" y="98" textAnchor="middle" className="pb-svg-label" fill={GREEN}>{show('area')} = 24</text></g>}
 </svg>
}
