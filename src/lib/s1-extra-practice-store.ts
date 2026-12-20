// 1st Semester Extra Practice: Google sign-in and saving in the Card Clash Firebase project (card-clash-ccb27, Realtime Database).
// Teacher decision, December 17, 2026: this widget is an approved exception to the no-names rule. District students
// (@dps61.net / @dps61.org) are identified by their Google account, and their name, email, sign-in times and per-type
// counts are saved under extraPractice/{term}. Other Google accounts save nothing to Firebase (device only).
// Firebase encrypts the data in transit (HTTPS) and at rest. Rules: docs/apcalc-survey.rules.json → extraPractice,
// extraPracticeTeachers. Browser tests set window.__xpMock instead of the real database.
import {districtEmail,typeCount,xpTerm} from './s1-extra-practice.ts'

export type TypeStat={tries:number;correct:number;helped:number;missed:number;hints:number;dhints:number;run:number;best:number;passedAt?:number;triesToPass?:number}
export type StudentRecord={name:string;email:string;startedAt:number;updatedAt:number;current:number;seed:number;types:Record<string,TypeStat>;finishedAt?:number;reflections?:{confidence:number;difficulty:number}}
export type SessionRecord={start:number;last:number;end?:number}
export type XpUser={uid:string;name:string;email:string;district:boolean}
export type TeacherData={students:Record<string,StudentRecord>;sessions:Record<string,Record<string,SessionRecord>>}
export type XpBackend={
 user:()=>XpUser|null
 signIn:()=>Promise<XpUser>
 signOut:()=>Promise<void>
 now:()=>number
 load:(uid:string)=>Promise<StudentRecord|null>
 /** Saves the whole record. `passed` names a type passed in this save: its passedAt is set by the server clock. */
 save:(uid:string,record:StudentRecord,passed?:number)=>Promise<void>
 startSession:(uid:string)=>Promise<string>
 touchSession:(uid:string,id:string,end?:boolean)=>Promise<void>
 isTeacher:(uid:string)=>Promise<boolean>
 loadAll:()=>Promise<TeacherData>
 deleteAll:()=>Promise<void>
}
export const freshStat=():TypeStat=>({tries:0,correct:0,helped:0,missed:0,hints:0,dhints:0,run:0,best:0})
export const passedCount=(rec:Pick<StudentRecord,'types'>|null,by=Infinity)=>rec?Object.values(rec.types??{}).filter(t=>typeof t.passedAt==='number'&&t.passedAt<=by).length:0
/** The first type not yet passed (types unlock in order), or typeCount + 1 when all are passed. */
export function firstOpen(rec:Pick<StudentRecord,'types'>){for(let n=1;n<=typeCount;n++)if(typeof rec.types?.[n]?.passedAt!=='number')return n;return typeCount+1}

type XpWindow=Window&{__xpMock?:XpBackend}
let pending:Promise<XpBackend>|null=null
const userOf=(u:{uid:string;displayName:string|null;email:string|null;emailVerified:boolean}|null):XpUser|null=>u?{uid:u.uid,name:u.displayName??u.email??'',email:u.email??'',district:u.emailVerified&&districtEmail(u.email)}:null

/** On macintodd.net, sign-in pages are served from our own domain (next.config.ts rewrites /__/auth), so phone browsers
 * that block cross-site storage can finish Google sign-in. Other hosts (previews, localhost) keep firebaseapp.com. */
function ownAuthDomain(){const h=window.location.hostname;return h==='macintodd.net'||h==='www.macintodd.net'?h:null}

