export default function WarmupGraph({kind='absolute'}:{kind?:string}){
 const x=(n:number)=>200+n*24,y=(n:number)=>180-n*24
 const points=(f:(v:number)=>number)=>Array.from({length:281},(_,i)=>{const v=-7+i/20;return `${x(v)},${y(f(v))}`}).join(' ')
 return <svg className="tw-graph" viewBox="0 0 400 320" role="img" aria-label={kind==='absolute'?'Dashed original absolute value graph and solid translated graph':'Dashed original quadratic graph and solid translated graph'}>
 <defs><clipPath id={`tw-clip-${kind}`}><rect x="30" y="30" width="340" height="272"/></clipPath></defs>
 <rect width="400" height="320" fill="white"/>
 {Array.from({length:15},(_,i)=>i-7).map(n=><g key={n}><path d={`M${x(n)} 30V302M30 ${y(n)}H370`} stroke="#cdd6dc" strokeWidth="1"/>{n!==0&&n%2===0&&<><text x={x(n)} y="198" textAnchor="middle" fontSize="13">{n}</text><text x="186" y={y(n)+4} textAnchor="end" fontSize="13">{n}</text></>}</g>)}
 <path d="M30 180H375M200 302V24M369 176L375 180L369 184M196 30L200 24L204 30" fill="none" stroke="#233b50" strokeWidth="1.5"/>
 <text x="379" y="175" fontSize="15">x</text><text x="209" y="25" fontSize="15">y</text>
 <g clipPath={`url(#tw-clip-${kind})`} fill="none" strokeWidth="3"><polyline points={points(v=>kind==='absolute'?Math.abs(v):v*v)} stroke="#245faf" strokeDasharray="8 5"/><polyline points={points(v=>kind==='absolute'?Math.abs(v-3):v*v-4)} stroke="#a63c35"/></g>
 </svg>
}
