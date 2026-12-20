'use client'
import {useProgress,type SceneProps} from '../act-training/Playbook'

/** Training Day 7 scenes: a 12 ft × 16 ft drill box taped on the gym floor. Angles that make 180°, squares on the sides
 *  of a right triangle (144 + 256 = 400 → 20), the center circle (radius 6), shadows of similar triangles and the
 *  water cooler filled layer by layer. Pure drawings driven by the buttons. */
const NAVY='#13294b',ORANGE='#e06a26',BLUE='#1f5fc4',GREEN='#1f9d55',RED='#c0392b',GOLD='#f2b632',WOOD='#e9c48f'

/** Jumbotron graphic: the taped box with the diagonal cut. */
export function ScoutBox({show}:{show:(s:string)=>string}){
 return <svg className="pb-svg" viewBox="0 0 330 300" role="img" aria-label={`${show('DRILL BOX')} 12 × 16, ?`}>
  <rect x="10" y="20" width="310" height="260" rx="14" fill={WOOD}/>{[0,1,2,3,4,5,6].map(i=><line key={i} x1="10" x2="320" y1={40+i*36} y2={40+i*36} stroke="#d4a86b" strokeWidth="2"/>)}
  <rect x="50" y="70" width="230" height="172" fill="none" stroke="#fff" strokeWidth="7"/>
  <line x1="50" y1="242" x2="280" y2="70" stroke={ORANGE} strokeWidth="5" strokeDasharray="12 9"/>
  <circle cx="50" cy="242" r="11" fill={NAVY}/><circle cx="280" cy="70" r="11" fill={GREEN}/>
  <text x="165" y="60" textAnchor="middle" className="pb-svg-label" fill={NAVY}>16 ft</text><text x="36" y="160" textAnchor="middle" className="pb-svg-label" fill={NAVY} transform="rotate(-90 36 160)">12 ft</text>
  <text x="180" y="150" textAnchor="middle" className="pb-svg-led-big pb-blink" style={{fontSize:48,fill:ORANGE}}>?</text>
  <text x="165" y="272" textAnchor="middle" className="pb-svg-small" fill={NAVY}>{show('DRILL BOX')}</text>
 </svg>
}

