// Student access codes + Teacher Hub (teacher plan, Dec 29 2026).
// Teachers make codes in their own Google Sheet (Apps Script, /mnt/project-files/act-prep/access-codes/AccessCodes.gs in the
// project files) and paste the "Codes for app (no names)" list here. Firebase only ever gets code + section + teacher:
// student names stay in the teacher's sheet. Card Clash Firebase project (card-clash-ccb27), anonymous sign-in, no Google.
// Teacher codes are NOT in this public repo: they live in the database under teacherKeys/<CODE> = "<teacher id>", which no
// client can read; the rules only let an anonymous user into teacherAuth/<uid> when its code + teacher pair matches.
// Rules: docs/apcalc-survey.rules.json → teacherKeys, teacherAuth, studentCodes. Browser tests can set window.__actCodesMock.

import type {SkillTree} from './act-skills.ts'

export const actTeachers=[{id:'todd',name:'Todd',first:'S',last:'Todd'},{id:'thornton',name:'Thornton',first:'J',last:'Thornton'},{id:'blacketer',name:'Blacketer',first:'H',last:'Blacketer'}] as const
export type TeacherId=typeof actTeachers[number]['id']
export type StudentCode={section:string;teacher:string;addedAt:number}
export type CodeRow={code:string;section:string;teacher:string}

const CODE=/^[A-HJKMNP-Z2-9]{6}$/  // the sheet's alphabet: no 0/O, 1/I/L
/** " k7qm4p " → "K7QM4P"; null if it is not a valid student code. */
export function normalizeCode(value:string):string|null{const c=value.replace(/[\s-]/g,'').toUpperCase();return CODE.test(c)?c:null}
/** Teacher codes: letters and digits, dashes and spaces ignored ("4tpp-w7j7" → "4TPPW7J7"). */
export const normalizeTeacherCode=(value:string)=>value.replace(/[^0-9a-z]/gi,'').toUpperCase()
const teacherIdOf=(value:string)=>{const v=value.trim().toLowerCase();return actTeachers.find(t=>t.id===v||t.name.toLowerCase()===v)?.id??null}

/** Reads the pasted "Codes for app (no names)" tab (tab- or comma-separated: code, section, teacher; header optional).
 *  Returns the good rows (one per code, last one wins) and the lines that could not be read. */
export function parseCodeList(text:string,defaultTeacher:string):{rows:CodeRow[];bad:string[]}{
 const rows=new Map<string,CodeRow>(),bad:string[]=[]
 for(const raw of text.split(/\r?\n/)){
  const line=raw.trim();if(!line)continue
  const cells=line.split(line.includes('\t')?'\t':',').map(c=>c.trim().replace(/^"|"$/g,''))
  if(/access code/i.test(cells[0]??''))continue
  const code=normalizeCode(cells[0]??'');if(!code){bad.push(line);continue}
  const section=(cells[1]??'').slice(0,20),teacher=teacherIdOf(cells[2]??'')??defaultTeacher
  rows.set(code,{code,section,teacher})
 }
 return {rows:[...rows.values()],bad}
}

/** Random code name (teacher choice, Dec 29 2026): the same code always gives the same name, like "Swift Falcon".
 *  Scoreboards show this plus the section; real names never go online. 64 × 64 = 4096 names. */
