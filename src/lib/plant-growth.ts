/** A deliberately linear classroom model, not measured corn growth. */
export const plantTitle='Plant Growth Lab'
export const plantInfo=[
 {label:'Skills',value:'Connect plant height, rate of change, starting height and function notation.'},
 {label:'Scoring',value:'Unscored exploration. No name, account or results upload.'},
 {label:'Special Features',value:'Animated corn, tappable metric ruler, saved data points, graph and optional equation reveal.'},
] as const
export const growth={initial:3,rate:2,days:90,maximum:183,seconds:15} as const
export const heightAt=(day:number)=>growth.initial+growth.rate*day
export const dayAt=(height:number)=>(height-growth.initial)/growth.rate
export const clampDay=(day:number)=>Math.max(0,Math.min(growth.days,day))
export const rulerHeight=(height:number)=>Math.max(growth.initial,Math.min(growth.maximum,Math.round(height)))
export const fmt=(n:number)=>Number(n.toFixed(2)).toString().replace('-','−')
export type PlantState={day:number;points:number[];selected:number[];view:'plant'|'graph';rateOpen:boolean;modelOpen:boolean;infoOpen:boolean;playing:boolean;startedAt:number}
export const freshPlant=():PlantState=>({day:0,points:[0],selected:[0],view:'plant',rateOpen:false,modelOpen:false,infoOpen:false,playing:false,startedAt:0})
export function currentDay(state:PlantState,now:number){return state.playing?clampDay(state.day+Math.max(0,now-state.startedAt)/1000*growth.days/growth.seconds):state.day}
export function recordPoint(state:PlantState,day:number):PlantState{
 const d=clampDay(Math.round(day*2)/2),points=state.points.includes(d)?state.points:[...state.points,d].sort((a,b)=>a-b)
 // Keep the initial point and the eleven most recently retained later days.
 const kept=points.length>12?[0,...points.filter(x=>x!==0&&x!==d).slice(-10),d].sort((a,b)=>a-b):points
 const selected=state.selected.includes(d)?state.selected:[...state.selected.slice(-1),d]
 return {...state,day:d,points:kept,selected:selected.filter(x=>kept.includes(x)),playing:false}
}
export function pairOf(state:PlantState){return state.selected.length===2?[...state.selected].sort((a,b)=>a-b) as [number,number]:null}
export function plantSnapshot(state:PlantState,language:'en'|'es',scrollY:number){return {app:'plant-growth-lab',version:1,customState:{state,language,scrollY}}}
export function readPlantSnapshot(value:unknown):ReturnType<typeof plantSnapshot>|null{
 if(!value||typeof value!=='object')return null
 const v=value as Record<string,unknown>,custom=v.customState as Record<string,unknown>|undefined,s=custom?.state as PlantState|undefined
 const validDay=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=90
 if(v.app!=='plant-growth-lab'||v.version!==1||!custom||!s||!validDay(s.day)||!['en','es'].includes(String(custom.language))||typeof custom.scrollY!=='number'||!Number.isFinite(custom.scrollY)||custom.scrollY<0||custom.scrollY>1e7)return null
 if(!Array.isArray(s.points)||s.points.length<1||s.points.length>12||s.points[0]!==0||!s.points.every(d=>validDay(d)&&Number.isInteger(d*2))||new Set(s.points).size!==s.points.length||s.points.some((d,i)=>i>0&&d<=s.points[i-1]))return null
 if(!Array.isArray(s.selected)||s.selected.length>2||new Set(s.selected).size!==s.selected.length||!s.selected.every(d=>s.points.includes(d))||!['plant','graph'].includes(s.view)||!['rateOpen','modelOpen','infoOpen','playing'].every(k=>typeof s[k as keyof PlantState]==='boolean')||typeof s.startedAt!=='number'||!Number.isFinite(s.startedAt)||s.startedAt<0||s.startedAt>Number.MAX_SAFE_INTEGER)return null
 return plantSnapshot(s,custom.language as 'en'|'es',custom.scrollY)
}
