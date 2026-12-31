'use client'
import {useEffect,useId,useRef} from 'react'
/** The fruit punch in the lesson tanks (teacher, Dec 30 2026: "more realistic, more fluid like").
 *  A small liquid model drawn straight into the SVG: the surface is a row of springs that carry waves, the pour is one
 *  stream that speeds up and thins as it falls, and where it lands it splashes and pulls bubbles under.
 *  Looks only: the middle of the surface is always exactly at `level`, so the gallon scale stays true. */
const N=34,DROPS=26,BUBBLES=22,G=900
type Flow={x:number;y:number;rate:number}
type Drop={on:boolean;x:number;y:number;vx:number;vy:number;r:number}
const calm=()=>typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const f1=(n:number)=>String(Math.round(n*10)/10)
/** How wide the pour leaves the pipe, in drawing units. */
const mouth=(rate:number)=>9.5+Math.min(1,Math.sqrt(Math.max(0,rate)/50))*4.5
/** Outline of the stream from y0 to y1: thinner where it falls faster, with a wobble that travels down with the punch. */
function streamPath(x:number,y:number,y0:number,y1:number,w:number,t:number){
 if(y1-y0<1)return ''
 const n=Math.max(3,Math.ceil((y1-y0)/12)),v0=150,left:string[]=[],right:string[]=[]
 for(let i=0;i<=n;i++){const q=y0+(y1-y0)*i/n,d=q-y,half=w/2*Math.sqrt(v0/Math.sqrt(v0*v0+2*G*d))**.7,loose=Math.min(1,d/160),c=x+loose*(1.5*Math.sin(d*.045-t*9)+.7*Math.sin(d*.11-t*17)),rip=loose*.9*Math.sin(d*.16-t*26)
  left.push(`${f1(c-half-rip)} ${f1(q)}`);right.unshift(`${f1(c+half-rip*.6)} ${f1(q)}`)}
 return `M ${left.join(' L ')} L ${right.join(' L ')} Z`
}
function StreamPaint({id,x,w}:{id:string;x:number;w:number}){return <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x-w/2} y1="0" x2={x+w/2} y2="0"><stop offset="0" stopColor="#a50f2b"/><stop offset=".22" stopColor="#e5303f"/><stop offset=".38" stopColor="#ffc9c0"/><stop offset=".52" stopColor="#f4434c"/><stop offset="1" stopColor="#9c0c27"/></linearGradient>}

