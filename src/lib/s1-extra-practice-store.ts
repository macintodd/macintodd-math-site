// 1st Semester Extra Practice: record types, unlock rules and report helpers.
// December 28, 2026: the district allows no Google sign-in at all, so the Google/Firebase connection that used to live
// here was removed. Student work is saved on the device only (src/lib/local-progress) and nothing is sent to a server.
// The report helpers below are kept (and tested) for the old server records and for a future code-based sign-in.
import {typeCount} from './s1-extra-practice.ts'

export type TypeStat={tries:number;correct:number;helped:number;missed:number;hints:number;dhints:number;run:number;best:number;passedAt?:number;triesToPass?:number}
export type StudentRecord={name:string;email:string;startedAt:number;updatedAt:number;current:number;seed:number;types:Record<string,TypeStat>;finishedAt?:number;reflections?:{confidence:number;difficulty:number}}
export type SessionRecord={start:number;last:number;end?:number}
export type XpUser={uid:string;name:string;email:string;district:boolean}
export type TeacherData={students:Record<string,StudentRecord>;sessions:Record<string,Record<string,SessionRecord>>}
export const freshStat=():TypeStat=>({tries:0,correct:0,helped:0,missed:0,hints:0,dhints:0,run:0,best:0})
export const passedCount=(rec:Pick<StudentRecord,'types'>|null,by=Infinity)=>rec?Object.values(rec.types??{}).filter(t=>typeof t.passedAt==='number'&&t.passedAt<=by).length:0
/** The first type not yet passed (types unlock in order), or typeCount + 1 when all are passed. */
export function firstOpen(rec:Pick<StudentRecord,'types'>){for(let n=1;n<=typeCount;n++)if(typeof rec.types?.[n]?.passedAt!=='number')return n;return typeCount+1}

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
