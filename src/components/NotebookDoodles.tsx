/**
 * Margin doodles for Practice Apps. Every stroke is drawn twice with a small, seeded wobble and slight
 * overshoot, like a quick pencil sketch, so the marks look hand-made but render the same every time.
 * Purely decorative (aria-hidden) and placed only in open space, never over text or a graph.
 */
type Pt=[number,number]

function rng(seed:number){let s=seed>>>0;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const f=(n:number)=>+n.toFixed(1)

/** A wobbly path through the points: each segment is split into short steps nudged sideways. */
function wobble(pts:Pt[],seed:number,amp=.7,overshoot=1.6):string{
 const r=rng(seed),out:Pt[]=[]
 const ext=(a:Pt,b:Pt,d:number):Pt=>{const dx=a[0]-b[0],dy=a[1]-b[1],L=Math.hypot(dx,dy)||1;return [a[0]+dx/L*d,a[1]+dy/L*d]}
 const P=pts.length>1?[ext(pts[0],pts[1],overshoot*r()),...pts.slice(1,-1),ext(pts[pts.length-1],pts[pts.length-2],overshoot*r())]:pts
 for(let i=0;i<P.length-1;i++){
  const [x0,y0]=P[i],[x1,y1]=P[i+1],L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/9)),nx=-(y1-y0)/(L||1),ny=(x1-x0)/(L||1)
  for(let k=0;k<n;k++){const t=k/n,j=k===0&&i===0?0:(r()-.5)*2*amp;out.push([x0+(x1-x0)*t+nx*j,y0+(y1-y0)*t+ny*j])}
 }
 out.push(P[P.length-1])
 let d=`M${f(out[0][0])} ${f(out[0][1])}`
 for(let i=1;i<out.length-1;i++){const m:Pt=[(out[i][0]+out[i+1][0])/2,(out[i][1]+out[i+1][1])/2];d+=`Q${f(out[i][0])} ${f(out[i][1])} ${f(m[0])} ${f(m[1])}`}
 return d+`L${f(out[out.length-1][0])} ${f(out[out.length-1][1])}`
}

/** One pencil line, traced twice (the second pass lighter and slightly off). */
function Stroke({pts,seed,color,w=1.4,amp=.7}:{pts:Pt[];seed:number;color:string;w?:number;amp?:number}){
 return <><path d={wobble(pts,seed,amp)} stroke={color} strokeWidth={w}/><path d={wobble(pts,seed*7+3,amp*1.2,2.4)} stroke={color} strokeWidth={w*.7} opacity=".45"/></>
}

const sample=(fn:(t:number)=>Pt,a:number,b:number,n:number):Pt[]=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n))
const graphite='#4a4640',wood='#b07a45',paint='#c0702e',navy='#0f3460',brown='#7c5332',green='#2f6b4f'

