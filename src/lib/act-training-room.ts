type Snapshot={val:()=>unknown;exists:()=>boolean}
type AuthUser={uid:string}
type RoomSdk={uid:string;read:(p:string)=>Promise<Snapshot>;write:(p:string,v:unknown)=>Promise<void>;watch:(p:string,fn:(v:unknown)=>void,error:(e:unknown)=>void)=>()=>void;stamp:()=>unknown}
export type CourtScore={alias:string;score:number;active:boolean;seen:number}
export type RosterRow={name:string;slide:string;seen:number}
const prefix='actTrainingRooms'
export const roomCode=(input:string)=>input.trim().toUpperCase()
export const validRoom=(code:string)=>/^[A-Z2-9]{8}$/.test(code)
export function makeRoomCode(){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 return Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n%alphabet.length]).join('')
}
async function sdk(teacher:boolean):Promise<RoomSdk>{
 const base='https://www.gstatic.com/firebasejs/13.3.0/',configUrl='/cardclash/js/firebase-config.js'
 const [app,auth,db,config]=await Promise.all([import(/* webpackIgnore: true */ base+'firebase-app.js'),import(/* webpackIgnore: true */ base+'firebase-auth.js'),import(/* webpackIgnore: true */ base+'firebase-database.js'),import(/* webpackIgnore: true */ configUrl)])
 const name=teacher?'act-training-teacher':'act-training-student'
 const instance=app.getApps().find((a:{name:string})=>a.name===name)??app.initializeApp(config.firebaseConfig,name)
 const account=auth.getAuth(instance),database=db.getDatabase(instance)
 await auth.setPersistence(account,auth.browserSessionPersistence)
 await account.authStateReady()
 let user=account.currentUser as AuthUser|null
 if(!user){
  if(teacher){const provider=new auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});user=(await auth.signInWithPopup(account,provider)).user}
  else user=(await auth.signInAnonymously(account)).user
 }
 if(!user)throw new Error('Could not sign in.')
 const ref=(p:string)=>db.ref(database,p)
 return {uid:user.uid,read:p=>db.get(ref(p)),write:(p,v)=>db.set(ref(p),v),watch:(p,fn,error)=>db.onValue(ref(p),(s:Snapshot)=>fn(s.val()),error),stamp:()=>db.serverTimestamp()}
}

let studentSdk:Promise<RoomSdk>|undefined
export async function joinTrainingRoom(code:string){
 if(!validRoom(code))throw new Error('Check the eight-character room code.')
 studentSdk??=sdk(false).catch(e=>{studentSdk=undefined;throw e})
 const api=await studentSdk, room=`${prefix}/${code}`
 if(!(await api.read(room+'/open')).exists())throw new Error('That room is not open.')
 const alias=api.uid
 return {
  presence:(name:string,slide:string)=>api.write(`${room}/roster/${api.uid}`,{name:name.slice(0,100),slide,seen:api.stamp()}),
  score:(active:boolean,score:number)=>api.write(`${room}/court/${api.uid}`,{alias,active,score,seen:api.stamp()}),
  watch:(fn:(scores:CourtScore[])=>void,error:(e:unknown)=>void)=>api.watch(room+'/court',v=>fn(Object.entries((v??{}) as Record<string,CourtScore>).filter(([uid])=>uid!==api.uid).map(([uid,row])=>({...row,alias:'Player '+uid.slice(0,6)}))),error),
  unlock:async(word:string)=>validRoom(word)&&(await api.read(`${room}/unlock/${word}`)).val()===true,
 }
}
export async function teacherTrainingRoom(){
 const api=await sdk(true)
 if((await api.read(`extraPracticeTeachers/${api.uid}`)).val()!==true)throw new Error('Use the Google account authorized in Firebase for teacher reports.')
 return {
  create:async()=>{const code=makeRoomCode();await api.write(`${prefix}/${code}`,{owner:api.uid,open:true,expires:Date.now()+2*60*60*1000});return code},
  openPractice:async(code:string,word:string)=>api.write(`${prefix}/${code}/unlock`,{[word]:true}),
  close:async(code:string)=>api.write(`${prefix}/${code}`,null),
  watch:(code:string,fn:(rows:RosterRow[])=>void,error:(e:unknown)=>void)=>api.watch(`${prefix}/${code}/roster`,v=>fn(Object.values((v??{}) as Record<string,RosterRow>)),error),
 }
}
