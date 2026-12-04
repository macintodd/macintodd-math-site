import {badgeHex,type Badge} from '@/lib/a2-lesson-board'

// Hand-drawn badge icons (32 × 32). Each shape is inked in the badge color over a pale wash, then traced
// a second time slightly offset, like the double-drawn pencil edges used across the site.
const c=(x:number,y:number,r:number)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`
const e=(x:number,y:number,rx:number,ry:number,deg=0)=>{const t=deg*Math.PI/180,dx=rx*Math.cos(t),dy=rx*Math.sin(t),f=(n:number)=>+n.toFixed(2);return `M${f(x-dx)} ${f(y-dy)}a${rx} ${ry} ${deg} 1 0 ${f(2*dx)} ${f(2*dy)}a${rx} ${ry} ${deg} 1 0 ${f(-2*dx)} ${f(-2*dy)}`}
type Part=[d:string,filled?:boolean]
const petals=(n:number,r:number,rx:number,ry:number)=>Array.from({length:n},(_,i)=>{const a=i*360/n,t=(a-90)*Math.PI/180;return [e(16+r*Math.cos(t),16+r*Math.sin(t),ry,rx,a+90),true] as Part})
const rays=Array.from({length:8},(_,i)=>{const t=i*Math.PI/4,f=(n:number)=>+n.toFixed(2);return `M${f(16+10*Math.cos(t))} ${f(16+10*Math.sin(t))}L${f(16+13.5*Math.cos(t))} ${f(16+13.5*Math.sin(t))}`}).join('')
export const badgeArt:Record<string,Part[]>={
 Star:[['M16 3.5l3.7 7.8 8.5.9-6.4 5.8 1.9 8.5L16 22.2l-7.7 4.3 1.9-8.5-6.4-5.8 8.5-.9z',true]],
 Moon:[['M20.5 4.2A12 12 0 1 0 27.6 22 10 10 0 0 1 20.5 4.2z',true],[c(12,15,1.1)]],
 Sun:[[c(16,16,6.2),true],[rays]],
 Lightning:[['M18.5 3 7.5 18.2h8.1L13.4 29l11.1-16.1h-8z',true]],
 Bolt:[['M18.5 3 7.5 18.2h8.1L13.4 29l11.1-16.1h-8z',true]],
 Flower:[...petals(6,7.4,3.4,5.2),[c(16,16,3.6),true]],
 Note:[[e(10.5,24,4.4,3.3,-20),true],['M14.6 22.6V4.5q6.5 1.8 8.2 7.8-2.6-2.6-8.2-2.9']],
 Tulip:[['M9.5 7.5l3.6 4.2L16 5.5l2.9 6.2 3.6-4.2V15a6.5 6.5 0 0 1-13 0z',true],['M16 21.5V30M16 26.5q-5.5-.5-7-5.5 5 .2 7 4']],
 Clover:[[c(16,9.8,4.5),true],[c(10.2,17.2,4.5),true],[c(21.8,17.2,4.5),true],['M16 18q.8 6.5 5 11']],
 Fox:[['M5.5 5.5l5.5 6.3h10l5.5-6.3v10.8L16 27.5 5.5 16.3z',true],[c(12,16.5,1.1)],[c(20,16.5,1.1)],['M14.6 22.2h2.8L16 23.8z']],
 Owl:[['M8 10.5q.3-5.2 4-6.3l4 3 4-3q3.7 1.1 4 6.3v9.5q0 8.5-8 8.5t-8-8.5z',true],[c(12.5,13.5,3)],[c(19.5,13.5,3)],[c(12.5,13.5,.9)],[c(19.5,13.5,.9)],['M15 17.8l1 2 1-2z']],
 Bee:[[e(12.2,10.5,3.2,4.6,-25),true],[e(18.8,10,3.2,4.6,25),true],[e(16,19.5,9,5.6),true],['M13 14.2v10.6M17.5 14v11M25 19.5h3.5'],[c(9.5,18.5,.9)]],
 Butterfly:[['M16 15.5C12.5 6 4 4.5 4 10.5s6 6.8 12 5zM16 15.5c3.5-9.5 12-11 12-5s-6 6.8-12 5zM16 16.5c-4.5 1.5-8.5 4-7.5 8.3s5.5 0 7.5-8.3zM16 16.5c4.5 1.5 8.5 4 7.5 8.3s-5.5 0-7.5-8.3z',true],['M16 9.5v15M16 9.5l-3-4.5M16 9.5l3-4.5']],
 Rocket:[['M16 3c5 4.2 6.2 10.2 5 17h-10c-1.2-6.8 0-12.8 5-17z',true],[c(16,12,2.5)],['M11.2 15.5 7 21v4l4.3-3M20.8 15.5 25 21v4l-4.3-3M13 21.5l3 7 3-7']],
 Planet:[[c(16,16,7.4),true],[e(16,16,13.5,4.2,-20)]],
 Comet:[[c(21.5,10.5,4.6),true],['M18 14 5.5 26.5M19.6 15.8 9.5 28M16.4 12 4 22']],
 Fish:[['M4 16c5-7.5 14-8.5 20 0-6 8.5-15 7.5-20 0z',true],['M24 16l5-5.5v11z',true],[c(10,14.2,1.1)]],
 Whale:[['M3.5 16.5q1 9 13 9t12.5-9.5q-3.8 2.5-8 1.3-3-6.3-10-6.3t-7.5 5.5z',true],['M12.5 9q0-3.6-3-4.8M12.5 9q.2-3.6 3.2-4.6'],[c(8.5,17.5,1)]],
 Shell:[['M16 27.5 4.8 14.2Q6.8 4.6 16 4t11.2 10.2z',true],['M16 27.5 10.4 6.6M16 27.5V4M16 27.5l5.6-20.9M16 27.5 6.6 10.6M16 27.5l9.4-16.9']],
 Wave:[['M3 25c3-10.5 9-17 17-15.2 5 1.1 6.8 6.2 3.8 8.8-2.3 2-6 .8-6-2.2 0-2.2 3-3 4-1',true],['M3 28.5c4-2.2 7-2.2 9 0s7 2.2 9 0 7-2.2 9 0']],
 Cloud:[['M9.5 24.5h14.5a5.2 5.2 0 0 0 .2-10.4 7.2 7.2 0 0 0-13.6-1.8 6.1 6.1 0 0 0-1.1 12.2z',true]],
 Rainbow:[['M3.5 24.5a12.5 12.5 0 0 1 25 0M7.7 24.5a8.3 8.3 0 0 1 16.6 0M11.9 24.5a4.1 4.1 0 0 1 8.2 0']],
 Snowflake:[['M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13M12.6 5.3 16 8.4l3.4-3.1M12.6 26.7 16 23.6l3.4 3.1M5 13.6l4.4-1.3L8.4 7.8M27 18.4l-4.4 1.3 1 4.5M5 18.4l4.4 1.3-1 4.5M27 13.6l-4.4-1.3 1-4.5']],
 Gem:[['M8.5 5h15l5.5 7.2L16 28.5 3 12.2z',true],['M3 12.2h26M12.2 5l-2.4 7.2L16 28.5l6.2-16.3L19.8 5']],
 Crystal:[['M16 2.5l6.2 7v13.5L16 29.5l-6.2-6.5V9.5z',true],['M9.8 9.5 16 12.6l6.2-3.1M16 12.6v16.9']],
 Pine:[['M16 3l7.2 9h-4l6.3 8h-5l6 7H5.5l6-7h-5l6.3-8h-4z',true],['M16 27v3.5']],
 Oak:[['M16 4.2c-4.8 0-8 3-8 6.1-3.2 1-5 4-4.1 7.1s4.2 4.1 7.1 4.1h10c3.2 0 6-2.1 6-5.3s-2-5-4-6c0-3.2-2.8-6-7-6z',true],['M14 21.5v8h4v-8M16 21.5l-3-3.2M16 21.5l3-4.2']],
 Palm:[['M17 29.5q-1.6-9-1-16.5'],['M16 13q-6-6.2-12-2 6.4-.6 12 2zM16 13q-2.6-7.4-9-8.2 6.2 2.4 9 8.2zM16 13q6-6.2 12-2-6.4-.6-12 2zM16 13q2.6-7.4 9-8.2-6.2 2.4-9 8.2z',true],[c(14.2,15.5,1.5),true],[c(17.8,15.4,1.5),true]],
 Leaf:[['M5.5 26.5C5.5 12.5 13.5 5 27 5c0 13.5-7.5 21.5-21.5 21.5z',true],['M5.5 26.5 20 12M12.5 19.5l-.3-5M16.5 15.5l4.6.4']],
 Heart:[['M16 27.5S4 19.8 4 11.8C4 7.5 7 5 10.3 5 13 5 15 6.8 16 9c1-2.2 3-4 5.7-4C25 5 28 7.5 28 11.8c0 8-12 15.7-12 15.7z',true]],
 Diamond:[['M16 3.5 26 16 16 28.5 6 16z',true]],
 Club:[[c(16,10,4.8),true],[c(9.8,18,4.8),true],[c(22.2,18,4.8),true],['M16 16.5q0 7-3 11.5h6q-3-4.5-3-11.5z',true]],
 Spade:[['M16 4S4.5 12.5 4.5 18.5c0 3.4 2.6 5.5 5.4 5.5 2.4 0 4.6-1.4 6.1-3.4 1.5 2 3.7 3.4 6.1 3.4 2.8 0 5.4-2.1 5.4-5.5C27.5 12.5 16 4 16 4z',true],['M16 21q0 4.5-3 7.5h6q-3-3-3-7.5z',true]],
}

export function BadgeIcon({icon,className='a2l-badge-icon'}:{icon:string;className?:string}){
 const parts=badgeArt[icon]??badgeArt.Star
 return <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  {parts.map(([d,filled],i)=><path key={i} d={d} className={filled?'a2l-ink a2l-wash':'a2l-ink'}/>)}
  <g className="a2l-retrace" transform="translate(.7 -.5) rotate(1.6 16 16)">{parts.map(([d],i)=><path key={i} d={d}/>)}</g>
 </svg>
}

/** Wobbly double-drawn outline that stretches to the chip. */
function ChipEdge(){return <svg className="a2l-badge-edge" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M14 3Q60 1 104 3.5T187 3.2Q198 5 197.5 20T186 37Q140 39 96 36.6T13 37.5Q2.5 35 2.6 20T14 3z"/><path d="M12 5Q58 2.5 102 4.6T189 5Q196.6 8 196 21T184 35.5Q132 37.6 92 35.4T15 35.8Q4.6 33 4.2 19.5T12 5z" opacity=".45"/></svg>}

/** A student's leaderboard badge, e.g. Sky Tulip. Names stay in English (they match the leaderboard). */
export default function BadgeMark({badge,suffix}:{badge:Badge;suffix?:string}){
 return <span className="a2l-badge" style={{['--badge' as string]:badgeHex(badge.color)}} data-no-translate>
  <ChipEdge/><BadgeIcon icon={badge.icon}/><span className="a2l-badge-name">{`${badge.color} ${badge.icon==='Bolt'?'Lightning':badge.icon}`}</span>{suffix?<span className="a2l-badge-suffix">{suffix}</span>:null}
 </span>
}
