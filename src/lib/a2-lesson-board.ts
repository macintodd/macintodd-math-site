// Anonymous speed-round leaderboard in the Card Clash Firebase project (card-clash-ccb27).
// Only a random color/icon badge (unique within a class period via a2LessonBadges), class hour, widget (section k, h, r, s, c Sprint, v Speed Review t Tower Climb or p Tower Climb · AP Precalc), points, best streak and times are sent: no names (SOPPA).
// Rules: docs/apcalc-survey.rules.json (the combined rules deployed to that database) → a2LessonBoard. Browser tests can set window.__a2BoardMock.
export type BoardEntry={uid:string;color:string;icon:string;hour:string;section:string;points:number;best:number;status:'live'|'done';startedAt:number;updatedAt:number;finishedAt?:number}
export type BoardBackend={uid:string;save:(id:string,entry:BoardEntry)=>Promise<void>;remove?:(id:string)=>Promise<void>;reserveBadge?:(day:string,hour:string)=>Promise<Badge>;watch:(listener:(entries:Record<string,BoardEntry>)=>void)=>()=>void;now:()=>number}
export const badgeColors=[{name:'Red',hex:'#d1373b'},{name:'Orange',hex:'#e07b1c'},{name:'Gold',hex:'#c9a300'},{name:'Lime',hex:'#7cb518'},{name:'Green',hex:'#1f8a4c'},{name:'Teal',hex:'#13908f'},{name:'Sky',hex:'#2f8fd8'},{name:'Blue',hex:'#2b4fc7'},{name:'Purple',hex:'#7a3fb0'},{name:'Pink',hex:'#d6458f'},{name:'Brown',hex:'#8a5a2b'},{name:'Gray',hex:'#5f6b76'}] as const
/** Icons handed out (December 2026): flowers, animals, space, ocean, weather, gems, trees and music. Hand-drawn in BadgeMark.tsx. */
export const badgeIcons=['Star','Moon','Sun','Lightning','Flower','Note','Tulip','Clover','Fox','Owl','Bee','Butterfly','Rocket','Planet','Comet','Fish','Whale','Shell','Wave','Cloud','Rainbow','Snowflake','Gem','Crystal','Pine','Oak','Palm','Leaf'] as const
/** Icons on older leaderboard entries that are no longer handed out (card suits; Bolt is drawn as Lightning). */
export const legacyBadgeIcons=['Heart','Diamond','Club','Spade','Bolt'] as const
export type Badge={color:string;icon:string}
export const badgeKey=(b:Badge)=>`${b.color}-${b.icon}`
export function parseBadgeKey(key:string):Badge|null{const [color,icon]=key.split('-');return badgeColors.some(c=>c.name===color)&&badgeIcons.some(i=>i===icon)?{color,icon}:null}
export const allBadges:Badge[]=badgeColors.flatMap(c=>badgeIcons.map(icon=>({color:c.name,icon})))
/** A random badge that nobody in this class period has yet (any badge if, impossibly, all are taken). */
export function pickFreeBadge(taken:Set<string>,rng=Math.random):Badge{const free=allBadges.filter(b=>!taken.has(badgeKey(b))),pool=free.length?free:allBadges;return pool[Math.floor(rng()*pool.length)]}
export function randomBadge(rng=Math.random):Badge{return pickFreeBadge(new Set(),rng)}
export const badgeHex=(color:string)=>badgeColors.find(c=>c.name===color)?.hex??'#5f6b76'
export const ordinalHour=(hour:string)=>{const n=Number(hour);return Number.isFinite(n)&&n>0?`${n}${n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th'}`:hour}
/** The school year starts August 1 (local time). */
export function schoolYearStart(now:number){const d=new Date(now),y=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return new Date(y,7,1).getTime()}
export function schoolYearLabel(now:number){const y=new Date(schoolYearStart(now)).getFullYear();return `${y}–${String(y+1).slice(2)}`}
/** Board labels: 1–4 are the four lesson widgets; a is the earlier combined Section 3 (and the fallback before the r/s rules are published). */
export const sectionLabels:Record<string,string>={k:'1 · Vertical',h:'2 · Horizontal',r:'3 · Reflections',s:'4 · Stretches',c:'Sprint',v:'Speed Review',t:'Tower Climb',p:'Tower Climb · AP Precalc',a:'3–4 · a'}
/** Rules published before December 2026 accept only k, h and a. */
export const legacySection=(section:string)=>section==='r'||section==='s'?'a':section
export const LIVE_STALE_MS=2*60*1000,DONE_SHOWN_MS=20*60*1000
/** Current board: live rows (updated within 2 minutes) and finished rows for 20 minutes, highest points first, then best streak. */
export function currentRows(entries:Record<string,BoardEntry>,now:number){
 return Object.entries(entries).map(([id,e])=>({id,...e,live:e.status==='live'&&now-e.updatedAt<LIVE_STALE_MS})).filter(e=>e.live||now-(e.finishedAt??e.updatedAt)<DONE_SHOWN_MS).sort((a,b)=>b.points-a.points||b.best-a.best||a.updatedAt-b.updatedAt)
}
export function allTimeRecords(entries:Record<string,BoardEntry>,by:'points'|'best',count=5,since=0){return Object.entries(entries).map(([id,e])=>({id,...e})).filter(e=>(e.startedAt??0)>=since).sort((a,b)=>b[by]-a[by]||a.updatedAt-b.updatedAt).slice(0,count)}

