// Shared pieces for PreACT March Madness rounds 3+ (Skills 11–15, 16–20, ...). Each round file builds original
// questions parallel to five PreACT questions; the widget engine is src/app/apps/beta/act-review/RoundLab.tsx.
import type {ComponentType} from 'react'

export type RoundQuestion<F=unknown>={id:string;prompt:string;givens:string[];choices:string[];answer:number;solution:string[];figure?:F;choiceFigures?:F[];variant:string;data:Record<string,unknown>;wide?:boolean;textChoices?:boolean
 /** ACT Pro Lab extras: the mistake behind each choice (same order as choices, '' for the answer), the formula to know, and two hints. */
 traps?:string[];formula?:{name:string;tex:string};hints?:[string,string]}
export type RoundInfo=readonly {readonly label:string;readonly value:string}[]
export type RoundConfig<F=unknown>={slug:string;app:string;first:number;roundNo:number;title:string;round:string;skillText:string;skills:readonly string[];info:RoundInfo
 question:(topic:number,version:number,seed:number)=>RoundQuestion<F>;Figure?:ComponentType<{figure:F}>;ChoiceFigure?:ComponentType<{figure:F;label:string}>
 /** Optional per-question extras for the Explain tab: a sketch above the steps, and Desmos lines built from the question's own numbers. */
 Sketch?:ComponentType<{q:RoundQuestion<F>;show:(s:string)=>string}>;desmosTip?:(q:RoundQuestion<F>)=>{before:string;type:string[];after:string}|null
 /** ACT Pro Lab: scoreboard/report id, all-gold banner, and link on the start screen (defaults are the PreACT ones). */
 boardId?:string;champion?:string;back?:{href:string;label:string};practiceNext?:boolean
 /** ACT Pro only: practice on the real-ACT test screen (act-review/ActScreen.tsx); section is the strip's label. */
 actScreen?:{section:string}}

/** Deterministic random numbers for one topic/version/session seed (xorshift, same scheme as Skills 6–10). */
export function makeRandom(topic:number,version:number,seed:number,salt:number){
 let state=(Math.imul(seed+topic*104729+version*7919+salt,16807)>>>0)||1
 const next=(n:number)=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n}
 const pick=<T,>(list:readonly T[]):T=>list[next(list.length)]
 const between=(lo:number,hi:number)=>lo+next(hi-lo+1)
 const shuffle=<T,>(list:readonly T[]):T[]=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=next(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 return {next,pick,between,shuffle,mode:(n:number)=>(seed+version)%n}
}

/** Four distinct choices: the correct one plus the first three distinct distractors, rotated (or in a fixed order). */
export function finish<F>(q:RoundQuestion<F>,correct:string,distractors:string[],rotate:number,order?:'numeric'|'fixed'):RoundQuestion<F>{
 const unique=[correct,...distractors.filter((x,i,all)=>x!==correct&&all.indexOf(x)===i)].slice(0,4)
 if(unique.length!==4)throw Error('Question needs four unique choices: '+q.id+' '+q.variant)
 if(order==='numeric')q.choices=[...unique].sort((a,b)=>numberOf(a)-numberOf(b))
 else if(order==='fixed')q.choices=unique
 else q.choices=[...unique.slice(rotate%4),...unique.slice(0,rotate%4)]
 q.answer=q.choices.indexOf(correct);return q
}
/** Numeric value of a simple choice like 12, -3.5, \frac{3}{4} or 135.3 (used to put number choices in order). */
export function numberOf(text:string){
 const f=text.match(/^(-?)\\frac\{(-?\d+)\}\{(\d+)\}$/);if(f)return (f[1]?-1:1)*Number(f[2])/Number(f[3])
 const n=Number(text.replace(/[^0-9.\-]/g,''));return Number.isFinite(n)?n:0
}
export const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a)
export const isSquare=(n:number)=>n>=0&&Math.round(Math.sqrt(n))**2===n
/** a√b in simplest form, as TeX. */
export function radical(n:number){
 let out=1,inside=n;for(let k=2;k*k<=inside;k++)while(inside%(k*k)===0){inside/=k*k;out*=k}
 return {out,inside,tex:inside===1?String(out):`${out===1?'':out}\\sqrt{${inside}}`}
}
export const frac=(a:number,b:number)=>`\\frac{${a}}{${b}}`
