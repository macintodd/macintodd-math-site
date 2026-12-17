/** Shared marks for the PreACT "March Madness" review widgets (Skills 1–5 first; later groups of five reuse them).
 *  Decorative SVGs only: aria-hidden, no state. Stars match the EOC Algebra 2 review: three blue in a row → one big gold. */

export function BlueStar({on,pop=false}:{on:boolean;pop?:boolean}){
 return <svg className={`act-blue ${on?'act-blue-on':''} ${pop?'act-pop':''}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8L15 8.4L22.2 9.2L16.8 14L18.3 21.2L12 17.6L5.7 21.2L7.2 14L1.8 9.2L9 8.4Z"/></svg>
}

export function GoldStar({n,pop=false}:{n?:number|string;pop?:boolean}){
 return <svg className={`act-gold ${pop?'act-pop':''}`} viewBox="0 0 60 58" aria-hidden="true"><path d="M30 2L38.2 19.6L57.4 21.9L43.2 35.1L47 54.1L30 44.6L13 54.1L16.8 35.1L2.6 21.9L21.8 19.6Z" fill="#f6c343" stroke="#8a5a00" strokeWidth="2.4" strokeLinejoin="round"/><path d="M30 7L36.5 21.5L52 23.4" fill="none" stroke="#fff6c9" strokeWidth="2.4" strokeLinecap="round" opacity=".8"/>{n!==undefined&&<text x="30" y="38" textAnchor="middle">{n}</text>}</svg>
}

/** Hand-drawn basketball: orange ball with slightly wobbly seams. */
export function Basketball({className='act-ball'}:{className?:string}){
 return <svg className={className} viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5" fill="#e8742a" stroke="#4a2410" strokeWidth="2.2"/><path d="M3 19.5C13 20.6 27 19.2 37 20.4M20.4 2.6C19.2 13 20.9 27 19.6 37.4M8 7.5C13.5 13 13.8 27 8.2 32.6M32 7.4C26.6 13.2 26.2 27.2 31.8 32.5" fill="none" stroke="#4a2410" strokeWidth="1.8" strokeLinecap="round"/><path d="M11 9.5C13 7.8 15.5 6.8 18 6.4" fill="none" stroke="#ffd0a8" strokeWidth="2" strokeLinecap="round" opacity=".8"/></svg>
}
