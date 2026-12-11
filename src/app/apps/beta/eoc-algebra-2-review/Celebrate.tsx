'use client'
/** Small treats: the CORRECT stamp and the geometric burst. Decorative only: aria-hidden, pointer-events none,
 *  never replayed on restore, skipped entirely with reduced motion. Grades never depend on them. */

const palette=['#e63946','#f4a261','#e9c46a','#2a9d8f','#457b9d','#8e44ad','#ff6fb5','#20c997','#ffb703','#3a86ff']
const shapes=['circle','square','triangle','hexagon','diamond','star'] as const
const MAX_LIVE=90
let live=0

export function reducedMotion(){return typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}

function shapeSvg(kind:typeof shapes[number],color:string){
 const p=kind==='circle'?`<circle cx="12" cy="12" r="10"/>`
  :kind==='square'?`<rect x="3" y="3" width="18" height="18" rx="2"/>`
  :kind==='triangle'?`<path d="M12 2L22 20H2Z"/>`
  :kind==='hexagon'?`<path d="M7 2H17L22 12L17 22H7L2 12Z"/>`
  :kind==='diamond'?`<path d="M12 1L22 12L12 23L2 12Z"/>`
  :`<path d="M12 1l3.2 7 7.6.8-5.7 5.1 1.7 7.5L12 17.5 5.2 21.4l1.7-7.5L1.2 8.8l7.6-.8Z"/>`
 return `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="${color}" stroke="rgba(0,0,0,.25)" stroke-width="1">${p}</svg>`
}

/** Colorful geometric shapes pop out of an element and fly off the screen under gravity. */
export function geometricBurst(origin:Element|null,count=26){
 if(!origin||reducedMotion()||typeof document==='undefined')return
 const box=origin.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2
 let layer=document.getElementById('eoc-burst-layer')
 if(!layer){layer=document.createElement('div');layer.id='eoc-burst-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer)}
 const H=window.innerHeight,scale=Math.max(0.7,Math.min(1.4,window.innerWidth/1100))
 for(let i=0;i<count&&live<MAX_LIVE;i++){
  const el=document.createElement('div'),size=10+Math.random()*18,kind=shapes[i%shapes.length]
  el.className='eoc-shard';el.style.width=el.style.height=`${size}px`;el.style.left=`${cx-size/2}px`;el.style.top=`${cy-size/2}px`
  el.innerHTML=shapeSvg(kind,palette[Math.floor(Math.random()*palette.length)])
  layer.append(el);live++
  const angle=(-160+Math.random()*140)*Math.PI/180,speed=(380+Math.random()*520)*scale,vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed,g=1500*scale,spin=(Math.random()<.5?-1:1)*(360+Math.random()*720)
  // Time until it falls below the bottom edge: solve cy + vy t + g t²/2 = H + 60.
  const T=Math.min(3.2,(-vy+Math.sqrt(vy*vy+2*g*(H+60-cy)))/g),frames=[]
  for(let s=0;s<=14;s++){const t=T*s/14;frames.push({transform:`translate(${vx*t}px, ${vy*t+g*t*t/2}px) rotate(${spin*t}deg) scale(${s===0?0.3:1})`,opacity:s>11?0.85:1})}
  const anim=el.animate(frames,{duration:T*1000,easing:'linear',fill:'forwards'})
  const done=()=>{el.remove();live=Math.max(0,live-1)}
  anim.onfinish=done;anim.oncancel=done
 }
}

/** Rubber-stamp “CORRECT” across the answer area. Remounting (new key) replays it once. */
export function CorrectStamp({label='CORRECT'}:{label?:string}){
 return <div className={`eoc-stamp ${reducedMotion()?'eoc-stamp-still':''}`} aria-hidden="true">
  <svg viewBox="0 0 360 120" preserveAspectRatio="xMidYMid meet">
   <defs>
    <filter id="eoc-ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.55" result="holes"/><feComposite in="SourceGraphic" in2="holes" operator="in"/></filter>
   </defs>
   <g filter="url(#eoc-ink)" fill="none" stroke="#16713e">
    <rect x="10" y="10" width="340" height="100" rx="14" strokeWidth="8"/>
    <rect x="22" y="22" width="316" height="76" rx="8" strokeWidth="2.5"/>
    <text x="180" y="78" textAnchor="middle" fill="#16713e" stroke="none" fontFamily="'Arial Black','Helvetica Neue',Arial,sans-serif" fontWeight="900" fontSize="52" letterSpacing="6">{label}</text>
   </g>
  </svg>
 </div>
}
