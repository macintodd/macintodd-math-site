// Save-and-continue on the student's own device. localStorage never leaves the browser (unlike cookies, it is not sent
// to the website), so names stay on that iPad. A save lasts until the activity is finished or 7 days pass.
// Teacher approval, December 3, 2026. Never put student work in cookies.
export const progressDays=7
const DAY=24*60*60*1000
const keyFor=(slug:string)=>`macintodd.progress.${slug}`
type Stored<T>={savedAt:number;expires:number;data:T;days?:number}

/** Save (or refresh) this activity's progress. Returns false when the browser refuses (private mode, storage full). */
/** `days` lets one activity keep saves longer (1st Semester Extra Practice: 21 days, teacher request December 28, 2026).
 *  A save that began under the 7-day default is stretched to the longer time, still counted from its first save. */
export function saveProgress<T>(slug:string,data:T,now=Date.now(),days=progressDays):boolean{
 try{const previous=readStored<T>(slug,now);const expires=previous?Math.max(previous.expires,previous.expires+(days-(previous.days??progressDays))*DAY):now+days*DAY;const stored:Stored<T>={savedAt:now,expires,data,...(days!==progressDays?{days}:{})};localStorage.setItem(keyFor(slug),JSON.stringify(stored));return true}catch{return false}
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