const ADJ='Swift,Bold,Brave,Bright,Calm,Clever,Cool,Daring,Eager,Epic,Fast,Fierce,Fiery,Gold,Grand,Happy,Heroic,Jolly,Keen,Kind,Lucky,Mighty,Noble,Quick,Quiet,Rapid,Royal,Sharp,Silver,Sly,Smart,Solar,Sonic,Steady,Stellar,Sunny,Super,Turbo,Wild,Wise,Zippy,Blue,Crimson,Cosmic,Electric,Frosty,Golden,Lunar,Magic,Neon,Ocean,Prime,Rocket,Shadow,Spark,Storm,Thunder,Velvet,Vivid,Windy,Atomic,Blazing,Chill,Dazzling'.split(',')
const ANIMAL='Falcon,Eagle,Hawk,Owl,Raven,Panther,Tiger,Lion,Jaguar,Cheetah,Wolf,Fox,Bear,Otter,Badger,Bison,Moose,Stallion,Mustang,Dolphin,Shark,Orca,Whale,Turtle,Gecko,Cobra,Viper,Dragon,Phoenix,Griffin,Comet,Meteor,Rhino,Hippo,Koala,Panda,Lynx,Puma,Cougar,Coyote,Hornet,Kingfisher,Heron,Pelican,Penguin,Puffin,Condor,Osprey,Mantis,Beetle,Bobcat,Ferret,Gazelle,Ibex,Jackal,Kestrel,Lemur,Marlin,Narwhal,Ocelot,Parrot,Quokka,Raptor,Yak'.split(',')
export function codeName(code:string){let h=2166136261;for(const ch of code.toUpperCase()){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return `${ADJ[h%64]} ${ANIMAL[(h>>>6)%64]}`}

/** Counts per teacher and section, for the Hub's summary. */
export function codeSummary(codes:Record<string,StudentCode>){
 const out=new Map<string,number>()
 for(const c of Object.values(codes)){const k=`${c.teacher}|${c.section||'—'}`;out.set(k,(out.get(k)??0)+1)}
 return [...out.entries()].map(([k,n])=>{const [teacher,section]=k.split('|');return {teacher,section,count:n}}).sort((a,b)=>a.teacher.localeCompare(b.teacher)||a.section.localeCompare(b.section,undefined,{numeric:true}))
}

/** Per-code report scores saved by the widgets: progress/<CODE>/<widget>/<session> (see preact-board.ts saveProgress). */
export type ProgressSession={gold:number;of:number;correct:number;seconds:number;points:number;made:number;day:string;updatedAt:number}
export type ProgressTree=Record<string,Record<string,Record<string,ProgressSession>>>
/** test: a timed test, so its correct-answers column is the best test, not a total over all sessions. */
export const reportWidgets:{id:string;label:string;test?:boolean}[]=[{id:'p5',label:'PreACT 1–5'},{id:'p6',label:'PreACT 6–10'},{id:'p11',label:'PreACT 11–15'},{id:'p16',label:'PreACT 16–20'},{id:'p21',label:'PreACT 21–25'},{id:'p26',label:'PreACT 26–30'},{id:'p31',label:'PreACT 31–36'},{id:'pro1',label:'ACT Pro 1 Number & Quantity'},{id:'pro2',label:'ACT Pro 2 Algebra'},{id:'pro3',label:'ACT Pro 3 Functions'},{id:'pro4',label:'ACT Pro 4 Geometry'},{id:'pro5',label:'ACT Pro 5 Statistics'},{id:'pro6',label:'ACT Pro 6 Mixed Review 45 questions',test:true},{id:'pro6c',label:'ACT Pro 6 Mixed Review 25 questions',test:true}]
/** One entry per practice session. A session resumed after the browser closed is saved again under a new device id with the
 *  same start time (<device>-<start>), and the newer copy already holds the older one's work, so only the newest counts. */
export function newestSessions<T extends {updatedAt:number}>(sessions:Record<string,T>|undefined):T[]{
 const by=new Map<string,T>()
 for(const [id,x] of Object.entries(sessions??{})){if(!x)continue;const start=id.slice(id.lastIndexOf('-')+1),old=by.get(start);if(!old||x.updatedAt>=old.updatedAt)by.set(start,x)}
 return [...by.values()]
}
const csvCell=(v:string|number)=>{const t=String(v);return /[",\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t}
/** Scores file for the sheet's "Import scores" menu. One row per code (every code on the list, even with no work yet);
 *  for each widget anyone has used: best gold stars, correct answers over all sessions, best shot seconds, best Hoop Shot
 *  points, sessions, last day worked. Headers say exactly what each number is. No names: the sheet adds them. */
export function scoresCsv(codes:Record<string,StudentCode>,progress:ProgressTree):string{
 const used=reportWidgets.filter(w=>Object.values(progress).some(p=>p?.[w.id]&&Object.keys(p[w.id]).length))
 const header=['Access code','Section',...used.flatMap(w=>{const of=Math.max(0,...Object.values(progress).flatMap(p=>Object.values(p?.[w.id]??{}).map(x=>x.of||0)))
  return [`${w.label}: gold stars (best session, of ${of||'?'})`,`${w.label}: correct answers (${w.test?'best test':'all sessions'})`,`${w.label}: shot seconds earned (best session)`,`${w.label}: Hoop Shot points (best session)`,`${w.label}: sessions`,`${w.label}: last worked`]})]
 const rows=Object.keys({...codes,...progress}).sort().map(code=>[code,codes[code]?.section??'',...used.flatMap(w=>{
  const list=newestSessions(progress[code]?.[w.id]);if(!list.length)return ['','','','','','']
  return [Math.max(...list.map(x=>x.gold||0)),w.test?Math.max(...list.map(x=>x.correct||0)):list.reduce((n,x)=>n+(x.correct||0),0),Math.max(...list.map(x=>x.seconds||0)),Math.max(...list.map(x=>x.points||0)),list.length,list.map(x=>x.day).sort().at(-1)??'']})])
 return [header,...rows].map(r=>r.map(csvCell).join(',')).join('\n')+'\n'
}

export type ActCodesBackend={
 signInTeacher:(teacher:TeacherId,code:string)=>Promise<boolean>
 signOutTeacher:()=>Promise<void>
 saveCodes:(rows:CodeRow[])=>Promise<void>
 listCodes:()=>Promise<Record<string,StudentCode>>
 listProgress:()=>Promise<ProgressTree>
 /** Tries, misses and hints by problem type (act-skills.ts). */
 listSkills:()=>Promise<SkillTree>
 /** The code's section and teacher, null if it is not on the list. Throws when the server can't be reached. */
 checkCode:(code:string)=>Promise<StudentCode|null>
 now:()=>number
}
type CodesWindow=Window&{__actCodesMock?:ActCodesBackend}
let pending:Promise<ActCodesBackend>|null=null
export function connectActCodes():Promise<ActCodesBackend>{
 const mock=(window as CodesWindow).__actCodesMock;if(mock)return Promise.resolve(mock)
 pending??=(async()=>{
  const base='https://www.gstatic.com/firebasejs/13.3.0/',configUrl='/cardclash/js/firebase-config.js'
  const [app,auth,db,config]=await Promise.all([import(/* webpackIgnore: true */ base+'firebase-app.js'),import(/* webpackIgnore: true */ base+'firebase-auth.js'),import(/* webpackIgnore: true */ base+'firebase-database.js'),import(/* webpackIgnore: true */ configUrl)])
  const instance=app.getApps().find((x:{name:string})=>x.name==='act-codes')??app.initializeApp(config.firebaseConfig,'act-codes'),a=auth.getAuth(instance)
  await auth.setPersistence(a,auth.browserSessionPersistence)
  if(!a.currentUser)await auth.signInAnonymously(a)
  const database=db.getDatabase(instance),uid=a.currentUser.uid;let offset=0
  db.onValue(db.ref(database,'.info/serverTimeOffset'),(s:{val:()=>number|null})=>{offset=s.val()||0})
  const now=()=>Date.now()+offset
  return {now,
   signInTeacher:async(teacher,code)=>{try{await db.set(db.ref(database,`teacherAuth/${uid}`),{teacher,key:normalizeTeacherCode(code),at:now()});return true}catch{return false}},
   signOutTeacher:()=>db.remove(db.ref(database,`teacherAuth/${uid}`)),
   saveCodes:rows=>{const at=now(),update:Record<string,StudentCode>={};for(const r of rows)update[`studentCodes/${r.code}`]={section:r.section,teacher:r.teacher,addedAt:at};return db.update(db.ref(database),update)},
   listCodes:async()=>(await db.get(db.ref(database,'studentCodes'))).val()??{},
   listProgress:async()=>(await db.get(db.ref(database,'progress'))).val()??{},
   listSkills:async()=>(await db.get(db.ref(database,'skillStats'))).val()??{},
   checkCode:async code=>{const c=normalizeCode(code);if(!c)return null;return (await db.get(db.ref(database,`studentCodes/${c}`))).val()??null}}
 })()
 pending.catch(()=>{pending=null})
 return pending
}