/** Step 2: angles snap to 180°. Three mini panels: a straight line, a triangle, vertical angles. */
export function AngleScene({seen,show}:SceneProps){
 const P=(i:number)=>seen.includes(i)?1:.2
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('straight line')} 130° + 50° = 180°; ${show('triangle')} 50° + 70° + 60° = 180°; ${show('vertical angles')}`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  <g opacity={P(0)}><text x="105" y="40" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('straight line')}</text>
   <line x1="15" x2="195" y1="200" y2="200" stroke={NAVY} strokeWidth="4"/><line x1="105" y1="200" x2="170" y2="122" stroke={NAVY} strokeWidth="4"/>
   <path d="M 75 200 A 30 30 0 0 1 124 177" fill="none" stroke={BLUE} strokeWidth="3"/><path d="M 135 200 A 30 30 0 0 0 124 177" fill="none" stroke={ORANGE} strokeWidth="3"/>
   <text x="40" y="186" className="pb-svg-label" fill={BLUE}>130°</text><text x="148" y="192" className="pb-svg-label" fill={ORANGE}>50°</text>
   {seen.includes(0)&&<text x="105" y="260" textAnchor="middle" className="pb-svg-label pb-tag" fill={GREEN}>130 + 50 = 180</text>}</g>
  <g opacity={P(1)}><text x="310" y="40" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('triangle')}</text>
   <path d="M 225 230 L 395 230 L 290 100 Z" fill="#eef3f8" stroke={NAVY} strokeWidth="4"/>
   <text x="250" y="222" className="pb-svg-label" fill={BLUE}>50°</text><text x="352" y="222" className="pb-svg-label" fill={ORANGE}>70°</text><text x="278" y="138" className="pb-svg-label" fill={RED}>{seen.includes(1)?'60°':'?'}</text>
   {seen.includes(1)&&<text x="310" y="282" textAnchor="middle" className="pb-svg-label pb-tag" fill={GREEN}>180 − 50 − 70 = 60</text>}</g>
  <g opacity={P(2)}><text x="515" y="40" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('vertical angles')}</text>
   <line x1="440" y1="120" x2="590" y2="250" stroke={NAVY} strokeWidth="4"/><line x1="440" y1="250" x2="590" y2="120" stroke={NAVY} strokeWidth="4"/>
   <text x="505" y="160" className="pb-svg-label" fill={BLUE}>40°</text><text x="505" y="226" className="pb-svg-label" fill={BLUE}>40°</text><text x="452" y="192" className="pb-svg-label" fill={ORANGE}>140°</text><text x="548" y="192" className="pb-svg-label" fill={ORANGE}>140°</text>
   {seen.includes(2)&&<text x="515" y="290" textAnchor="middle" className="pb-svg-label pb-tag" fill={GREEN}>{show('equal')}</text>}</g>
  {seen.length===3&&<g className="pb-tag"><rect x="150" y="320" width="320" height="50" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="310" y="352" textAnchor="middle" className="pb-svg-label" fill={NAVY}>180° · 180° · {show('equal')}</text></g>}
 </svg>
}

/** Step 3: squares on the sides of the right triangle. 12² + 16² = 20². */
export function SquaresScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,900),legs=seen.includes(0),add=seen.includes(1),root=seen.includes(2),grow=(i:number)=>active===i?p:1
 const A='170,166',B='282,250',C='170,250'
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label="12² + 16² = 144 + 256 = 400 = 20²">
  <rect width="620" height="400" rx="14" fill="#fff"/>
  {legs&&<g opacity={grow(0)}><rect x="170" y="250" width="112" height="112" fill={ORANGE} opacity=".3" stroke={ORANGE} strokeWidth="2"/><text x="226" y="314" textAnchor="middle" className="pb-svg-label" fill={ORANGE}>256</text>
   <rect x="86" y="166" width="84" height="84" fill={BLUE} opacity=".3" stroke={BLUE} strokeWidth="2"/><text x="128" y="214" textAnchor="middle" className="pb-svg-label" fill={BLUE}>144</text></g>}
  {add&&<g opacity={grow(1)}><path d="M 170 166 L 282 250 L 366 138 L 254 54 Z" fill={GREEN} opacity=".25" stroke={GREEN} strokeWidth="2"/><text x="268" y="160" textAnchor="middle" className="pb-svg-label" fill={GREEN}>400</text></g>}
  <polygon points={`${A} ${B} ${C}`} fill="#eef3f8" stroke={NAVY} strokeWidth="4"/><rect x="170" y="236" width="14" height="14" fill="none" stroke={NAVY} strokeWidth="2"/>
  <text x="226" y="272" textAnchor="middle" className="pb-svg-label" fill={NAVY}>16</text><text x="184" y="226" className="pb-svg-label" fill={NAVY}>12</text>
  <text x="236" y="198" className="pb-svg-label" fill={root?GREEN:RED}>{root?'20':'?'}</text>
  <g transform="translate(400,90)">
   {legs&&<text className="pb-svg-label pb-tag" fill={NAVY} y="0">12² = 144 · 16² = 256</text>}
   {add&&<text className="pb-svg-label pb-tag" fill={GREEN} y="44">144 + 256 = 400</text>}
   {root&&<text className="pb-svg-title pb-tag" fill={GREEN} y="96">√400 = 20 ft</text>}
   {root&&<text className="pb-svg-small pb-tag" y="132">{show('legs')}: 12, 16 · {show('hypotenuse')}: 20</text>}
   {root&&<text className="pb-svg-small pb-tag" y="160">3 · 4 · 5 × 4</text>}
  </g>
 </svg>
}

/** Step 4: the center circle, radius 6 ft. Around = 2πr, inside = πr². */
export function CircleScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1400),rad=seen.includes(0),around=seen.includes(1),inside=seen.includes(2),R=96,cx=170,cy=190,len=2*Math.PI*R*0.55,unroll=active===1?p:1
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('radius')} 6, ${show('diameter')} 12, ${show('around')} 12π, ${show('inside')} 36π`}>
  <rect width="620" height="400" rx="14" fill={WOOD}/>
  <circle cx={cx} cy={cy} r={R} fill={inside?'#7fb0e6':'none'} stroke="#fff" strokeWidth="6"/>
  <text x={cx} y="40" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('center circle')}</text>
  {rad&&<g className="pb-tag"><line x1={cx} y1={cy} x2={cx+R} y2={cy} stroke={ORANGE} strokeWidth="5"/><text x={cx+R/2} y={cy-10} textAnchor="middle" className="pb-svg-label" fill={ORANGE}>r = 6</text>
   <line x1={cx-R} y1={cy+30} x2={cx+R} y2={cy+30} stroke={NAVY} strokeWidth="3" strokeDasharray="6 5"/><text x={cx} y={cy+54} textAnchor="middle" className="pb-svg-small" fill={NAVY}>{show('diameter')} = 12</text></g>}
  {around&&<g className="pb-tag"><line x1="330" x2={330+len*unroll*0.75} y1="300" y2="300" stroke="#fff" strokeWidth="8" strokeLinecap="round"/><text x="460" y="336" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('around')}: 2π(6) = 12π ≈ 37.7 ft</text></g>}
  {inside&&<g className="pb-tag"><rect x="330" y="120" width="270" height="70" rx="12" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="465" y="150" textAnchor="middle" className="pb-svg-label" fill={NAVY}>{show('inside')}: π(6)² = 36π</text><text x="465" y="178" textAnchor="middle" className="pb-svg-small" fill={GREEN}>≈ 113 ft²</text></g>}
 </svg>
}

