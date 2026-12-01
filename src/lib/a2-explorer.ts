// A2 Transformation Sequence 7: Transformation Explorer.
// g(x) = a·f(b(x − h)) + k with b limited to ±1 (y-axis reflection only; no horizontal dilation) and h and b never combined,
// per the series rule b ≠ 1 ⇒ h = 0. The constant parent f(x) = 1 is added here; the shared transformation library does not model it.
import {graphSegments,parentValue,type TransformationFamily} from './transformations.ts'

export const explorerSlug='beta/a2-transformation-explorer'
export const explorerTitle='A2 Transformation Explorer'
export const explorerHandoutUrl='/materials/algebra-2/a2-transformation-explorer/worksheet.pdf'
export const explorerFamilies=['constant','linear','absolute','quadratic','cubic','squareRoot','rational'] as const
export type ExplorerFamily=typeof explorerFamilies[number]
export const explorerNames:Record<ExplorerFamily,string>={constant:'Constant',linear:'Linear',absolute:'Absolute value',quadratic:'Quadratic',cubic:'Cubic',squareRoot:'Square root',rational:'Rational'}
export type VarKey='k'|'h'|'a'|'b'
export type Vars={a:number;b:1|-1;h:number;k:number}
export const varOrder:VarKey[]=['k','h','a','b']
export const varLabels:Record<VarKey,string>={k:'Vertical shift',h:'Horizontal shift',a:'Outside multiplier: reflection over the x-axis and vertical stretch',b:'Inside sign: reflection over the y-axis'}
export const identityVars:Vars={a:1,b:1,h:0,k:0}
export const aValues=[-4,-3,-2,-1.5,-1,-.5,.5,1,1.5,2,3,4]
export const explorerInfo=[
 {label:'Functions',value:'constant, linear, absolute value, quadratic, cubic, square root, rational'},
 {label:'Scoring',value:'Exploration with guided multiple-choice questions; no grade. The report lists questions answered and first-try correct answers.'},
 {label:'Special Features',value:'k, h, a and b sliders with four-line equations, tap points on f or g to see matching labeled points, matching printable worksheet.'},
] as const

// Choosing b sets h aside and the reverse, so a horizontal shift is never combined with b = −1
export function toggleVar(selected:VarKey[],key:VarKey):VarKey[]{
 if(selected.includes(key))return selected.filter(v=>v!==key)
 const other=key==='h'?'b':key==='b'?'h':null
 return varOrder.filter(v=>v===key||selected.includes(v)&&v!==other)
}
export function activeVars(selected:VarKey[],values:Vars):Vars{return {a:selected.includes('a')?values.a:1,b:selected.includes('b')?values.b:1,h:selected.includes('h')&&!selected.includes('b')?values.h:0,k:selected.includes('k')?values.k:0}}

export function parentY(f:ExplorerFamily,x:number):number|null{return f==='constant'?1:parentValue(f as TransformationFamily,x)}
export function childY(f:ExplorerFamily,x:number,v:Vars):number|null{const y=parentY(f,v.b*(x-v.h));return y===null?null:v.a*y+v.k}
// With b = ±1, the parent point (t, f(t)) maps to (b·t + h, a·f(t) + k); the inverse of an x on g is t = b(x − h)
export function mapPoint(f:ExplorerFamily,t:number,v:Vars){const y=parentY(f,t);return y===null?null:{parent:{x:t,y},child:{x:v.b*t+v.h,y:v.a*y+v.k}}}
export function parentInput(x:number,v:Vars){return v.b*(x-v.h)+0}
export function curveSegments(f:ExplorerFamily,v:Vars,extent=10):string[]{
 if(f==='constant'){const y=v.a+v.k;return Math.abs(y)>extent*3?[]:[`M${-extent},${-y} H${extent}`]}
 return graphSegments(f as TransformationFamily,{a:v.a,b:v.b,h:v.h,k:v.k},extent)
}

