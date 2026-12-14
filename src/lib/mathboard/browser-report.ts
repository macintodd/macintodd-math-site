// Browser-to-MathBoard score reporting (spec: MathBoard's BrowserWidgetMathBoard_handoff.md v3, December 2026).
// Students on an ordinary browser can enter an optional Macintodd ID. Only its SHA-256 hash, quiz progress (no names)
// and the final record (no names, no class hour) go to Firestore in the MathBoard project (mathboard-b1c16).
// The name and class hour stay on the device for the completion record (SOPPA). Without an ID, or when the
// assignment is unavailable, the widget works exactly as before. Browser tests can set window.__mathboardBrowserMock.

/** Public web-app settings (Firebase Console → mathboard-b1c16 → web app). Not secrets; access is controlled by Firestore rules. */
export const mathboardFirebaseConfig={
 apiKey:'AIzaSyDOZI7EQEkLWqxjA-D8DxwOv0zxH4juv9A',
 authDomain:'mathboard-b1c16.firebaseapp.com',
 projectId:'mathboard-b1c16',
 storageBucket:'mathboard-b1c16.firebasestorage.app',
 messagingSenderId:'1015184319782',
 appId:'1:1015184319782:web:ec947ddbe7f29124b2cde7',
}
export const STALE_MINUTES=15,HEARTBEAT_MS=60_000

/** Must match MathBoard exactly: trim, lowercase, SHA-256, lowercase hex. */
export async function hashMacintoddID(rawID:string){
 const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(rawID.trim().toLowerCase()))
 return Array.from(new Uint8Array(buffer)).map(b=>b.toString(16).padStart(2,'0')).join('')
}

type SessionDoc={sessionToken?:string;ownerUID?:string;isComplete?:boolean;lastActiveMs:number|null}
type ProgressDoc={progressData:string;savedMs:number|null}
/** Live progress for the teacher's MathBoard view: plain integer fields beside progressData (MathBoard request, December 2026).
 *  `possible` is the total question count for the activity (e.g. 20); when provided, `saveMathBoardProgress` also writes
 *  `currentScore`/`currentPossible` to the session document so the teacher sees live scores in the Live Progress drawer. */
export type ProgressCounts={currentScore:number;questionsAnswered:number;possible?:number}
/** The few Firestore operations the report needs. The real one talks to mathboard-b1c16; tests supply a mock. */
export type BrowserBackend={
 uid:string
 /** Returns the classLessonCodes currently open for `widgetSlug` (via browserWidgetIndex). */
 getOpenClassCodes:(widgetSlug:string)=>Promise<string[]>
 getSession:(code:string,hash:string)=>Promise<SessionDoc|null>
 createSession:(code:string,hash:string,data:{sessionToken:string;ownerUID:string})=>Promise<void>
 updateSession:(code:string,hash:string,data:{sessionToken?:string;ownerUID?:string;isComplete?:boolean;touch?:boolean;release?:boolean})=>Promise<void>
 getProgress:(code:string,hash:string)=>Promise<ProgressDoc|null>
 setProgress:(code:string,hash:string,progressData:string,counts:ProgressCounts)=>Promise<void>
 updateLiveScore:(code:string,hash:string,currentScore:number,currentPossible:number)=>Promise<void>
 addSubmission:(code:string,id:string,data:{alternateIDHash:string;score:number;possible:number;metadata:Record<string,string>})=>Promise<void>
}
type MockWindow=Window&{__mathboardBrowserMock?:BrowserBackend}

