// Student access codes + Teacher Hub (teacher plan, Dec 29 2026).
// Teachers make codes in their own Google Sheet (Apps Script, /mnt/project-files/act-prep/access-codes/AccessCodes.gs in the
// project files) and paste the "Codes for app (no names)" list here. Firebase only ever gets code + section + teacher:
// student names stay in the teacher's sheet. Card Clash Firebase project (card-clash-ccb27), anonymous sign-in, no Google.
// Teacher codes are NOT in this public repo: they live in the database under teacherKeys/<CODE> = "<teacher id>", which no
// client can read; the rules only let an anonymous user into teacherAuth/<uid> when its code + teacher pair matches.
// Rules: docs/apcalc-survey.rules.json → teacherKeys, teacherAuth, studentCodes. Browser tests can set window.__actCodesMock.

export const actTeachers=[{id:'todd',name:'Todd'},{id:'thornton',name:'Thornton'},{id:'blacketer',name:'Blacketer'}] as const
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

export type ActCodesBackend={
 signInTeacher:(teacher:TeacherId,code:string)=>Promise<boolean>
 signOutTeacher:()=>Promise<void>
 saveCodes:(rows:CodeRow[])=>Promise<void>
 listCodes:()=>Promise<Record<string,StudentCode>>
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
   checkCode:async code=>{const c=normalizeCode(code);if(!c)return null;return (await db.get(db.ref(database,`studentCodes/${c}`))).val()??null}}
 })()
 pending.catch(()=>{pending=null})
 return pending
}