/** Similar triangles: the player and the pole cast shadows at the same sun angle. */
export function ShadowScene({seen,show}:SceneProps){
 const tri=seen.includes(0),ratio=seen.includes(1),solve=seen.includes(2),g=320,U=14
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('player')} 6 ft, ${show('shadow')} 4 ft; ${show('pole')} ?, ${show('shadow')} 10 ft; 6/4 = x/10, x = 15`}>
  <rect width="620" height="400" rx="14" fill="#eaf4ff"/><circle cx="590" cy="40" r="22" fill={GOLD}/><rect y={g} width="620" height="80" fill={WOOD}/>
  <g><rect x="76" y={g-6*U} width="14" height={6*U} rx="6" fill={NAVY}/><circle cx="83" cy={g-6*U-10} r="10" fill={NAVY}/><path d={`M 90 ${g} L ${90+4*U} ${g}`} stroke="#333" strokeWidth="8" opacity=".5"/>
   {tri&&<path d={`M 90 ${g-6*U} L ${90+4*U} ${g} L 90 ${g} Z`} fill={BLUE} opacity=".25" stroke={BLUE} strokeWidth="2" className="pb-tag"/>}
   <text x="62" y={g-3*U} textAnchor="end" className="pb-svg-label" fill={NAVY}>6</text><text x={90+2*U} y={g+26} textAnchor="middle" className="pb-svg-label" fill={NAVY}>4</text></g>
  <g><rect x="300" y={g-15*U} width="10" height={15*U} fill="#56606c"/><rect x="310" y={g-15*U} width="60" height="40" fill="#fff" stroke="#56606c" strokeWidth="3"/>
   <path d={`M 310 ${g} L ${310+10*U} ${g}`} stroke="#333" strokeWidth="8" opacity=".5"/>
   {tri&&<path d={`M 310 ${g-15*U} L ${310+10*U} ${g} L 310 ${g} Z`} fill={ORANGE} opacity=".2" stroke={ORANGE} strokeWidth="2" className="pb-tag"/>}
   <text x="290" y={g-7*U} textAnchor="end" className="pb-svg-label" fill={solve?GREEN:RED}>{solve?'15':'?'}</text><text x={310+5*U} y={g+26} textAnchor="middle" className="pb-svg-label" fill={NAVY}>10</text></g>
  {ratio&&<g className="pb-tag"><rect x="420" y="80" width="180" height="60" rx="10" fill="#fff" stroke={GOLD} strokeWidth="3"/><text x="510" y="118" textAnchor="middle" className="pb-svg-label" fill={NAVY}>6/4 = x/10</text></g>}
  {solve&&<g className="pb-tag"><rect x="420" y="150" width="180" height="60" rx="10" fill="#fff6d8" stroke={GOLD} strokeWidth="3"/><text x="510" y="188" textAnchor="middle" className="pb-svg-label" fill={GREEN}>4x = 60 → x = 15</text></g>}
 </svg>
}

/** Volume: the team cooler, radius 5 in, height 12 in, filled layer by layer. */
export function CoolerScene({active,seen,stamp,show}:SceneProps){
 const p=useProgress(stamp,1600),base=seen.includes(0),layers=seen.includes(1),vol=seen.includes(2),n=active===1?Math.round(p*12):layers?12:base?1:0
 const cx=190,rx=80,ry=22,bottom=320,H=20
 return <svg className="pb-svg" viewBox="0 0 620 400" role="img" aria-label={`${show('cooler')}: r = 5, h = 12; ${show('base area')} 25π; ${show('volume')} 300π`}>
  <rect width="620" height="400" rx="14" fill="#fff"/>
  {Array.from({length:n},(_,i)=><g key={i}><rect x={cx-rx} y={bottom-(i+1)*H} width={rx*2} height={H} fill={BLUE} opacity={.35+.04*i}/><ellipse cx={cx} cy={bottom-(i+1)*H} rx={rx} ry={ry} fill={BLUE} opacity=".55" stroke="#fff" strokeWidth="1"/></g>)}
  <ellipse cx={cx} cy={bottom} rx={rx} ry={ry} fill={base?BLUE:'none'} fillOpacity={base?.5:0} stroke={ORANGE} strokeWidth="4"/>
  <path d={`M ${cx-rx} ${bottom} L ${cx-rx} ${bottom-12*H} M ${cx+rx} ${bottom} L ${cx+rx} ${bottom-12*H}`} stroke={ORANGE} strokeWidth="4"/><ellipse cx={cx} cy={bottom-12*H} rx={rx} ry={ry} fill="none" stroke={ORANGE} strokeWidth="4"/>
  <line x1={cx} y1={bottom} x2={cx+rx} y2={bottom} stroke={NAVY} strokeWidth="3"/><text x={cx+rx/2} y={bottom+ry+22} textAnchor="middle" className="pb-svg-label" fill={NAVY}>r = 5</text>
  <text x={cx-rx-12} y={bottom-6*H} textAnchor="end" className="pb-svg-label" fill={NAVY}>h = 12</text>
  <g transform="translate(320,120)">
   {base&&<text className="pb-svg-label pb-tag" fill={NAVY}>{show('base area')}: π(5)² = 25π</text>}
   {layers&&<text y="44" className="pb-svg-label pb-tag" fill={BLUE}>12 {show('layers')} × 25π</text>}
   {vol&&<text y="96" className="pb-svg-title pb-tag" fill={GREEN}>{show('volume')} = 300π</text>}
   {vol&&<text y="128" className="pb-svg-small pb-tag">≈ 942 in³</text>}
  </g>
 </svg>
}