let pending:Promise<BrowserBackend>|null=null
/** Connect once per page: anonymous sign-in to the MathBoard project (kept in this browser so a reload keeps the same owner). */
export function connectMathBoard():Promise<BrowserBackend>{
 const mock=(window as MockWindow).__mathboardBrowserMock;if(mock)return Promise.resolve(mock)
 pending??=(async()=>{
  const base='https://www.gstatic.com/firebasejs/13.3.0/'
  const [app,auth,fs]=await Promise.all([import(/* webpackIgnore: true */ base+'firebase-app.js'),import(/* webpackIgnore: true */ base+'firebase-auth.js'),import(/* webpackIgnore: true */ base+'firebase-firestore.js')])
  const instance=app.getApps().find((a:{name:string})=>a.name==='mathboard-browser')??app.initializeApp(mathboardFirebaseConfig,'mathboard-browser')
  const a=auth.getAuth(instance);await a.authStateReady?.()
  if(!a.currentUser)await auth.signInAnonymously(a)
  const db=fs.getFirestore(instance)
  const ref=(...path:string[])=>fs.doc(db,'browserAssignments',...path)
  const idxRef=(slug:string)=>fs.doc(db,'browserWidgetIndex',slug)
  const ms=(t:{toMillis?:()=>number}|undefined|null)=>t?.toMillis?t.toMillis():null
  return {uid:a.currentUser.uid,
   getOpenClassCodes:async(widgetSlug:string)=>{
    const [idxSnap,legacySnap]=await Promise.allSettled([fs.getDoc(idxRef(widgetSlug)),fs.getDoc(ref(widgetSlug))])
    if(idxSnap.status==='fulfilled'&&idxSnap.value.exists()){const codes=(idxSnap.value.data().openClassCodes as string[])||[];if(codes.length>0)return codes}
    // Legacy fallback: old MathBoard writes isOpen directly on the slug doc (pre-v4 architecture).
    if(legacySnap.status==='fulfilled'&&legacySnap.value.exists()&&legacySnap.value.data().isOpen===true)return [widgetSlug]
    return []
   },
   getSession:async(code,hash)=>{try{const s=await fs.getDoc(ref(code,'sessions',hash));if(!s.exists())return null;const d=s.data();return {sessionToken:d.sessionToken,ownerUID:d.ownerUID,isComplete:d.isComplete,lastActiveMs:ms(d.lastActiveAt)}}catch{return null}},
   createSession:(code,hash,d)=>fs.setDoc(ref(code,'sessions',hash),{...d,createdAt:fs.serverTimestamp(),lastActiveAt:fs.serverTimestamp(),isComplete:false}),
   updateSession:(code,hash,{touch,release,...d})=>fs.updateDoc(ref(code,'sessions',hash),{...d,...(release?{lastActiveAt:fs.Timestamp.fromMillis(0)}:touch?{lastActiveAt:fs.serverTimestamp()}:{})}),
   getProgress:async(code,hash)=>{const s=await fs.getDoc(ref(code,'progress',hash));if(!s.exists())return null;const d=s.data();return {progressData:String(d.progressData??''),savedMs:ms(d.savedAt)}},
   setProgress:(code,hash,progressData,counts)=>fs.setDoc(ref(code,'progress',hash),{progressData,currentScore:counts.currentScore,questionsAnswered:counts.questionsAnswered,savedAt:fs.serverTimestamp()}),
   updateLiveScore:(code,hash,currentScore,currentPossible)=>fs.updateDoc(ref(code,'sessions',hash),{lastActiveAt:fs.serverTimestamp(),currentScore,currentPossible}),
   addSubmission:(code,id,d)=>fs.setDoc(ref(code,'submissions',id),{id,...d,submittedAt:fs.serverTimestamp()}),
  }
 })()
 pending.catch(()=>{pending=null})
 return pending
}

/** In memory only (never localStorage), so another tab cannot silently inherit it. */
export type MathBoardSession={code:string;hash:string;sessionToken:string}
export type LoginResult<T>={ok:true;session:MathBoardSession;progress:{data:T;savedMs:number|null}|null}|{ok:false;reason:'offline'|'unavailable'|'closed'|'not-recognized'|'active-elsewhere';message:string}
export const loginMessages={
 offline:'Could not connect to MathBoard. Check your internet and try again.',
 unavailable:'This activity is not currently open in MathBoard.',
 closed:'This assignment is closed in MathBoard.',
 'not-recognized':'Macintodd ID not recognized. Check your ID and try again.',
 'active-elsewhere':'This Macintodd ID is already active on another device. If that is you, wait a moment and try again, or find your teacher.',
} as const
const fail=<T,>(reason:keyof typeof loginMessages):LoginResult<T>=>({ok:false,reason,message:loginMessages[reason]})