type FirebaseWindow=Window&{__a2BoardMock?:BoardBackend}
let pending:Promise<BoardBackend>|null=null
/** Connect once per page with anonymous sign-in, the same way Card Clash does. */
export function connectBoard():Promise<BoardBackend>{
 const mock=(window as FirebaseWindow).__a2BoardMock;if(mock)return Promise.resolve(mock)
 pending??=(async()=>{
  const base='https://www.gstatic.com/firebasejs/13.3.0/',configUrl='/cardclash/js/firebase-config.js'
  const [app,auth,db,config]=await Promise.all([import(/* webpackIgnore: true */ base+'firebase-app.js'),import(/* webpackIgnore: true */ base+'firebase-auth.js'),import(/* webpackIgnore: true */ base+'firebase-database.js'),import(/* webpackIgnore: true */ configUrl)])
  const instance=app.initializeApp(config.firebaseConfig,'a2-lesson-board'),a=auth.getAuth(instance)
  await auth.setPersistence(a,auth.browserSessionPersistence)
  if(!a.currentUser)await auth.signInAnonymously(a)
  const database=db.getDatabase(instance);let offset=0
  db.onValue(db.ref(database,'.info/serverTimeOffset'),(s:{val:()=>number|null})=>{offset=s.val()||0})
  return {uid:a.currentUser.uid,now:()=>Date.now()+offset,
   save:(id:string,entry:BoardEntry)=>db.set(db.ref(database,`a2LessonBoard/${id}`),entry),
   // Speed Review removes a paused round's own row when the round ends (rules allow the owner to delete)
   remove:(id:string)=>db.remove(db.ref(database,`a2LessonBoard/${id}`)),
   // One badge per student per class period: a create-only path a2LessonBadges/{day}/{hour}/{Color-Icon}. A student who already holds one today keeps it.
   reserveBadge:async(day:string,hour:string)=>{
    const path=`a2LessonBadges/${day}/${hour}`,held=(await db.get(db.ref(database,path))).val() as Record<string,{uid:string}>|null??{}
    const mine=Object.entries(held).find(([,r])=>r?.uid===a.currentUser.uid),own=mine&&parseBadgeKey(mine[0]);if(own)return own
    const taken=new Set(Object.keys(held))
    for(let i=0;i<6;i++){const b=pickFreeBadge(taken);try{await db.set(db.ref(database,`${path}/${badgeKey(b)}`),{uid:a.currentUser.uid,at:db.serverTimestamp()});return b}catch{taken.add(badgeKey(b))}}
    throw Error('No badge could be reserved')
   },
   watch:(listener:(entries:Record<string,BoardEntry>)=>void)=>db.onValue(db.ref(database,'a2LessonBoard'),(s:{val:()=>Record<string,BoardEntry>|null})=>listener(s.val()??{}))}
 })()
 pending.catch(()=>{pending=null})
 return pending
}
