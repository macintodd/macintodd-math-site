// Anonymous speed-round leaderboard in the Card Clash Firebase project (card-clash-ccb27).
// Only a random color/icon badge, class hour, widget (section k, h, r or s), points, best streak and times are sent: no names (SOPPA).
// Rules: docs/apcalc-survey.rules.json (the combined rules deployed to that database) → a2LessonBoard. Browser tests can set window.__a2BoardMock.
export type BoardEntry={uid:string;color:string;icon:string;hour:string;section:string;points:number;best:number;status:'live'|'done';startedAt:number;updatedAt:number;finishedAt?:number}
export type BoardBackend={uid:string;save:(id:string,entry:BoardEntry)=>Promise<void>;watch:(listener:(entries:Record<string,BoardEntry>)=>void)=>()=>void;now:()=>number}
export const badgeColors=[{name:'Red',hex:'#d1373b'},{name:'Orange',hex:'#e07b1c'},{name:'Gold',hex:'#c9a300'},{name:'Lime',hex:'#7cb518'},{name:'Green',hex:'#1f8a4c'},{name:'Teal',hex:'#13908f'},{name:'Sky',hex:'#2f8fd8'},{name:'Blue',hex:'#2b4fc7'},{name:'Purple',hex:'#7a3fb0'},{name:'Pink',hex:'#d6458f'},{name:'Brown',hex:'#8a5a2b'},{name:'Gray',hex:'#5f6b76'}] as const
export const badgeIcons=[{name:'Star',glyph:'★'},{name:'Heart',glyph:'♥'},{name:'Diamond',glyph:'◆'},{name:'Club',glyph:'♣'},{name:'Spade',glyph:'♠'},{name:'Sun',glyph:'☀'},{name:'Moon',glyph:'☾'},{name:'Lightning',glyph:'ϟ'},{name:'Flower',glyph:'✿'},{name:'Note',glyph:'♪'}] as const
export type Badge={color:string;icon:string}
export function randomBadge(rng=Math.random):Badge{return {color:badgeColors[Math.floor(rng()*badgeColors.length)].name,icon:badgeIcons[Math.floor(rng()*badgeIcons.length)].name}}
export const badgeHex=(color:string)=>badgeColors.find(c=>c.name===color)?.hex??'#5f6b76'
export const badgeGlyph=(icon:string)=>icon==='Bolt'?'ϟ':badgeIcons.find(i=>i.name===icon)?.glyph??'★'
/** Board labels: 1–4 are the four lesson widgets; a is the earlier combined Section 3 (and the fallback before the r/s rules are published). */
export const sectionLabels:Record<string,string>={k:'1 · Vertical',h:'2 · Horizontal',r:'3 · Reflections',s:'4 · Stretches',a:'3–4 · a'}
/** Rules published before December 2026 accept only k, h and a. */
export const legacySection=(section:string)=>section==='r'||section==='s'?'a':section
export const LIVE_STALE_MS=2*60*1000,DONE_SHOWN_MS=20*60*1000
/** Current board: live rows (updated within 2 minutes) and finished rows for 20 minutes, highest points first, then best streak. */
export function currentRows(entries:Record<string,BoardEntry>,now:number){
 return Object.entries(entries).map(([id,e])=>({id,...e,live:e.status==='live'&&now-e.updatedAt<LIVE_STALE_MS})).filter(e=>e.live||now-(e.finishedAt??e.updatedAt)<DONE_SHOWN_MS).sort((a,b)=>b.points-a.points||b.best-a.best||a.updatedAt-b.updatedAt)
}
export function allTimeRecords(entries:Record<string,BoardEntry>,by:'points'|'best',count=5){return Object.entries(entries).map(([id,e])=>({id,...e})).sort((a,b)=>b[by]-a[by]||a.updatedAt-b.updatedAt).slice(0,count)}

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
   watch:(listener:(entries:Record<string,BoardEntry>)=>void)=>db.onValue(db.ref(database,'a2LessonBoard'),(s:{val:()=>Record<string,BoardEntry>|null})=>listener(s.val()??{}))}
 })()
 pending.catch(()=>{pending=null})
 return pending
}
