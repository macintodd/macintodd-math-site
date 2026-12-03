// Save-and-continue on the student's own device. localStorage never leaves the browser (unlike cookies, it is not sent
// to the website), so names stay on that iPad. A save lasts until the activity is finished or 7 days pass.
// Teacher approval, December 3, 2026. Never put student work in cookies.
export const progressDays=7
const DAY=24*60*60*1000
const keyFor=(slug:string)=>`macintodd.progress.${slug}`
type Stored<T>={savedAt:number;expires:number;data:T}

/** Save (or refresh) this activity's progress. Returns false when the browser refuses (private mode, storage full). */
export function saveProgress<T>(slug:string,data:T,now=Date.now()):boolean{
 try{const previous=readStored<T>(slug,now);const stored:Stored<T>={savedAt:now,expires:previous?.expires??now+progressDays*DAY,data};localStorage.setItem(keyFor(slug),JSON.stringify(stored));return true}catch{return false}
}
function readStored<T>(slug:string,now:number):Stored<T>|null{
 const raw=localStorage.getItem(keyFor(slug));if(!raw)return null
 const stored=JSON.parse(raw) as Stored<T>
 if(!stored||typeof stored.expires!=='number'||stored.expires<=now){localStorage.removeItem(keyFor(slug));return null}
 return stored
}
/** The saved progress, or null when there is none or it is more than 7 days old (expired saves are deleted). */
export function loadProgress<T>(slug:string,now=Date.now()):{data:T;savedAt:number}|null{
 try{const stored=readStored<T>(slug,now);return stored?{data:stored.data,savedAt:stored.savedAt}:null}catch{return null}
}
export function clearProgress(slug:string){try{localStorage.removeItem(keyFor(slug))}catch{}}
/** Remove every expired save on this device (any activity). */
export function sweepExpiredProgress(now=Date.now()){
 try{for(let i=localStorage.length-1;i>=0;i--){const key=localStorage.key(i);if(!key?.startsWith('macintodd.progress.'))continue;try{const s=JSON.parse(localStorage.getItem(key)??'null');if(!s||typeof s.expires!=='number'||s.expires<=now)localStorage.removeItem(key)}catch{localStorage.removeItem(key)}}}catch{}
}
