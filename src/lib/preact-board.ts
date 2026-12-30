// Live PreACT scoreboard (teacher request, December 28, 2026), in the Card Clash Firebase project (card-clash-ccb27).
// For now the board shows the name the student types on the start screen (teacher decision: first name + last initial
// only, class hour, scores). Anonymous Firebase sign-in, the same way Speed Review and Card Clash connect: there is
// no Google account sign-in. Rules: docs/apcalc-survey.rules.json → preactBoard (the teacher publishes them).
// Browser tests can set window.__preactBoardMock.
import type {SkillEntry} from './act-skills.ts'
export type PreactBoardEntry={uid:string;name:string;hour:string;correct:number;seconds:number;points:number;made:number;day:string;updatedAt:number}
export type ProgressEntry={uid:string;gold:number;of:number;correct:number;seconds:number;points:number;made:number;day:string;updatedAt:number}
export type PreactBoardBackend={uid:string;save:(widget:string,id:string,entry:PreactBoardEntry)=>Promise<void>;saveProgress?:(code:string,widget:string,session:string,entry:ProgressEntry)=>Promise<void>;saveSkills?:(code:string,widget:string,session:string,entry:SkillEntry)=>Promise<void>;watch:(widget:string,listener:(entries:Record<string,PreactBoardEntry>)=>void)=>()=>void;now:()=>number}
export type BoardRow={key:string;name:string;hour:string;value:number;detail:number;mine:boolean}

/** "Maria Lopez" → "Maria L." (letters, digits, spaces, . ' - only; at most 24 characters). */
export function boardName(first:string,last:string){
 const clean=(v:string)=>v.replace(/[^\p{L}\p{N} .'-]/gu,'').trim()
 const f=clean(first).slice(0,18),l=clean(last).charAt(0).toUpperCase()
 return (l?`${f} ${l}.`:f).slice(0,24)
}
/** Central-time calendar day, e.g. 2026-12-28. */
export function boardDay(now:number){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now))}
const person=(e:PreactBoardEntry)=>`${e.hour}|${e.name.toLowerCase()}`
/** Top rows for one board. One row per name + class hour (their best session); highest first, ties by the second number. */
export function boardRows(entries:Record<string,PreactBoardEntry>,by:'math'|'shooting',opts:{day?:string;mine?:string;count?:number}={}):BoardRow[]{
 const best=new Map<string,BoardRow>()
 for(const e of Object.values(entries)){
  if(!e||typeof e.name!=='string'||!e.name.trim()||(opts.day&&e.day!==opts.day))continue
  const value=by==='math'?e.seconds:e.points,detail=by==='math'?e.correct:e.made
  if(value<=0&&detail<=0)continue
  const key=person(e),old=best.get(key),row={key,name:e.name,hour:e.hour,value,detail,mine:opts.mine===key}
  if(!old||value>old.value||(value===old.value&&detail>old.detail))best.set(key,{...row,mine:old?.mine||row.mine})
 }
 return [...best.values()].sort((a,b)=>b.value-a.value||b.detail-a.detail||a.name.localeCompare(b.name)).slice(0,opts.count??10)
}
export const personKey=(name:string,hour:string)=>`${hour}|${name.toLowerCase()}`

type BoardWindow=Window&{__preactBoardMock?:PreactBoardBackend}
let pending:Promise<PreactBoardBackend>|null=null
export function connectPreactBoard():Promise<PreactBoardBackend>{
 const mock=(window as BoardWindow).__preactBoardMock;if(mock)return Promise.resolve(mock)
 pending??=(async()=>{
  const base='https://www.gstatic.com/firebasejs/13.3.0/',configUrl='/cardclash/js/firebase-config.js'
  const [app,auth,db,config]=await Promise.all([import(/* webpackIgnore: true */ base+'firebase-app.js'),import(/* webpackIgnore: true */ base+'firebase-auth.js'),import(/* webpackIgnore: true */ base+'firebase-database.js'),import(/* webpackIgnore: true */ configUrl)])
  const instance=app.getApps().find((x:{name:string})=>x.name==='preact-board')??app.initializeApp(config.firebaseConfig,'preact-board'),a=auth.getAuth(instance)
  await auth.setPersistence(a,auth.browserSessionPersistence)
  if(!a.currentUser)await auth.signInAnonymously(a)
  const database=db.getDatabase(instance);let offset=0
  db.onValue(db.ref(database,'.info/serverTimeOffset'),(s:{val:()=>number|null})=>{offset=s.val()||0})
  return {uid:a.currentUser.uid,now:()=>Date.now()+offset,
   save:(widget:string,id:string,entry:PreactBoardEntry)=>db.set(db.ref(database,`preactBoard/${widget}/${id}`),entry),
   // Per-code scores for the teacher report (progress/<CODE>/<widget>/<session>): teacher-only reads, see act-codes.ts
   saveProgress:(code:string,widget:string,session:string,entry:ProgressEntry)=>db.set(db.ref(database,`progress/${code}/${widget}/${session}`),entry),
   // Tries, misses and hints by problem type (skillStats/<CODE>/<widget>/<session>): teacher-only reads, see act-skills.ts
   saveSkills:(code:string,widget:string,session:string,entry:SkillEntry)=>db.set(db.ref(database,`skillStats/${code}/${widget}/${session}`),entry),
   watch:(widget:string,listener:(entries:Record<string,PreactBoardEntry>)=>void)=>db.onValue(db.ref(database,`preactBoard/${widget}`),(s:{val:()=>Record<string,PreactBoardEntry>|null})=>listener(s.val()??{}),()=>listener({}))}
 })()
 pending.catch(()=>{pending=null})
 return pending
}
