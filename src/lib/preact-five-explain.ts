import type {LabQuestion} from './preact-five'

/* Explain tab for PreACT Skills 1–5 (teacher, Dec 28 2026). After a check the tab shows how the answer is found:
   graph skills highlight the part of the graph to look at; algebra skills say exactly what to type into Desmos and
   offer "See it in Desmos". No hints are given on missed problems: this is the worked explanation. */
export type GraphHighlight={segments?:number[];points?:number[];axis?:'x'|'y';label:string}
export type DesmosPreset={lines:string[];bounds?:{left:number;right:number;bottom:number;top:number}}

const segmentIndex=(choice:string)=>{const m=choice.match(/overline\{([A-F])[A-F]\}/);return m?'ABCDEF'.indexOf(m[1]):-1}

export function graphHighlight(q:LabQuestion):GraphHighlight|null{
 if(!q.graph)return null
 if(q.graph.kind==='points'){
  const mode=Number((q.data as {mode?:number}|undefined)?.mode??0),y=[1,4,5].includes(mode)
  return {axis:y?'y':'x',label:y?'Outputs = the y-values (read across)':'Inputs = the x-values (read down)'}
 }
 const d=(q.data??{}) as {rest?:number;segment?:number;point?:number},answer=q.choices[q.answer]
 switch(q.variant){
  case 'stationary':case 'rest-time':return {segments:[d.rest??0],label:'Flat segment = not moving'}
  case 'fastest':case 'fastest-away':case 'fastest-return':return {segments:[segmentIndex(answer)].filter(i=>i>=0),label:'Steepest segment = fastest'}
  case 'segment-speed':return {segments:[d.segment??0],label:'Change in distance ÷ change in time'}
  case 'read-distance':return {points:[d.point??0],label:'Go up from the time, then across to the distance'}
  case 'farthest':{const ys=q.graph.points.map(p=>p[1]),max=Math.max(...ys);return {points:ys.map((y,i)=>y===max?i:-1).filter(i=>i>=0),label:'Highest point = farthest'}}
  case 'total-distance':return {segments:[0,1,2,3,4],label:'Add every rise and every drop'}
  default:{const i=segmentIndex(answer);return i>=0?{segments:[i],label:'Look here'}:null}
 }
}

/** Desmos lines for the algebra skills: the inequality itself (Desmos shades the solution) or the function plus the input. */
export function desmosPreset(q:LabQuestion,topic:number):DesmosPreset|null{
 if(topic===2&&q.givens[0]){const bound=Number((q.data as {bound?:number}|undefined)?.bound??0);return {lines:[q.givens[0]],bounds:{left:bound-10,right:bound+10,bottom:-10,top:10}}}
 if(topic===3&&q.givens.length>=2){const call=q.givens[1].replace(/=\?$/,'').trim();return {lines:[q.givens[0],call]}}
 return null
}

/** One-sentence Desmos direction shown above the button. */
export function desmosTip(topic:number):string{
 return topic===2?'Type the inequality into Desmos. The shaded side is the answer. The edge is the boundary number.':'Type the function on line 1. Type the input on line 2. Desmos shows the answer.'
}

/** Probability skill: favorable and total counts from the collection, for the big fraction. */
export function probabilityCounts(q:LabQuestion):{favorable:number;total:number}|null{
 if(q.collection){const total=q.collection.groups.reduce((n,g)=>n+g.count,0),favorable=q.collection.selected.reduce((n,i)=>n+q.collection!.groups[i].count,0);return {favorable,total}}
 if(q.counts)return {favorable:q.counts[0],total:q.counts[0]+q.counts[1]}
 return null
}

/** Affirmations for the reflection, one per skill (same order as preactSkills). */
export const preactAffirmations=['I can read and interpret a distance vs. time graph.','I can find a simple probability.','I can solve a linear inequality.','I can evaluate an exponential expression.','I can read inputs and outputs from a graph.']

/** "Number Sense" method (teacher, Dec 28 2026): a way to get the answer without the formal algebra.
    Probability: compare with one half. Inequality: guess and check a number on each side. Exponent: write the power out.
    Returns null when the question has no sensible third method (graph skills, or saves from the first question bank). */
export type NumberSense={title:string;steps:string[]}
const cmp=(l:number,rel:string,r:number)=>rel==='<'?l<r:rel==='>'?l>r:rel==='\\le'?l<=r:l>=r
export function numberSense(q:LabQuestion,topic:number):NumberSense|null{
 if(topic===1){
  const p=probabilityCounts(q);if(!p)return null
  const {favorable:f,total:n}=p,side=2*f<n?'less than':2*f>n?'more than':'exactly'
  return {title:'Is it more or less than half?',steps:[
   `There are $${f}$ you want out of $${n}$ total.`,
   side==='exactly'?`$${f}$ is exactly half of $${n}$, so the answer is $\\frac{1}{2}$.`:`$${f}$ is ${side} half of $${n}$, so the answer is ${side} $\\frac{1}{2}$.`,
   `Check: $\\frac{${f}}{${n}}=${q.choices[q.answer]}$`]}
 }
 if(topic===2){
  const d=q.data as {a?:number;b?:number;c?:number;d?:number;rel?:string;bound?:number;desired?:string}|undefined
  if(!d||d.a===undefined||d.b===undefined||d.c===undefined||d.d===undefined||!d.rel||d.bound===undefined||!d.desired)return null
  const up=d.desired==='>'||d.desired==='\\ge',inside=d.bound+(up?2:-2),outside=d.bound+(up?-2:2)
  const tryLine=(x:number)=>{const l=d.a!*x+d.b!,r=d.c!*x+d.d!,ok=cmp(l,d.rel!,r);return `Try $x=${x}$: $${l} ${d.rel} ${r}$ is ${ok?'true ✓':'false ✗'}`}
  return {title:'Guess and check',steps:[`Pick a test number on each side of $${d.bound}$.`,'Put the number into both sides and compare.',tryLine(inside),tryLine(outside),`The true side is the answer: $x ${d.desired} ${d.bound}$`]}
 }
 if(topic===3){
  const d=q.data as {mode?:number;b?:number;outside?:number;mult?:number;input?:number;exponent?:number}|undefined
  if(!d||d.mode===undefined||d.b===undefined||d.exponent===undefined||d.outside===undefined)return null
  const {mode,b,exponent:e,outside:o}=d,mult=d.mult??1,neg=mode!==2,power=neg?(-b)**e:-(b**e)
  const factors=Array.from({length:e},()=>neg?`(-${b})`:String(b)).join('\\cdot ')
  const first=e===0?`Any number to the power $0$ is $1$: $${neg?`(-${b})^{0}`:`${b}^{0}`}=1$.`:neg?`Write it out: $(-${b})^{${e}}=${factors}=${power}$`:`Write it out: $-${b}^{${e}}=-(${factors})=${power}$`
  const value=mode===0||mode===4?o-power:mode===1?o+power:mode===2?power+o:mode===3?mult*power-o:power-o
  const finish=mode===0||mode===4?`${o}-(${power})`:mode===1?`${o}+(${power})`:mode===2?`${power}+${o}`:mode===3?`${mult}(${power})-${o}`:`${power}-${o}`
  return {title:'Write it out',steps:[first,...(neg&&e>0?[`${e%2?'Odd':'Even'} number of negatives, so the power is ${e%2?'negative':'positive'}.`]:[]),`Finish: $${finish}=${value}$`]}
 }
 return null
}
