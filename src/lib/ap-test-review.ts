import {legacyReviewBank} from './ap-test-review-bank-v1.ts'
import {reviewBank} from './ap-test-review-bank.ts'
export const reviewSlug='ap-precalculus-test-review'
export const reviewTitle='AP Precalculus · Test Review'
export const reviewSkill='Analyze rational-function graphs, limits, signs, zeros, holes, asymptotes, and equivalent forms.'
export const reviewInfo=[{label:'Skills',value:'Rational graphs and limits, sign intervals, zeros, holes, asymptotes, and equivalent forms. No calculators or regression.'},{label:'Scoring',value:'One attempt per question. Separate first-pass and missed-question second-pass scores. No streak requirement.'},{label:'Special Features',value:'24 original questions, scratch paper, local resume codes, worked review, English / Español, and a named completion record.'}] as const
export type ReviewQuestion={id:string;topic:string;stem:string;given:string;choices:string[];answer:number;reason:string;work:readonly string[];calc?:boolean;table?:readonly (readonly string[])[];graph?:{a:number;k:number;c:number;hole?:number}}
function rng(seed:number){let s=seed>>>0;return()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/2**32}}
function shuffle<T>(list:readonly T[],r:()=>number){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function reviewDeck(seed:number,version:1|2=2):ReviewQuestion[]{const r=rng(seed);return shuffle<typeof reviewBank[number]|typeof legacyReviewBank[number]>(version===1?legacyReviewBank:reviewBank,r).map(q=>{const choices=shuffle(q.options.map((tex,i)=>({tex,right:i===0})),r);return {...q,choices:choices.map(c=>c.tex),answer:choices.findIndex(c=>c.right)}})}
export type ReviewPhase='first'|'first-summary'|'second'|'summary'|'report'
export type ReviewProgress={seed:number;version?:1|2;phase:ReviewPhase;index:number;first:number[];second:number[];completedAt:number|null;help?:number[]}
export const freshReview=(seed:number):ReviewProgress=>({seed:seed>>>0,version:2,phase:'first',index:0,first:Array(24).fill(-1),second:Array(24).fill(-1),completedAt:null})
export function reviewTotals(p:ReviewProgress){const deck=reviewDeck(p.seed,p.version??1),missed=p.first.map((a,i)=>a>=0&&a!==deck[i].answer?i:-1).filter(i=>i>=0),firstCorrect=p.first.filter((a,i)=>a===deck[i].answer).length,recovered=missed.filter(i=>p.second[i]===deck[i].answer).length;return {firstCorrect,recovered,missed,firstAnswered:p.first.filter(a=>a>=0).length,secondAnswered:missed.filter(i=>p.second[i]>=0).length,total:deck.length,combined:firstCorrect+recovered}}
export function recordReviewAnswer(p:ReviewProgress,choice:number):ReviewProgress{if(!Number.isInteger(choice)||choice<0||choice>3||!['first','second'].includes(p.phase))return p;const field=p.phase==='first'?'first':'second';if(p[field][p.index]!==-1||field==='second'&&!reviewTotals(p).missed.includes(p.index))return p;const answers=[...p[field]];answers[p.index]=choice;return {...p,[field]:answers}}
export function validReview(value:unknown):value is ReviewProgress{if(!value||typeof value!=='object')return false;const p=value as ReviewProgress;if(p.help!==undefined&&(!Array.isArray(p.help)||p.help.length!==24||!p.help.every(n=>Number.isInteger(n)&&n>=0&&n<=3)))return false;if(p.version!==undefined&&p.version!==1&&p.version!==2||!Number.isInteger(p.seed)||p.seed<0||p.seed>0xffffffff||!['first','first-summary','second','summary','report'].includes(p.phase)||!Number.isInteger(p.index)||p.index<0||p.index>=24||![p.first,p.second].every(a=>Array.isArray(a)&&a.length===24&&a.every(n=>Number.isInteger(n)&&n>=-1&&n<=3))||p.completedAt!==null&&(!Number.isSafeInteger(p.completedAt)||p.completedAt<=0||p.completedAt>=2**48))return false;const t=reviewTotals(p);if(p.second.some((a,i)=>a>=0&&!t.missed.includes(i)))return false;if(p.phase!=='first'&&t.firstAnswered!==24)return false;if(['summary','report'].includes(p.phase)&&t.secondAnswered!==t.missed.length)return false;if(p.phase==='second'&&!t.missed.includes(p.index))return false;return p.completedAt===null||['summary','report'].includes(p.phase)}
type Identity={first:string;last:string;hour:string}
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',phases:ReviewPhase[]=['first','first-summary','second','summary','report']
const hash=(s:string)=>{let n=19;for(const c of s)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n&65535}
function identity(id:Identity){const clean=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toUpperCase().match(/\p{L}/u)?.[0];if(!clean(id.first)||!clean(id.last)||!(/^[1-8]$/).test(id.hour))throw Error('Enter your first name, last name, and class hour.');return hash(`${clean(id.first)}|${clean(id.last)}|${id.hour}`)}
export function saveReview(p:ReviewProgress,id:Identity){if(!validReview(p))throw Error('Invalid review progress.');let bits='1';const put=(n:number,w:number)=>bits+=n.toString(2).padStart(w,'0');put(p.version??1,3);put(identity(id),16);put(p.seed,32);put(phases.indexOf(p.phase),3);put(p.index,5);for(const a of [...p.first,...p.second])put(a+1,3);put(p.completedAt??0,48);const body=BigInt('0b'+bits);let n=(body<<BigInt(16))|BigInt(hash(body.toString(36))),out='';while(n){out=alphabet[Number(n%BigInt(32))]+out;n/=BigInt(32)}const core='APT1-'+out.match(/.{1,4}/g)!.join('-');return appendHelp(core,p.help)}
export function loadReview(code:string,id:Identity):ReviewProgress{const parts=code.trim().toUpperCase().split('~H1-');if(parts.length>2)throw Error('Check the complete practice code.');code=parts[0];if(!/^APT1-/i.test(code.trim()))throw Error('Use a code from AP Precalculus Test Review.');const clean=code.trim().replace(/^APT1-/i,'').replace(/[\s-]/g,'').toUpperCase();if(clean.length!==54||[...clean].some(c=>!alphabet.includes(c)))throw Error('Check the complete practice code.');let n=BigInt(0);for(const c of clean)n=n*BigInt(32)+BigInt(alphabet.indexOf(c));const body=n>>BigInt(16);if(Number(n&BigInt(65535))!==hash(body.toString(36)))throw Error('Check the complete practice code.');const bits=body.toString(2);let i=1;const take=(w:number)=>{const v=parseInt(bits.slice(i,i+w),2);i+=w;return v};const version=take(3);if(version!==1&&version!==2)throw Error('Check the complete practice code.');if(take(16)!==identity(id))throw Error('Use the same name initials and class hour as your saved card.');const seed=take(32),phase=phases[take(3)],index=take(5),first=Array.from({length:24},()=>take(3)-1),second=Array.from({length:24},()=>take(3)-1),completedAt=take(48)||null,p:ReviewProgress={seed,phase,index,first,second,completedAt,...(version===2?{version:2}:{})};if(i!==bits.length||!validReview(p))throw Error('Invalid review progress.');if(parts.length===2)p.help=readHelp('APT1-'+clean.match(/.{1,4}/g)!.join('-'),parts[1]);return p}

/** Called only by user-action handlers when a pass ends. */
export const reviewTimestamp=()=>Date.now()

/** Optional help history, bound to the unchanged legacy APT1 payload. No help means identical old codes. */
function appendHelp(core:string,help?:number[]){
 if(!help?.some(Boolean))return core
 let bits=BigInt(0);for(const flag of help)bits=(bits<<BigInt(2))|BigInt(flag)
 let n=(bits<<BigInt(16))|BigInt(hash(core+'|'+bits.toString(36))),out=''
 for(let i=0;i<13;i++){out=alphabet[Number(n&BigInt(31))]+out;n>>=BigInt(5)}
 return core+'~H1-'+out
}
function readHelp(core:string,suffix:string):number[]{
 const clean=suffix.replace(/[\s-]/g,'');if(clean.length!==13||[...clean].some(c=>!alphabet.includes(c)))throw Error('Check the complete practice code.')
 let n=BigInt(0);for(const c of clean)n=(n<<BigInt(5))|BigInt(alphabet.indexOf(c))
 const bits=n>>BigInt(16);if(bits>=BigInt(2)**BigInt(48)||Number(n&BigInt(65535))!==hash(core+'|'+bits.toString(36)))throw Error('Check the complete practice code.')
 const values=Array(24).fill(0);let rest=bits;for(let i=23;i>=0;i--){values[i]=Number(rest&BigInt(3));rest>>=BigInt(2)}return values
}