/** Connects once per page. Google sign-in lasts only while this tab is open (shared iPads). */
export function connectXp():Promise<XpBackend>{
 const mock=(window as XpWindow).__xpMock;if(mock)return Promise.resolve(mock)
 pending??=(async()=>{
  const base='https://www.gstatic.com/firebasejs/13.3.0/',configUrl='/cardclash/js/firebase-config.js'
  const [app,auth,db,config]=await Promise.all([import(/* webpackIgnore: true */ base+'firebase-app.js'),import(/* webpackIgnore: true */ base+'firebase-auth.js'),import(/* webpackIgnore: true */ base+'firebase-database.js'),import(/* webpackIgnore: true */ configUrl)])
  const instance=app.getApps().find((a:{name:string})=>a.name==='s1-extra-practice')??app.initializeApp({...config.firebaseConfig,authDomain:ownAuthDomain()??config.firebaseConfig.authDomain},'s1-extra-practice'),a=auth.getAuth(instance)
  await auth.setPersistence(a,auth.browserSessionPersistence);await a.authStateReady?.()
  const database=db.getDatabase(instance);let offset=0
  db.onValue(db.ref(database,'.info/serverTimeOffset'),(s:{val:()=>number|null})=>{offset=s.val()||0})
  const root=`extraPractice/${xpTerm}`,ref=(p:string)=>db.ref(database,p)
  return {
   user:()=>userOf(a.currentUser),
   signIn:async()=>{const p=new auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});const r=await auth.signInWithPopup(a,p);return userOf(r.user)!},
   signOut:()=>auth.signOut(a),
   now:()=>Date.now()+offset,
   load:async(uid:string)=>(await db.get(ref(`${root}/students/${uid}`))).val() as StudentRecord|null,
   save:(uid:string,record:StudentRecord,passed?:number)=>{
    const data:Record<string,unknown>={...record,updatedAt:db.serverTimestamp(),types:{...record.types}}
    if(passed){(data.types as Record<string,unknown>)[passed]={...record.types[passed],passedAt:db.serverTimestamp()}}
    return db.set(ref(`${root}/students/${uid}`),data)
   },
   startSession:async(uid:string)=>{const r=db.push(ref(`${root}/sessions/${uid}`));await db.set(r,{start:db.serverTimestamp(),last:db.serverTimestamp()});return r.key as string},
   touchSession:(uid:string,id:string,end=false)=>db.update(ref(`${root}/sessions/${uid}/${id}`),end?{last:db.serverTimestamp(),end:db.serverTimestamp()}:{last:db.serverTimestamp()}),
   isTeacher:async(uid:string)=>{try{return (await db.get(ref(`extraPracticeTeachers/${uid}`))).val()===true}catch{return false}},
   loadAll:async()=>{const [s,t]=await Promise.all([db.get(ref(`${root}/students`)),db.get(ref(`${root}/sessions`))]);return {students:s.val()??{},sessions:t.val()??{}}},
   deleteAll:()=>db.remove(ref(root)),
  }
 })()
 pending.catch(()=>{pending=null})
 return pending
}

/* ---------- teacher report helpers (pure, tested) ---------- */
const csvCell=(v:unknown)=>{const s=String(v??'');return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}
export const fmtTime=(ms?:number)=>ms?new Date(ms).toLocaleString('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''
export function sessionMinutes(s:SessionRecord){return Math.max(0,Math.round(((s.end??s.last)-s.start)/60000))}
/** One row per student: totals, passed by the due date and now, minutes, and tries for every type. */
export function reportRows(data:TeacherData,due:number){
 return Object.entries(data.students).map(([uid,s])=>{
  const sessions=Object.values(data.sessions[uid]??{}).sort((a,b)=>a.start-b.start)
  return {uid,name:s.name,email:s.email,passedByDue:passedCount(s,due),passedNow:passedCount(s),late:passedCount(s)-passedCount(s,due),finishedAt:s.finishedAt,
   minutes:sessions.reduce((n,x)=>n+sessionMinutes(x),0),sessions,types:Array.from({length:typeCount},(_,i)=>s.types?.[i+1]),reflections:s.reflections,updatedAt:s.updatedAt}
 }).sort((a,b)=>a.name.localeCompare(b.name))
}
export function reportCsv(data:TeacherData,due:number){
 const head=['Name','Email','Passed by Jan 8','Passed now','Passed late','Finished','Minutes','Sessions','Confidence (1-5)','Difficulty (1-5)',...Array.from({length:typeCount},(_,i)=>`Type ${i+1} tries`),...Array.from({length:typeCount},(_,i)=>`Type ${i+1} passed`)]
 const rows=reportRows(data,due).map(r=>[r.name,r.email,r.passedByDue,r.passedNow,r.late,fmtTime(r.finishedAt),r.minutes,r.sessions.map(s=>`${fmtTime(s.start)} (${sessionMinutes(s)} min)`).join('; '),r.reflections?.confidence??'',r.reflections?.difficulty??'',
  ...r.types.map(t=>t?(t.triesToPass??t.tries):''),...r.types.map(t=>t?.passedAt?`${fmtTime(t.passedAt)}${t.passedAt>due?' LATE':''}`:'')])
 return [head,...rows].map(r=>r.map(csvCell).join(',')).join('\n')
}
