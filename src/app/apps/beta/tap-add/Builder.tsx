'use client'
import {projects,type Project} from '@/lib/tap-add'

export type Build=Record<string,number>

const ghost={fill:'none',stroke:'#9b8a6c',strokeWidth:2.5,strokeDasharray:'7 6'} as const

/** Monster truck drawn from the chosen parts. Missing parts show as dashed outlines. */
export function TruckArt({b,done}:{b:Build;done:boolean}){
 const has=(k:string)=>b[k]!==undefined
 const body=['#e63946','#2f6fc0','#2a9d5a'][b.body??0],spring=['#f6c343','#8e44ad','#f4892a'][b.springs??0],pipe=['#c9d1d9','#e0b23a','#2b2b2b'][b.exhaust??0]
 const wheel=(cx:number)=>{
  if(!has('wheels'))return <circle cx={cx} cy={212} r={46} {...ghost}/>
  const w=b.wheels
  return <g className="ta-wheel" style={{transformOrigin:`${cx}px 212px`}}>
   <circle cx={cx} cy={212} r={46} fill="#1f1f22" stroke={w===2?'#39ff88':'#000'} strokeWidth={w===2?5:2}/>
   {Array.from({length:12},(_,i)=><rect key={i} x={cx-5} y={212-50} width={10} height={10} rx={2} fill="#1f1f22" transform={`rotate(${i*30} ${cx} 212)`}/>)}
   <circle cx={cx} cy={212} r={22} fill={w===1?'#dfe5ec':w===2?'#173d2a':'#7b6a55'} stroke="#000" strokeWidth={2}/>
   {w===1&&[0,72,144,216,288].map(r=><rect key={r} x={cx-2.5} y={192} width={5} height={20} fill="#9aa6b2" transform={`rotate(${r} ${cx} 212)`}/>)}
   {w===2&&<circle cx={cx} cy={212} r={30} fill="none" stroke="#39ff88" strokeWidth={3} strokeDasharray="6 6"/>}
   <circle cx={cx} cy={212} r={6} fill="#333"/>
  </g>
 }
 const springs=(x:number)=>has('springs')?<polyline points={`${x-14},150 ${x+14},156 ${x-14},162 ${x+14},168 ${x-14},174`} fill="none" stroke={spring} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"/>:<rect x={x-16} y={148} width={32} height={28} rx={4} {...ghost}/>
 const bodyPath='M46 150 L46 104 L232 104 L250 58 L320 58 L342 102 L380 110 L384 150 Z'
 return <svg className={`ta-art ${done?'ta-art-done':''}`} viewBox="0 0 420 280" role="img" aria-label="Monster truck">
  <rect x="0" y="0" width="420" height="260" fill="#dff1fb"/><circle cx="370" cy="40" r="22" fill="#ffe27a"/>
  <path d="M0 230 Q60 210 120 226 T260 224 T420 220 V280 H0Z" fill="#c9a66b"/><line x1="0" y1="258" x2="420" y2="258" stroke="#8a6a3a" strokeWidth="3"/>
  <g className="ta-truck">
   {has('exhaust')?<g><rect x="234" y="36" width="9" height="70" rx="3" fill={pipe} stroke="#333" strokeWidth="2"/><rect x="247" y="44" width="9" height="62" rx="3" fill={pipe} stroke="#333" strokeWidth="2"/>{done&&<g className="ta-smoke"><circle cx="238" cy="26" r="7" fill="#bbb"/><circle cx="246" cy="14" r="9" fill="#ccc"/></g>}</g>:<rect x="234" y="40" width="22" height="64" rx="3" {...ghost}/>}
   {has('flag')?<g><line x1="58" y1="104" x2="58" y2="18" stroke="#555" strokeWidth="4"/>
     {b.flag===0&&<g>{[0,1,2,3,4].flatMap(c=>[0,1,2].map(r=><rect key={`${c}${r}`} x={60+c*10} y={18+r*10} width="10" height="10" fill={(c+r)%2?'#fff':'#111'}/>))}<rect x="60" y="18" width="50" height="30" fill="none" stroke="#111" strokeWidth="1.5"/></g>}
     {b.flag===1&&<g><rect x="60" y="18" width="50" height="30" fill="#111"/><circle cx="85" cy="30" r="7" fill="#fff"/><path d="M76 42 L94 36 M76 36 L94 42" stroke="#fff" strokeWidth="3"/></g>}
     {b.flag===2&&<g><rect x="60" y="18" width="50" height="30" fill="#2f6fc0"/><path d="M85 22 l3 7 7 .6 -5.4 4.6 1.7 7 -6.3-3.8 -6.3 3.8 1.7-7 -5.4-4.6 7-.6Z" fill="#ffd23f"/></g>}
    </g>:<rect x="54" y="18" width="56" height="34" {...ghost}/>}
   {springs(115)}{springs(305)}
   {has('body')?<g><path d={bodyPath} fill={body} stroke="#2b1d12" strokeWidth="3" strokeLinejoin="round"/><path d="M256 68 L314 68 L332 102 L250 102 Z" fill="#bfe6ff" stroke="#2b1d12" strokeWidth="2.5"/><line x1="232" y1="104" x2="232" y2="150" stroke="#2b1d12" strokeWidth="2"/></g>:<path d={bodyPath} {...ghost}/>}
   {has('decal')&&has('body')&&<g>
    {b.decal===0&&<path d="M60 146 C80 120 92 136 100 114 C110 132 124 118 132 108 C138 128 156 122 160 112 C166 130 186 128 196 120 C200 136 212 140 222 146 Z" fill="#ffb703" stroke="#e85d04" strokeWidth="3"/>}
    {b.decal===1&&[[80,126],[130,118],[180,130]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${y})`} d="M0 -14 l4 9 10 1 -7.5 6.5 2.5 10 -9-5.5 -9 5.5 2.5-10 -7.5-6.5 10-1Z" fill="#fff" stroke="#2b1d12" strokeWidth="1.5"/>)}
    {b.decal===2&&<path d="M150 108 L118 132 L140 132 L112 150 L170 122 L146 122 L168 108 Z" fill="#ffe14d" stroke="#2b1d12" strokeWidth="2.5" strokeLinejoin="round"/>}
   </g>}
   {has('lights')?<g>{(b.lights===0||b.lights===2)&&<g><rect x="256" y="48" width="58" height="10" rx="3" fill="#333"/>{[266,285,304].map(x=><circle key={x} cx={x} cy={47} r={6} fill="#fff27a" stroke="#333" strokeWidth="1.5"/>)}</g>}
     {(b.lights===1||b.lights===2)&&<g><ellipse cx="379" cy="122" rx="6" ry="9" fill="#fff27a" stroke="#333" strokeWidth="1.5"/><path d="M386 116 L420 104 L420 142 L386 128Z" fill="#fff6a8" opacity=".7"/></g>}
    </g>:<rect x="254" y="38" width="62" height="18" rx="4" {...ghost}/>}
   {wheel(115)}{wheel(305)}
  </g>
 </svg>
}

/** Bedroom drawn from the chosen decorations. */
export function RoomArt({b,done}:{b:Build;done:boolean}){
 const has=(k:string)=>b[k]!==undefined
 const wall=has('walls')?['#bfe3fb','#cdeedb','#fbd9c4'][b.walls]:'#f4efe4'
 return <svg className={`ta-art ${done?'ta-art-done':''}`} viewBox="0 0 420 280" role="img" aria-label="Bedroom">
  <rect x="0" y="0" width="420" height="196" fill={wall}/>{!has('walls')&&<rect x="6" y="6" width="408" height="184" {...ghost}/>}
  {has('floor')?<g>
   <rect x="0" y="196" width="420" height="84" fill={['#c58b52','#9b7fc6','#e9edf2'][b.floor]}/>
   {b.floor===0&&[0,1,2,3].map(i=><line key={i} x1="0" x2="420" y1={210+i*18} y2={210+i*18} stroke="#9a6532" strokeWidth="2"/>)}
   {b.floor===2&&Array.from({length:10},(_,i)=><line key={i} x1={i*42} x2={i*42} y1="196" y2="280" stroke="#b9c3cf" strokeWidth="2"/>)}
   {b.floor===2&&[0,1].map(i=><line key={`h${i}`} x1="0" x2="420" y1={224+i*28} y2={224+i*28} stroke="#b9c3cf" strokeWidth="2"/>)}
  </g>:<rect x="6" y="200" width="408" height="74" {...ghost}/>}
  <line x1="0" y1="196" x2="420" y2="196" stroke="#8a6a3a" strokeWidth="3"/>
  {has('window')?<g><rect x="36" y="24" width="112" height="92" fill={['#9fd8ff','#1b2a5c','#bfe9ff'][b.window]} stroke="#fff" strokeWidth="8"/>
    {b.window===0&&<circle cx="120" cy="50" r="14" fill="#ffd23f"/>}
    {b.window===1&&<g><circle cx="118" cy="48" r="11" fill="#f4f1c8"/>{[[56,44],[80,70],[66,96],[100,90],[132,82]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2.2" fill="#fff"/>)}</g>}
    {b.window===2&&['#e63946','#f4892a','#ffd23f','#2a9d5a','#2f6fc0'].map((c,i)=><path key={c} d={`M${48+i*6} 112 A${44-i*6} ${44-i*6} 0 0 1 ${136-i*6} 112`} fill="none" stroke={c} strokeWidth="6"/>)}
    <line x1="92" y1="24" x2="92" y2="116" stroke="#fff" strokeWidth="5"/><line x1="36" y1="70" x2="148" y2="70" stroke="#fff" strokeWidth="5"/>
  </g>:<rect x="36" y="24" width="112" height="92" {...ghost}/>}
  {has('poster')?<g><rect x="292" y="26" width="84" height="100" fill="#fffdf4" stroke="#6c5a3f" strokeWidth="3"/>
    {b.poster===0&&<path d="M304 110 q4 -30 26 -34 q6 -22 22 -20 q10 2 8 12 q-8 0 -10 6 q12 4 16 36 h-10 l-4 -12 h-22 l-4 12z" fill="#4caf50" stroke="#2b5e2e" strokeWidth="2"/>}
    {b.poster===1&&<g><circle cx="334" cy="74" r="22" fill="#f4892a"/><ellipse cx="334" cy="74" rx="36" ry="8" fill="none" stroke="#a65324" strokeWidth="3"/><circle cx="310" cy="44" r="6" fill="#2f6fc0"/><circle cx="360" cy="108" r="8" fill="#e63946"/></g>}
    {b.poster===2&&<g><circle cx="334" cy="76" r="28" fill="#fff" stroke="#222" strokeWidth="3"/><path d="M334 62 l13 9 -5 15 h-16 l-5 -15z" fill="#222"/></g>}
  </g>:<rect x="292" y="26" width="84" height="100" {...ghost}/>}
  {has('rug')?<g>{b.rug===0&&<ellipse cx="252" cy="242" rx="74" ry="20" fill="#f6c343" stroke="#a67c00" strokeWidth="3"/>}
    {b.rug===1&&<g><rect x="182" y="226" width="140" height="34" rx="6" fill="#fff"/>{[0,1,2,3,4,5,6].map(i=><rect key={i} x={182+i*20} y="226" width="10" height="34" fill="#2f6fc0"/>)}</g>}
    {b.rug===2&&<path d="M252 214 l14 16 26 2 -20 12 8 18 -28 -10 -28 10 8 -18 -20 -12 26 -2z" fill="#ff6fb5" stroke="#a83a72" strokeWidth="3"/>}
  </g>:<ellipse cx="252" cy="242" rx="74" ry="20" {...ghost}/>}
  {has('bed')?<g>
    {b.bed===0&&<g><rect x="22" y="176" width="150" height="46" rx="18" fill="#e63946" stroke="#7a1a22" strokeWidth="3"/><rect x="34" y="166" width="70" height="20" rx="8" fill="#fff" stroke="#999" strokeWidth="2"/><circle cx="54" cy="226" r="14" fill="#222"/><circle cx="142" cy="226" r="14" fill="#222"/><text x="132" y="206" fontSize="22" fontWeight="900" fill="#fff" textAnchor="middle">1</text></g>}
    {b.bed===1&&<g><path d="M22 222 V150 q24 -26 48 0 V222" fill="#f8b6d2" stroke="#a83a72" strokeWidth="3"/><rect x="22" y="182" width="150" height="40" rx="8" fill="#ffd6e8" stroke="#a83a72" strokeWidth="3"/><rect x="74" y="172" width="40" height="18" rx="7" fill="#fff" stroke="#ccc"/><path d="M40 140 l6 -12 6 12" fill="#ffd23f" stroke="#a67c00" strokeWidth="2"/></g>}
    {b.bed===2&&<g><rect x="22" y="120" width="10" height="104" fill="#8a5a2b"/><rect x="164" y="120" width="10" height="104" fill="#8a5a2b"/><rect x="26" y="134" width="144" height="24" rx="6" fill="#2a9d5a" stroke="#14532d" strokeWidth="3"/><rect x="26" y="192" width="144" height="26" rx="6" fill="#2f6fc0" stroke="#163f78" strokeWidth="3"/>{[0,1,2,3].map(i=><line key={i} x1="160" x2="172" y1={164+i*8} y2={164+i*8} stroke="#8a5a2b" strokeWidth="3"/>)}</g>}
  </g>:<rect x="22" y="150" width="150" height="74" rx="10" {...ghost}/>}
  {has('lamp')?<g><rect x="372" y="160" width="6" height="66" fill="#6c5a3f"/><ellipse cx="375" cy="228" rx="18" ry="5" fill="#6c5a3f"/>
    {b.lamp===0&&<path d="M392 144 a22 22 0 1 1 -10 -30 a17 17 0 1 0 10 30z" fill="#fff27a" stroke="#a67c00" strokeWidth="2"/>}
    {b.lamp===1&&<g><path d="M375 112 q14 18 10 46 h-20 q-4 -28 10 -46z" fill="#dfe5ec" stroke="#555" strokeWidth="2"/><circle cx="375" cy="136" r="5" fill="#2f6fc0"/><path d="M368 158 l7 12 7 -12" fill="#f4892a"/></g>}
    {b.lamp===2&&<g>{[0,72,144,216,288].map(r=><ellipse key={r} cx="375" cy="128" rx="8" ry="15" fill="#ff8fc8" transform={`rotate(${r} 375 142)`}/>)}<circle cx="375" cy="142" r="8" fill="#ffd23f"/></g>}
  </g>:<rect x="352" y="116" width="46" height="112" {...ghost}/>}
  {has('pet')?<g className="ta-pet">
    {b.pet===0&&<g><ellipse cx="252" cy="234" rx="22" ry="14" fill="#f4a261" stroke="#7a4a1f" strokeWidth="2"/><circle cx="234" cy="220" r="12" fill="#f4a261" stroke="#7a4a1f" strokeWidth="2"/><path d="M225 212 l3 -10 6 7 M240 210 l4 -9 3 10" fill="#f4a261" stroke="#7a4a1f" strokeWidth="2"/><path d="M274 232 q16 -4 14 -20" fill="none" stroke="#7a4a1f" strokeWidth="4" strokeLinecap="round"/><circle cx="230" cy="219" r="1.8"/><circle cx="238" cy="219" r="1.8"/></g>}
    {b.pet===1&&<g><ellipse cx="252" cy="234" rx="24" ry="14" fill="#fff" stroke="#6c5a3f" strokeWidth="2"/><circle cx="232" cy="218" r="13" fill="#fff" stroke="#6c5a3f" strokeWidth="2"/><ellipse cx="222" cy="220" rx="5" ry="10" fill="#8a5a2b"/><ellipse cx="243" cy="220" rx="5" ry="10" fill="#8a5a2b"/><circle cx="228" cy="216" r="2"/><circle cx="237" cy="216" r="2"/><circle cx="232" cy="223" r="2.5"/><circle cx="262" cy="232" r="6" fill="#8a5a2b"/></g>}
    {b.pet===2&&<g><rect x="222" y="196" width="62" height="40" rx="6" fill="#bfe9ff" stroke="#5b8fb0" strokeWidth="3" opacity=".9"/><path d="M240 214 q10 -8 20 0 q-10 8 -20 0z M260 214 l8 -6 v12z" fill="#f4892a"/><circle cx="270" cy="206" r="2" fill="#fff"/><rect x="218" y="236" width="70" height="6" fill="#6c5a3f"/></g>}
  </g>:<rect x="222" y="200" width="62" height="40" rx="6" {...ghost}/>}
 </svg>
}

/** Reward tab: choose a project, spend parts on empty slots, change any filled slot for free. */
export function Builder({project,builds,parts,onProject,onPick}:{project:Project;builds:Record<Project,Build>;parts:number;onProject:(p:Project)=>void;onPick:(slot:string,choice:number)=>void}){
 const def=projects[project],b=builds[project],filled=def.slots.filter(s=>b[s.id]!==undefined).length,done=filled===def.slots.length
 return <div className="ta-build">
  <div className="ta-build-top">
   <div className="ta-project-pick" role="group" aria-label="Choose what to build">
    {(['truck','room'] as const).map(p=><button key={p} type="button" className={`eoc-btn eoc-btn-small ${project===p?'ta-on':''}`} aria-pressed={project===p} onClick={()=>onProject(p)}>{projects[p].title}</button>)}
   </div>
   <p className="ta-parts" aria-live="polite"><Gear/> <strong>{parts}</strong> {parts===1?'part':'parts'} to use</p>
  </div>
  <div className="ta-art-wrap">{project==='truck'?<TruckArt b={b} done={done}/>:<RoomArt b={b} done={done}/>}{done&&<p className="ta-done-note">{def.done}</p>}</div>
  <p className="eoc-muted ta-build-hint">{done?'Tap any choice to change it.':parts>0?`Pick a part! (${filled} of ${def.slots.length} done)`:`Answer a problem to earn a part. (${filled} of ${def.slots.length} done)`}</p>
  <div className="ta-slots">
   {def.slots.map(s=>{const chosen=b[s.id],locked=chosen===undefined&&parts<1
    return <div key={s.id} className={`ta-slot ${chosen!==undefined?'ta-slot-filled':''}`}>
     <span className="ta-slot-label">{s.label}</span>
     <div className="ta-slot-choices">{s.choices.map((c,i)=><button key={c} type="button" className={`ta-choice ${chosen===i?'ta-on':''}`} disabled={locked} aria-pressed={chosen===i} onClick={()=>onPick(s.id,i)}>{c}</button>)}</div>
    </div>})}
  </div>
 </div>
}

export function Gear(){return <svg className="ta-gear" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l1.6 2.6 3-.6.6 3 2.6 1.6-1.2 2.8 1.2 2.8-2.6 1.6-.6 3-3-.6L12 22l-1.6-2.6-3 .6-.6-3-2.6-1.6 1.2-2.8-1.2-2.8 2.6-1.6.6-3 3 .6Z" fill="#f6c343" stroke="#8a5a00" strokeWidth="1.4"/><circle cx="12" cy="12" r="3.6" fill="#fff8dc" stroke="#8a5a00" strokeWidth="1.4"/></svg>}