/** Punch filling a tank from x0 to x1. Put it inside the tank's clip path. */
export default function Punch({x0,x1,bottom,level,flow,pulse=false,snap=false}:{/** A big change of level is simply there at once: a tank that starts with 30 gallons does not fill to 30. */snap?:boolean;x0:number;x1:number;bottom:number;level:number;/** Pour from (x, y); rate 0 = valve closed. */flow?:Flow;pulse?:boolean}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,''),want=useRef({x0,x1,bottom,level,flow,snap}),paint=useRef<(()=>void)|null>(null)
 const body=useRef<SVGPathElement>(null),shade=useRef<SVGPathElement>(null),back=useRef<SVGPathElement>(null),rim=useRef<SVGPathElement>(null),stream=useRef<SVGPathElement>(null),plume=useRef<SVGPathElement>(null),foam=useRef<SVGEllipseElement>(null),glints=useRef<SVGGElement>(null),drops=useRef<SVGGElement>(null),bubbles=useRef<SVGGElement>(null)
 useEffect(()=>{want.current={x0,x1,bottom,level,flow,snap};paint.current?.()})
 useEffect(()=>{
  const still=calm(),h=new Float32Array(N),v=new Float32Array(N),drop:Drop[]=Array.from({length:DROPS},()=>({on:false,x:0,y:0,vx:0,vy:0,r:1})),bub:Drop[]=Array.from({length:BUBBLES},()=>({on:false,x:0,y:0,vx:0,vy:0,r:1}))
  let shown=want.current.level,t=0,head=0,headV=0,tail=0,tailV=0,open=false,rate=0,hit=0,raf=0,last=0,due=0
  const col=(x:number)=>{const {x0,x1}=want.current;return Math.max(0,Math.min(N-1,Math.round((x-x0)/(x1-x0)*(N-1))))}
  const spawn=(list:Drop[],d:Omit<Drop,'on'>)=>{const free=list.find(k=>!k.on);if(free)Object.assign(free,d,{on:true})}
  const step=(dt:number)=>{const w=want.current,fl=w.flow,depth=w.bottom-shown
   t+=dt
   // the surface follows the number of gallons; a quick change makes it slosh
   if(w.snap&&Math.abs(w.level-shown)>18){shown=w.level;h.fill(0);v.fill(0);for(const d of [...drop,...bub])d.on=false}
   const move=(w.level-shown)*Math.min(1,dt*16);shown+=move;if(Math.abs(move)>.6)for(let i=0;i<N;i++)v[i]+=move*2.5*Math.sin(Math.PI*(i/(N-1)-.5))*(t%2>1?1:-1)
   for(let i=0;i<N;i++){const l=h[Math.max(0,i-1)],r=h[Math.min(N-1,i+1)];v[i]+=((l+r-2*h[i])*2600-h[i]*26-v[i]*3.4)*dt}
   for(let i=0;i<N;i++)h[i]=Math.max(-9,Math.min(9,h[i]+v[i]*dt))
   // the pour: its front falls when the valve opens, its end falls when the valve closes
   const on=!!fl&&fl.rate>0
   if(on&&!open){head=fl.y;headV=150}if(!on&&open&&fl){tail=fl.y;tailV=150}
   open=on;if(on){rate=fl.rate;tail=fl.y}
   if(fl&&rate>0){const surface=shown-h[col(fl.x)]
    headV+=G*dt;head=Math.min(surface+3,head+headV*dt);if(!on){tailV+=G*dt;tail+=tailV*dt;if(tail>=surface){rate=0;head=fl.y}}
    const lands=rate>0&&head>=surface-2;hit+=((lands?1:0)-hit)*Math.min(1,dt*8)
    if(lands){const c=col(fl.x),fall=Math.min(1,(surface-fl.y)/200),push=(26+rate*.9)*(.45+.55*fall),soft=Math.min(1,depth/14)
     for(let k=-3;k<=3;k++){const i=c+k;if(i>=0&&i<N)v[i]+=(k===0||Math.abs(k)===1?-push*9:push*5)*soft*dt*(.6+.8*Math.random())}
     if(Math.random()<dt*(16+rate*.5)*(.35+fall)){const side=Math.random()<.5?-1:1;spawn(drop,{x:fl.x+side*(3+Math.random()*5),y:surface-1,vx:side*(14+Math.random()*52),vy:-(60+Math.random()*(70+90*fall)),r:1+Math.random()*1.9})}
     if(depth>10&&Math.random()<dt*(14+rate*.35))spawn(bub,{x:fl.x+(Math.random()-.5)*9,y:surface+5,vx:(Math.random()-.5)*34,vy:70+Math.random()*90,r:.9+Math.random()*2.1})}
   }else hit+=(0-hit)*Math.min(1,dt*5)
   for(const d of drop)if(d.on){d.vy+=G*.62*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;const c=col(d.x);if(d.vy>0&&d.y>=shown-h[c]){d.on=false;v[c]-=d.r*16}if(d.x<w.x0+3||d.x>w.x1-3)d.vx*=-.3}
   for(const d of bub)if(d.on){d.vy+=(-46-d.vy)*Math.min(1,dt*3.2);d.vx*=1-1.4*dt;d.x+=(d.vx+9*Math.sin(t*6+d.r*9))*dt;d.y=Math.min(w.bottom-3,d.y+d.vy*dt);d.x=Math.max(w.x0+5,Math.min(w.x1-5,d.x));if(d.y<shown-h[col(d.x)]+2)d.on=false}
  }
  const draw=()=>{const {x0,x1,bottom,flow:fl}=want.current;if(still){shown=want.current.level;t=1;rate=fl?.rate??0;hit=rate>0?1:0;if(fl){tail=fl.y;head=shown+2}}
   const depth=bottom-shown,amp=still?0:Math.min(1,Math.max(0,depth/14)),X=(i:number)=>x0+(x1-x0)*i/(N-1),front:string[]=[],rear:string[]=[]
   if(depth<.4){for(const p of [body,shade,back,rim,plume])p.current?.setAttribute('d','')}
   else{for(let i=0;i<N;i++){const e=Math.sin(Math.PI*i/(N-1)),tilt=Math.min(3.2,depth/3)*e,idle=amp*(.8*Math.sin(i*.31+t*1.7)+.5*Math.sin(i*.17-t*1.15)),y=shown-h[i]*amp-idle
      front.push(`${f1(X(i))} ${f1(y+tilt)}`);const j=N-1-i,ej=Math.sin(Math.PI*j/(N-1));rear.push(`${f1(X(j))} ${f1(shown-(h[Math.max(0,j-2)]*.55+.6*Math.sin(j*.27-t*1.4+2))*amp-Math.min(3.2,depth/3)*ej)}`)}
    const line=front.join(' L '),full=`M ${line} L ${x1} ${bottom} L ${x0} ${bottom} Z`
    body.current?.setAttribute('d',full);shade.current?.setAttribute('d',full);back.current?.setAttribute('d',`M ${line} L ${rear.join(' L ')} Z`);rim.current?.setAttribute('d',`M ${line}`)
    if(fl&&hit>.02){const deep=Math.min(depth-2,(26+rate*.9)*hit),wide=6+mouth(rate)*.7;plume.current?.setAttribute('d',deep>4?`M ${f1(fl.x-4)} ${f1(shown+1)} C ${f1(fl.x-wide)} ${f1(shown+deep*.4)} ${f1(fl.x-wide)} ${f1(shown+deep)} ${f1(fl.x+1.5*Math.sin(t*5))} ${f1(shown+deep)} S ${f1(fl.x+wide)} ${f1(shown+deep*.4)} ${f1(fl.x+4)} ${f1(shown+1)} Z`:'')}else plume.current?.setAttribute('d','')
   }
   if(fl&&rate>0){stream.current?.setAttribute('d',streamPath(fl.x,fl.y,tail,head,mouth(rate),t))}else stream.current?.setAttribute('d','')
   if(foam.current&&fl){const c=col(fl.x);foam.current.setAttribute('cx',f1(fl.x));foam.current.setAttribute('cy',f1(shown-(still?0:h[c]*amp)+1));foam.current.setAttribute('rx',f1((7+mouth(rate||10)*.55+(still?0:Math.sin(t*21)))*hit));foam.current.setAttribute('ry',f1(Math.max(0,2.8*hit)));foam.current.setAttribute('opacity',f1(hit*.75))}
   glints.current?.setAttribute('transform',`translate(${f1(still?0:5*Math.sin(t*.7))} 0)`)
   const dots=(g:SVGGElement|null,list:Drop[])=>{if(!g)return;list.forEach((d,i)=>{const c=g.children[i];if(!d.on){if(c.getAttribute('r')!=='0')c.setAttribute('r','0');return}c.setAttribute('cx',f1(d.x));c.setAttribute('cy',f1(d.y));c.setAttribute('r',f1(d.r))})}
   dots(drops.current,drop);dots(bubbles.current,bub)
  }
  paint.current=still?draw:null;draw();if(still)return()=>{paint.current=null}
  const loop=(now:number)=>{raf=requestAnimationFrame(loop);let dt=Math.min(.05,(now-(last||now))/1000);last=now;due+=dt
   // quiet water needs only half the frames
   const busy=rate>0||hit>.02||Math.abs(want.current.level-shown)>.2;if(!busy&&due<.03)return
   dt=due;due=0;const n=Math.max(1,Math.ceil(dt/.008));for(let k=0;k<n;k++)step(dt/n);draw()}
  raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf)
 },[])
 const w=x1-x0,lit=(a:number)=>x0+w*a
 return <g className={pulse?'acttank-pulse':undefined}>
  <defs>
   <linearGradient id={id+'b'} gradientUnits="userSpaceOnUse" x1="0" y1={level} x2="0" y2={Math.max(level+1,bottom)}><stop offset="0" stopColor="#f2414c"/><stop offset=".35" stopColor="#dc2340"/><stop offset="1" stopColor="#8f0b2a"/></linearGradient>
   <linearGradient id={id+'s'} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#4d0217" stopOpacity=".5"/><stop offset=".13" stopColor="#7a0620" stopOpacity=".12"/><stop offset=".3" stopColor="#ff9a90" stopOpacity=".24"/><stop offset=".55" stopColor="#ff9a90" stopOpacity="0"/><stop offset=".88" stopColor="#6a0520" stopOpacity=".14"/><stop offset="1" stopColor="#4d0217" stopOpacity=".5"/></linearGradient>
   <linearGradient id={id+'k'} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#d93348"/><stop offset=".4" stopColor="#ff9d93"/><stop offset="1" stopColor="#d02a42"/></linearGradient>
   <linearGradient id={id+'p'} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffd2cb" stopOpacity=".75"/><stop offset="1" stopColor="#ff8f86" stopOpacity="0"/></linearGradient>
   <linearGradient id={id+'g'} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffd9d2" stopOpacity=".3"/><stop offset="1" stopColor="#ffd9d2" stopOpacity="0"/></linearGradient>
   <clipPath id={id+'c'}><rect x={x0} y={level+3} width={w} height={Math.max(0,bottom-level-3)}/></clipPath>
   {flow&&<StreamPaint id={id+'w'} x={flow.x} w={mouth(flow.rate||10)}/>}
  </defs>
  <path ref={body} fill={`url(#${id}b)`}/>
  <g clipPath={`url(#${id}c)`}><g ref={glints} fill={`url(#${id}g)`}><path d={`M ${lit(.3)} ${level} h ${w*.1} L ${lit(.27)} ${level+120} h ${-w*.16} Z`}/><path d={`M ${lit(.62)} ${level} h ${w*.06} L ${lit(.6)} ${level+95} h ${-w*.1} Z`}/></g></g>
  <path ref={plume} fill={`url(#${id}p)`}/>
  <g ref={bubbles} fill="#ffe3de" fillOpacity=".45" stroke="#fff" strokeOpacity=".75" strokeWidth=".6">{Array.from({length:BUBBLES},(_,i)=><circle key={i} r="0"/>)}</g>
  <path ref={shade} fill={`url(#${id}s)`}/>
  <path ref={back} fill={`url(#${id}k)`}/><path ref={rim} fill="none" stroke="#ffd0c8" strokeWidth="1.6" strokeLinejoin="round" opacity=".9"/>
  <ellipse ref={foam} rx="0" ry="0" fill="#ffd9d3"/>
  <path ref={stream} fill={`url(#${id}w)`}/>
  <g ref={drops} fill="#e5303f" stroke="#ffb9b0" strokeWidth=".6">{Array.from({length:DROPS},(_,i)=><circle key={i} r="0"/>)}</g>
 </g>
}