/**
 * Claim this student's session using only their Macintodd ID — no class code entry required.
 * Looks up which classLessonCode has `widgetSlug` currently open, then validates that this
 * student's hash is on that classroom's roster via Firestore security rules.
 *
 * Flow:
 *  1. Read browserWidgetIndex/{widgetSlug} → openClassCodes
 *  2. For each code: try getSession / createSession — rules reject if hash not in roster
 *  3. First acceptance → session.code = classLessonCode
 */
export async function loginToMathBoard<T>(widgetSlug:string,macintoddID:string,now=Date.now()):Promise<LoginResult<T>>{
 let backend:BrowserBackend,hash:string
 try{[backend,hash]=await Promise.all([connectMathBoard(),hashMacintoddID(macintoddID)])}catch{return fail('offline')}

 let openCodes:string[]
 try{openCodes=await backend.getOpenClassCodes(widgetSlug)}catch{return fail('offline')}
 if(openCodes.length===0)return fail('closed')

 const sessionToken=crypto.randomUUID()
 let connectedCode:string|null=null

 for(const classCode of openCodes){
  // getSession is wrapped in try/catch inside the backend — returns null on permission denied.
  const existing=await backend.getSession(classCode,hash)
  if(existing){
   const age=(now-(existing.lastActiveMs??0))/60000
   // Another device has this session open and it's fresh — block immediately.
   if(!existing.isComplete&&age<STALE_MINUTES&&existing.ownerUID!==backend.uid)return fail('active-elsewhere')
   try{
    await backend.updateSession(classCode,hash,{sessionToken,ownerUID:backend.uid,isComplete:false,touch:true})
    connectedCode=classCode
    break
   }catch{continue}
  }else{
   // Security rules reject the create when the hash is not in this class's roster.
   try{
    await backend.createSession(classCode,hash,{sessionToken,ownerUID:backend.uid})
    connectedCode=classCode
    break
   }catch{continue}
  }
 }

 if(!connectedCode)return fail('not-recognized')

 let progress:{data:T;savedMs:number|null}|null=null
 try{const p=await backend.getProgress(connectedCode,hash);if(p?.progressData)progress={data:JSON.parse(p.progressData) as T,savedMs:p.savedMs}}catch{progress=null}
 return {ok:true,session:{code:connectedCode,hash,sessionToken},progress}
}

export async function saveMathBoardProgress(session:MathBoardSession,data:unknown,counts:ProgressCounts){
 const backend=await connectMathBoard(),whole=(n:number)=>Math.max(0,Math.round(n))
 // Fire live-score update first so the teacher sees the score immediately, independent of the
 // progress save (which requires a security-rule read of the session doc and can be slower).
 if(counts.possible!=null&&counts.possible>0){
  backend.updateLiveScore(session.code,session.hash,whole(counts.currentScore),whole(counts.possible)).catch(()=>{})
 }
 await backend.setProgress(session.code,session.hash,JSON.stringify(data),{currentScore:whole(counts.currentScore),questionsAnswered:whole(counts.questionsAnswered)})
}
export async function heartbeatMathBoard(session:MathBoardSession){
 const backend=await connectMathBoard();await backend.updateSession(session.code,session.hash,{touch:true})
}
/** Stop & resume later: release the 15-minute lock so the student may continue on another device right away. */
export async function releaseMathBoardSession(session:MathBoardSession){
 const backend=await connectMathBoard();await backend.updateSession(session.code,session.hash,{release:true})
}
/** One immutable submission per finished attempt (MathBoard keeps every one). Metadata values are strings. */
export async function submitMathBoardScore(session:MathBoardSession,score:number,possible:number,metadata:Record<string,string|number|boolean>={}){
 const backend=await connectMathBoard(),strings:Record<string,string>={}
 for(const [k,v] of Object.entries(metadata))strings[k]=String(v)
 const id=crypto.randomUUID()
 await backend.addSubmission(session.code,id,{alternateIDHash:session.hash,score:Math.round(score),possible:Math.round(possible),metadata:strings})
 await backend.updateSession(session.code,session.hash,{isComplete:true,sessionToken:session.sessionToken})
 return id
}
/** Rejects after ms so a slow network never holds up the student's completion record. */
export function withTimeout<T>(promise:Promise<T>,ms:number){return Promise.race([promise,new Promise<never>((_,reject)=>setTimeout(()=>reject(Error('timeout')),ms))])}