// Numbers: halves as fractions in text and TeX
export function numberLabel(n:number){const r=Math.round(n*2)/2;if(Math.abs(n-r)>1e-9)return String(Number(n.toFixed(3)));return Number.isInteger(r)?String(r):`${r<0?'−':''}${Math.abs(r*2)}/2`}
export function pointLabel(x:number,y:number){return `(${numberLabel(x)}, ${numberLabel(y)})`}
function numberTex(n:number){const r=Math.round(n*2)/2;return Number.isInteger(r)?String(r):`${r<0?'-':''}\\tfrac{${Math.abs(r*2)}}{2}`}
function coefficientTex(a:number){return a===1?'':a===-1?'-':numberTex(a)}
function kTex(k:number){return k===0?'':k>0?`+${k}`:`-${-k}`}
function inputTex(v:Vars){return v.b===-1?'-x':v.h===0?'x':v.h>0?`x-${v.h}`:`x+${-v.h}`}
export function parentTexOf(f:ExplorerFamily,input:string){
 const simple=input==='x'
 return f==='constant'?'1':f==='linear'?input:f==='absolute'?`\\left|${input}\\right|`:f==='quadratic'?(simple?'x^2':`\\left(${input}\\right)^2`):f==='cubic'?(simple?'x^3':`\\left(${input}\\right)^3`):f==='squareRoot'?`\\sqrt{${input}}`:`\\frac{1}{${input}}`
}
/** The four lines of the equation panel: parent, model, model with values, and the equation with the parent substituted. */
export function equationLines(f:ExplorerFamily,selected:VarKey[],values:Vars){
 const has=(key:VarKey)=>selected.includes(key),v=activeVars(selected,values)
 const modelInput=has('b')?'bx':has('h')?'x-h':'x'
 const model=`g(x)=${has('a')?'a':''}f(${modelInput})${has('k')?'+k':''}`
 const input=inputTex(v),withValues=`g(x)=${coefficientTex(v.a)}f(${input})${kTex(v.k)}`
 let body=parentTexOf(f,input)
 if(v.a!==1){const needsGroup=f==='constant'||f==='rational'&&Math.abs(v.a)!==1||f==='linear'&&input!=='x'
  body=needsGroup?`${coefficientTex(v.a)}\\left(${body}\\right)`:`${coefficientTex(v.a)}${body}`}
 return {parent:`f(x)=${parentTexOf(f,'x')}`,model,withValues,equation:`g(x)=${body}${kTex(v.k)}`}
}