/** Pencil lying at an angle: sharpened cone, painted hexagonal body (hatched, not filled), ferrule, eraser. */
function Pencil(){
 const hatch=Array.from({length:15},(_,i)=>{const x=30+i*5.6;return <Stroke key={i} pts={[[x,-7],[x+4.6,-2.2]]} seed={40+i} color={paint} w={1} amp={.25}/>})
 const shade=Array.from({length:4},(_,i)=>{const x=9+i*3.4;return <Stroke key={i} pts={[[x,-(x/22)*7.4+1.2],[x+2.6,-(x/22)*7.4+3.8]]} seed={70+i} color={wood} w={.9} amp={.2}/>})
 return <svg className="notebook-pencil" viewBox="0 0 160 120" focusable="false"><g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <g transform="translate(24 96) rotate(-40)">
   <Stroke pts={[[0,0],[23,-8]]} seed={1} color={graphite}/><Stroke pts={[[0,0],[23,8]]} seed={2} color={graphite}/>
   <Stroke pts={[[23,-8],[24.5,-4],[22.5,0],[24.5,4],[23,8]]} seed={3} color={wood} w={1.2} amp={.3}/>
   <Stroke pts={[[1,-1.2],[7.5,-3],[8.4,0],[7.5,3],[1,1.2]]} seed={4} color={graphite} w={2.2} amp={.2}/>
   {shade}
   <Stroke pts={[[23,-8],[112,-8]]} seed={5} color={graphite}/><Stroke pts={[[23,8],[112,8]]} seed={6} color={graphite}/>
   <Stroke pts={[[24,-2.4],[112,-2.4]]} seed={7} color={paint} w={1}/><Stroke pts={[[24,2.6],[112,2.6]]} seed={8} color={paint} w={.8}/>
   {hatch}
   <Stroke pts={[[112,-8.6],[112,8.6]]} seed={9} color={graphite}/><Stroke pts={[[124,-8.6],[124,8.6]]} seed={10} color={graphite}/>
   <Stroke pts={[[112,-8.6],[124,-8.6]]} seed={11} color={graphite} w={1.1}/><Stroke pts={[[112,8.6],[124,8.6]]} seed={12} color={graphite} w={1.1}/>
   <Stroke pts={[[116,-8],[116,8]]} seed={13} color={graphite} w={.8} amp={.3}/><Stroke pts={[[120,-8],[120,8]]} seed={14} color={graphite} w={.8} amp={.3}/>
   <Stroke pts={sample(t=>[124+8*Math.sin(t),-8*Math.cos(t)],0,Math.PI,8)} seed={15} color={'#b5545c'}/>
  </g>
  {/* the loopy line it just drew */}
  <Stroke pts={sample(t=>[22+t*120+5*Math.sin(t*14),106-3*Math.sin(t*5)-6*Math.cos(t*14)*(1-t)],0,1,48)} seed={16} color={navy} w={1.3} amp={.35}/>
 </g></svg>
}

/** A five-point star sketched in one go, the end overshooting the start, plus two tick marks. */
function Star({className,seed,size}:{className:string;seed:number;size:number}){
 const pts:Pt[]=sample(t=>{const k=Math.round(t*10),r=k%2?size*.42:size,a=-Math.PI/2+k*Math.PI/5;return [size+r*Math.cos(a),size+r*Math.sin(a)]},0,1.1,11)
 const s=size*2,box=s+10
 return <svg className={className} viewBox={`-5 -5 ${box} ${box}`} focusable="false"><g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <Stroke pts={pts} seed={seed} color={paint} w={1.3} amp={.45}/>
  <Stroke pts={[[s+1,1],[s+3.5,-2.5]]} seed={seed+1} color={paint} w={1} amp={.2}/>
  <Stroke pts={[[s+3,5],[s+6.5,4]]} seed={seed+2} color={paint} w={1} amp={.2}/>
 </g></svg>
}

/** A quick margin sketch of y = x² on hand-drawn axes, with a check mark. */
function Parabola(){
 return <svg className="notebook-margin-graph" viewBox="0 0 110 120" focusable="false"><g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <Stroke pts={[[8,92],[100,93]]} seed={21} color={brown}/><Stroke pts={[[94,88],[101,93],[94,98]]} seed={22} color={brown} amp={.2}/>
  <Stroke pts={[[54,112],[53,8]]} seed={23} color={brown}/><Stroke pts={[[48,15],[53,7],[58,14]]} seed={24} color={brown} amp={.2}/>
  <Stroke pts={sample(x=>[54+x*20,92-x*x*16],-2.1,2.1,24)} seed={25} color={navy} w={1.6} amp={.4}/>
  <Stroke pts={[[78,106],[84,112],[99,96]]} seed={26} color={green} amp={.3}/>
 </g></svg>
}

export function NotebookDoodles(){return <div className="notebook-doodles" aria-hidden="true"><Pencil/><Parabola/></div>}

/** Small inline star that sits right after a heading's last word. */
export function NotebookStar(){return <span className="notebook-star" aria-hidden="true"><Star className="notebook-star-svg" seed={31} size={11}/></span>}