/** Punch leaving a pipe at (x, y) and falling out of the picture at y1. */
export function Pour({x,y,y1,rate}:{x:number;y:number;y1:number;rate:number}){
 const id=useId().replace(/[^a-zA-Z0-9]/g,''),path=useRef<SVGPathElement>(null),on=useRef(rate)
 useEffect(()=>{on.current=rate;if(calm())path.current?.setAttribute('d',rate>0?streamPath(x,y,y,y1,mouth(rate),1):'')},[rate,x,y,y1])
 useEffect(()=>{if(calm())return
  let raf=0,last=0,t=0,head=y,hv=150,tail=y1,tv=150,w=mouth(on.current||10)
  const loop=(now:number)=>{raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-(last||now))/1000);last=now;t+=dt
   if(on.current>0){if(tail>y){head=y;hv=150}w=mouth(on.current);tail=y;tv=150;hv+=G*dt;head=Math.min(y1,head+hv*dt)}else if(tail<y1){tv+=G*dt;tail=Math.min(y1,tail+tv*dt)}else{path.current?.setAttribute('d','');return}
   path.current?.setAttribute('d',streamPath(x,y,tail,head,w,t))}
  raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf)},[x,y,y1])
 return <g><defs><StreamPaint id={id+'w'} x={x} w={mouth(rate||10)}/><linearGradient id={id+'f'} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y1}><stop offset=".6" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient><mask id={id+'m'} maskUnits="userSpaceOnUse" x={x-20} y={y-2} width="40" height={y1-y+4}><rect x={x-20} y={y-2} width="40" height={y1-y+4} fill={`url(#${id}f)`}/></mask></defs><g mask={`url(#${id}m)`}><path ref={path} fill={`url(#${id}w)`}/></g></g>
}
/** The glass in front of the punch: a soft light streak on each side. */
export function Glass({x0,x1,top,bottom}:{x0:number;x1:number;top:number;bottom:number}){
 return <g pointerEvents="none" fill="#fff"><rect x={x0+9} y={top+12} width="7" height={bottom-top-26} rx="3.5" opacity=".38"/><rect x={x0+20} y={top+16} width="2.5" height={bottom-top-60} rx="1.2" opacity=".26"/><rect x={x1-13} y={top+22} width="4" height={bottom-top-50} rx="2" opacity=".2"/></g>
}
/** Punch inside a clear pipe while its valve is open: d is the middle of the pipe. */
export function PipeFlow({d,on,width=10}:{d:string;on:boolean;width?:number}){
 return <g className={`punch-pipe ${on?'punch-pipe-on':''}`} fill="none" strokeLinejoin="round"><path d={d} stroke="#c81f3a" strokeWidth={width}/><path d={d} stroke="#ff8b80" strokeWidth={width*.34} opacity=".75" transform={`translate(${-width*.12} ${-width*.16})`}/><path className="punch-pipe-glint" d={d} stroke="#ffe3de" strokeWidth={width*.2} transform={`translate(${-width*.12} ${-width*.16})`}/></g>
}