// Guided multiple-choice questions. Each tells the student which slider setting to use; answering waits until the sliders match.
export type ExplorerQuestion={id:string;variable:VarKey;section?:string;prompt:string;targets:Partial<Vars>;choices:string[];answer:string;explain:string}
const pick=<T,>(rng:()=>number,list:readonly T[])=>list[Math.floor(rng()*list.length)]
function shuffle<T>(rng:()=>number,list:T[]){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const units=(n:number)=>`${n} ${n===1?'unit':'units'}`
const minus=(n:number)=>n<0?`−${-n}`:String(n)
const moveChoices=(n:number)=>['up','down','right','left'].map(d=>`Every point moves ${d} ${units(n)}`)
function kQuestion(id:string,value:number,rng:()=>number):ExplorerQuestion{
 const n=Math.abs(value),answer=`Every point moves ${value>0?'up':'down'} ${units(n)}`
 return {id,variable:'k',prompt:`Move the k slider to ${minus(value)}. What does k = ${minus(value)} do to the points of the graph?`,targets:{k:value},choices:shuffle(rng,moveChoices(n)),answer,explain:`k is added to every output, so every y-value changes by ${minus(value)}. The whole graph moves ${value>0?'up':'down'} ${units(n)}.`}
}
function hQuestion(id:string,value:number,rng:()=>number):ExplorerQuestion{
 const n=Math.abs(value),answer=`Every point moves ${value>0?'right':'left'} ${units(n)}`
 return {id,variable:'h',prompt:`Move the h slider to ${minus(value)}, so g(x) = f(x ${value>0?'−':'+'} ${n}). What does h = ${minus(value)} do to the points of the graph?`,targets:{h:value},choices:shuffle(rng,moveChoices(n)),answer,explain:`g reaches each parent output when x − h equals the parent input, so every point's x-value changes by ${minus(value)}. The graph moves ${value>0?'right':'left'} ${units(n)}, the opposite of the sign you see inside the parentheses.`}
}
const stretchInputs:Record<ExplorerFamily,number[]>={constant:[-2,2,3],linear:[1,2,3],absolute:[-2,2,3],quadratic:[1,2,-2],cubic:[1,-1],squareRoot:[1,4],rational:[1,-1]}
function aStretch(prefix:string,f:ExplorerFamily,rng:()=>number):ExplorerQuestion[]{
 const options=[2,3,.5].flatMap(a=>stretchInputs[f].map(t=>({a,t}))).filter(({a,t})=>{const y=parentY(f,t);return y!==null&&y!==0&&Math.abs(a*y)<=10})
 const {a,t}=pick(rng,options),y=parentY(f,t)!,parent=pointLabel(t,y),child=pointLabel(t,a*y)
 const offParent=[[t,y+1],[t+1,y],[t,-y],[t+2,y+1]].filter(([x,yy])=>parentY(f,x)===null||Math.abs(parentY(f,x)!-yy)>1e-9).slice(0,3).map(([x,yy])=>pointLabel(x,yy))
 const childWrong=[...new Set([pointLabel(t,y+a),pointLabel(t+a,y),pointLabel(t,y),pointLabel(t,y/a)])].filter(p=>p!==child).slice(0,3)
 const label=numberLabel(a)
 return [
  {id:`${prefix}-a3`,variable:'a',section:'Vertical stretch',prompt:`Move the a slider to ${label}. Which of these points is on the parent function f?`,targets:{a},choices:shuffle(rng,[parent,...offParent]),answer:parent,explain:`f(${numberLabel(t)}) = ${numberLabel(y)}, so ${parent} is on the parent. Tap it on the dashed graph to see where it lands on g.`},
  {id:`${prefix}-a4`,variable:'a',section:'Vertical stretch',prompt:`Keep a = ${label}. Which point on g matches the parent point ${parent}?`,targets:{a},choices:shuffle(rng,[child,...childWrong]),answer:child,explain:`The x-value stays ${numberLabel(t)}. The y-value becomes ${label} · ${numberLabel(y)} = ${numberLabel(a*y)}, so the matching point is ${child}.`},
  {id:`${prefix}-a5`,variable:'a',section:'Vertical stretch',prompt:`Compare ${parent} on f with ${child} on g. The y-value on g is…`,targets:{a},choices:shuffle(rng,[`${label} times the y-value on f`,`${label} more than the y-value on f`,`${label} less than the y-value on f`,'the same as the y-value on f']),answer:`${label} times the y-value on f`,explain:`a multiplies every y-value. With a = ${label} the graph is ${a>1?'stretched away from':'shrunk toward'} the x-axis.`},
 ]
}
const reflectChoices=['Each y-value became its opposite','Each x-value became its opposite','Each y-value went down 1','Nothing changed']
function aReflection(prefix:string,rng:()=>number):ExplorerQuestion[]{
 return [
  {id:`${prefix}-a1`,variable:'a',section:'Reflection',prompt:'Move the a slider to 1. How do the points of g compare with the points of f?',targets:{a:1},choices:shuffle(rng,reflectChoices),answer:'Nothing changed',explain:'With a = 1, every output is multiplied by 1, so g lies exactly on f.'},
  {id:`${prefix}-a2`,variable:'a',section:'Reflection',prompt:'Now move a to −1. What happened to the points? Tap a point on f to check.',targets:{a:-1},choices:shuffle(rng,reflectChoices),answer:'Each y-value became its opposite',explain:'a = −1 multiplies every y-value by −1. Points flip to the other side of the x-axis: a reflection over the x-axis.'},
 ]
}
const bInputs:Record<ExplorerFamily,number[]>={constant:[2,3],linear:[2,3],absolute:[2,3],quadratic:[1,2],cubic:[1,2],squareRoot:[1,4],rational:[1,2]}
function bQuestions(prefix:string,f:ExplorerFamily,rng:()=>number,both:boolean):ExplorerQuestion[]{
 const flip:ExplorerQuestion={id:`${prefix}-b1`,variable:'b',prompt:'Move b to −1. What happened to the points? Tap a point on f to check.',targets:{b:-1},choices:shuffle(rng,reflectChoices),answer:'Each x-value became its opposite',explain:'b = −1 replaces x with −x, so every point moves to the opposite side of the y-axis: a reflection over the y-axis. Square root and cubic show it clearly; |x| and x² land back on themselves.'}
 if(!both)return [flip]
 const t=pick(rng,bInputs[f]),y=parentY(f,t)!,parent=pointLabel(t,y),answer=pointLabel(-t,y)
 return [flip,{id:`${prefix}-b2`,variable:'b',prompt:`Keep b = −1. The parent point ${parent} moves to which point on g?`,targets:{b:-1},choices:shuffle(rng,[answer,pointLabel(t,-y),pointLabel(-t,-y),parent]),answer,explain:`Only the x-value changes sign: ${parent} → ${answer}.`}]
}
/** One variable: its full guided set. Several variables: one question for each. `round` makes each new set different. */
export function questionSet(selected:VarKey[],f:ExplorerFamily,round:number,rng:()=>number=Math.random):ExplorerQuestion[]{
 const vars=varOrder.filter(v=>selected.includes(v)),prefix=`r${round}`,size=()=>2+Math.floor(rng()*4)
 if(vars.length===1){
  const v=vars[0]
  if(v==='k')return [kQuestion(`${prefix}-k1`,size(),rng),kQuestion(`${prefix}-k2`,-size(),rng)]
  if(v==='h')return [hQuestion(`${prefix}-h1`,size(),rng),hQuestion(`${prefix}-h2`,-size(),rng)]
  if(v==='a')return [...aReflection(prefix,rng),...aStretch(prefix,f,rng)]
  return bQuestions(prefix,f,rng,true)
 }
 return vars.flatMap(v=>{
  if(v==='k')return [kQuestion(`${prefix}-k`,(rng()<.5?-1:1)*size(),rng)]
  if(v==='h')return [hQuestion(`${prefix}-h`,(rng()<.5?-1:1)*size(),rng)]
  if(v==='b')return bQuestions(prefix,f,rng,false)
  const a=pick(rng,[2,3,.5,-1]),label=numberLabel(a),answer=`Multiplies every y-value by ${label}`
  return [{id:`${prefix}-a`,variable:'a' as const,prompt:`Move the a slider to ${label}. What does a = ${label} do to the points of the graph?`,targets:{a},choices:shuffle(rng,[answer,`Adds ${label} to every y-value`,`Multiplies every x-value by ${label}`,`Moves every point right ${label}`]),answer,explain:`a multiplies every y-value${a===-1?', which reflects the graph over the x-axis':a>1?', stretching the graph vertically':', shrinking the graph vertically'}.`}]
 })
}
export function targetsMet(q:ExplorerQuestion,selected:VarKey[],values:Vars){const v=activeVars(selected,values);return (Object.keys(q.targets) as VarKey[]).every(key=>Math.abs(v[key]-q.targets[key]!)<1e-9)}
