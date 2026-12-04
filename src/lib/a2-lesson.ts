// A2 Transformations Lesson: four separate guided widgets that prepare students for the Unit 1B transformations test
// (every skill except Q18, systems). 1 Vertical Translations (k), 2 Horizontal Translations (h), 3 Reflections (a = −1),
// 4 Vertical Stretches and Shrinks (a). No b widget: b is not on the test. Each widget has its own two-sided data sheet.
import {numberLabel,parentY,type ExplorerFamily,type Vars} from './a2-explorer.ts'

export const lessonHubPath='/apps/beta/a2-transformations-lesson'
export const lessonBoardPath='/apps/beta/a2-transformations-lesson/board'
export const goWordPath='/apps/beta/a2-go-word'
export type SectionId='k'|'h'|'r'|'s'
export type Variable='k'|'h'|'a'
export const sectionOrder:SectionId[]=['k','h','r','s']
type SectionInfo={number:number;name:string;slug:string;file:string;variable:Variable;catchphrase:string;subtitle:string;skill:string}
export const sections:Record<SectionId,SectionInfo>={
 k:{number:1,name:'Vertical Translations',slug:'beta/a2-vertical-translations',file:'1-vertical-translations',variable:'k',catchphrase:'Slide it up. Slide it down.',subtitle:'g(x) = f(x) + k',skill:'Describe and write vertical translations of parent functions'},
 h:{number:2,name:'Horizontal Translations',slug:'beta/a2-horizontal-translations',file:'2-horizontal-translations',variable:'h',catchphrase:'Slide it left. Slide it right.',subtitle:'g(x) = f(x − h)',skill:'Describe and write horizontal translations of parent functions'},
 r:{number:3,name:'Reflections',slug:'beta/a2-reflections',file:'3-reflections',variable:'a',catchphrase:'Flip it over the x-axis.',subtitle:'g(x) = −f(x)',skill:'Describe and write reflections of parent functions in the x-axis'},
 s:{number:4,name:'Vertical Stretches and Shrinks',slug:'beta/a2-vertical-stretches',file:'4-vertical-stretches-shrinks',variable:'a',catchphrase:'Stretch it. Shrink it.',subtitle:'g(x) = a · f(x)',skill:'Describe and write vertical stretches and shrinks of parent functions'},
}
export const widgetTitle=(sec:SectionId)=>`Transformations Lesson ${sections[sec].number}: ${sections[sec].name}`
export const headlineTitle=(sec:SectionId)=>`${sections[sec].number}. ${sections[sec].name}`
export const sheetUrl=(sec:SectionId)=>`/materials/algebra-2/a2-transformations-lesson/${sections[sec].file}-data-sheet.pdf`
export const nextSection:Partial<Record<SectionId,SectionId>>={k:'h',h:'r',r:'s'}
export const sectionBySlug=(slug:string)=>sectionOrder.find(s=>sections[s].slug===slug)
export function lessonInfo(sec:SectionId){
 const n=sections[sec]
 return [
  {label:'Skills',value:`Graph a parent function, connect f(x), the model and g(x), then identify and write ${n.name.toLowerCase()} (${n.subtitle}).`},
  {label:'Scoring',value:'6 points for completing the guided steps plus up to 4 points from the 60-second speed round (1 point for every 4 speed points).'},
  {label:'Special Features',value:'Partner work with a two-sided data sheet, teacher go word before the speed round, anonymous live leaderboard, saved on this device until finished (up to 7 days).'},
 ]
}
// 6 for completing the guided steps, plus 1 for every 4 speed-round points, up to 4
export function sectionScore(stepsDone:boolean,speedPoints:number){return (stepsDone?6:0)+Math.min(4,Math.floor(Math.max(0,speedPoints)/4))}

// Colors shared by the graph, sliders and equations. The = sign and operation signs stay black.
export const lessonColors={parent:'#245ecb',child:'#b84d13',k:'#1f8a4c',h:'#7a3fb0',a:'#c07a00'}
/** Darker slider handles, one per variable */
export const handleColors:Record<Variable,string>={k:'#0f5a30',h:'#4f2479',a:'#7f5000'}
export const variableOf=(sec:SectionId)=>sections[sec].variable
export const colorOf=(sec:SectionId)=>lessonColors[variableOf(sec)]
const BLACK='#111111'
const c=(color:string,tex:string)=>`\\textcolor{${color}}{${tex}}`
const blk=(tex:string)=>c(BLACK,tex)

// Control values. Reflections use a two-way toggle a = 1 / a = −1; stretches use a slider that starts at 1.
export const sliderValues:Record<SectionId,number[]>={k:[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6],h:[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6],r:[1,-1],s:[-3,-2.5,-2,-1.5,-1,-.75,-.5,-.25,0,.25,.5,.75,1,1.5,2,2.5,3]}
/** Stretches: the a slider moves smoothly in tenths while dragging (the graph follows), then snaps to the nearest tick. Positions are to scale. */
export const sliderDragStep:Partial<Record<SectionId,number>>={s:.1}
/** Integer labels shown under the stretch ticks. */
export const sliderLabels:Partial<Record<SectionId,number[]>>={s:[-3,-2,-1,0,1,2,3]}
export const startValue:Record<SectionId,number>={k:0,h:0,r:1,s:1}
export const lessonVars=(sec:SectionId,value:number):Vars=>{const v=variableOf(sec);return {a:v==='a'?value:1,b:1,h:v==='h'?value:0,k:v==='k'?value:0}}

/** TeX for a number: halves as \tfrac12, negatives with a minus. */
/** Quarters and halves as fractions (3/2, 1/4); anything else (a slider mid-drag) as a decimal. */
function fractionParts(n:number):[number,number]|null{const q=Math.round(n*4);if(Math.abs(n*4-q)>1e-9)return null;return q%4===0?[q/4,1]:q%2===0?[q/2,2]:[q,4]}
export function numTex(n:number){const f=fractionParts(n);if(!f)return String(Number(n.toFixed(2)));const [top,bottom]=f;return bottom===1?String(top):`${top<0?'-':''}\\tfrac{${Math.abs(top)}}{${bottom}}`}
/** Plain text: −3, 1/2, −1/2 */
export function numText(n:number){const f=fractionParts(n),sign=n<0?'−':'';if(!f)return `${sign}${Number(Math.abs(n).toFixed(2))}`;const [top,bottom]=f;return bottom===1?`${sign}${Math.abs(top)}`:`${sign}${Math.abs(top)}/${bottom}`}

function familyTex(f:ExplorerFamily,input='x'){const simple=input==='x';return f==='constant'?'1':f==='linear'?input:f==='absolute'?`\\left|${input}\\right|`:f==='quadratic'?(simple?'x^2':`\\left(${input}\\right)^2`):f==='cubic'?(simple?'x^3':`\\left(${input}\\right)^3`):f==='squareRoot'?`\\sqrt{${input}}`:`\\frac{1}{${input}}`}
const signed=(n:number,color:string)=>n===0?'':`${blk(n>0?'+':'-')}${c(color,numTex(Math.abs(n)))}`
/** The parent rule with h inside: |x − 3| shows x and the bars in the parent color, the minus black and 3 in the h color. */
function parentWithH(f:ExplorerFamily,h:number){
 const P=lessonColors.parent,inside=h===0?'x':`x${blk(h>0?'-':'+')}${c(lessonColors.h,String(Math.abs(h)))}`
 return h===0?c(P,familyTex(f)):c(P,familyTex(f,inside))
}
/** What the current a does (stretch slider): magnitude decides stretch or shrink; a = 0 is not allowed. */
export function stretchCaption(a:number):{text:string;zero?:boolean}{
 if(a===0)return {text:'a = 0 makes every y-value 0: g(x) = 0 is a flat line on the x-axis, not a stretch or shrink of f. That is why a cannot be 0.',zero:true}
 const m=Math.abs(a),flip=a<0?' and a reflection in the x-axis':''
 if(m===1)return {text:a<0?'|a| = 1: same size as f, reflected in the x-axis.':'|a| = 1: g is the same size as f.'}
 return {text:m<1?`|a| is between 0 and 1: a vertical shrink${flip}.`:`|a| is greater than 1: a vertical stretch${flip}.`}
}
/** The four equation lines: parent, model, “f” notation equation, equation. */
export function sectionLines(sec:SectionId,f:ExplorerFamily,value:number){
 const P=lessonColors.parent,g=c(lessonColors.child,'g(x)'),fx=c(P,'f(x)'),eq=blk('='),parent=`${fx}${eq}${c(P,familyTex(f))}`,v=variableOf(sec)
 if(v==='k'){
  const body=f==='constant'?(value===0?c(P,'1'):`${c(P,'1')}${signed(value,lessonColors.k)}`):`${c(P,familyTex(f))}${signed(value,lessonColors.k)}`
  return {parent,model:`${g}${eq}${fx}${blk('+')}${c(lessonColors.k,'k')}`,values:`${g}${eq}${fx}${signed(value,lessonColors.k)}`,equation:`${g}${eq}${body}`}
 }
 if(v==='h'){
  const H=lessonColors.h,model=`${g}${eq}${c(P,'f(x')}${blk('-')}${c(H,'h')}${c(P,')')}`
  // Sign emphasis: h = −2 is shown as f(x − (−2)) before it becomes f(x + 2)
  const values=value===0?`${g}${eq}${fx}`:value>0?`${g}${eq}${c(P,'f(x')}${blk('-')}${c(H,String(value))}${c(P,')')}`:`${g}${eq}${c(P,'f(x')}${blk('-')}${blk('(')}${c(H,`-${-value}`)}${blk(')')}${c(P,')')}`
  return {parent,model,values,equation:`${g}${eq}${parentWithH(f,value)}`}
 }
 const A=lessonColors.a,model=`${g}${eq}${c(A,'a')}${blk('\\cdot')}${fx}`
 const values=`${g}${eq}${c(A,numTex(value))}${blk('\\cdot')}${fx}`
 const coefficient=value===1?'':value===-1?blk('-'):c(A,numTex(value))
 return {parent,model,values,equation:value===0?`${g}${eq}${c(A,'0')}`:`${g}${eq}${coefficient}${c(P,familyTex(f))}`}
}
export const lineLabels={parent:'Parent',model:'Model',values:'“f” notation equation',equation:'Equation'} as const
export const familyNames:Record<ExplorerFamily,string>={constant:'Constant',linear:'Linear',absolute:'Absolute value',quadratic:'Quadratic',cubic:'Cubic',squareRoot:'Square root',rational:'Rational'}
/** Plain-text g(x): g(x) = x² + 3, g(x) = |x + 2|, g(x) = −x², g(x) = (1/2)|x| */
export function plainEquation(f:ExplorerFamily,v:Partial<Vars>){
 const a=v.a??1,h=v.h??0,k=v.k??0,inside=h===0?'x':h>0?`x − ${h}`:`x + ${-h}`
 const base=f==='constant'?'1':f==='linear'?inside:f==='absolute'?`|${inside}|`:h===0?'x²':`(${inside})²`
 if(f==='constant')return `g(x) = ${numberLabel(a+k)}`
 const coefficient=a===1?'':a===-1?'−':Number.isInteger(a)?numText(a):`${a<0?'−':''}(${numText(Math.abs(a))})`
 return `g(x) = ${coefficient}${base}${k===0?'':k>0?` + ${k}`:` − ${-k}`}`
}
export const parentRule=(f:ExplorerFamily)=>f==='quadratic'?'x²':f==='absolute'?'|x|':f==='linear'?'x':'1'
export const parentPlain=(f:ExplorerFamily)=>`f(x) = ${parentRule(f)}`
export const otherParent=(f:ExplorerFamily):ExplorerFamily=>f==='quadratic'?'absolute':'quadratic'

export type Choice={id:string;tex?:string;text?:string}
export type LessonQuestion={id:string;prompt:string;promptTex?:string;family?:ExplorerFamily;target?:{key:Variable;value:number;control?:'toggle'|'slider'};choices:Choice[];answer:string;explain:string}
const pick=<T,>(rng:()=>number,list:readonly T[])=>list[Math.floor(rng()*list.length)]
function shuffle<T>(rng:()=>number,list:T[]){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const units=(n:number)=>`${n} ${n===1?'unit':'units'}`
const minus=(n:number)=>n<0?`−${-n}`:String(n)
const textChoices=(rng:()=>number,list:string[])=>shuffle(rng,list).map(t=>({id:t,text:t}))
const ordered=(x:number,y:number)=>`(${minus(x)}, ${minus(y)})`

/** Question 1 or 2. k and h: Question 1 positive, Question 2 negative. Reflections: Question 2 uses the other parent.
 *  Stretches: Question 1 a stretch, Question 2 a shrink. `round` keeps ids unique when a question is replaced. */
export function lessonQuestion(sec:SectionId,index:0|1,family:ExplorerFamily,round:number,rng:()=>number=Math.random):LessonQuestion{
 const n=index+1,id=`${sec}${round}-q${n}`
 if(sec==='k'){
  const k=index===0?1+Math.floor(rng()*6):-(1+Math.floor(rng()*6)),m=Math.abs(k)
  return {id,prompt:`Question ${n}: Move the k slider to ${minus(k)}. How do the points of g compare with the points of f?`,target:{key:'k',value:k},family,
   choices:textChoices(rng,['up','down','right','left'].map(d=>`Every point moves ${d} ${units(m)}`)),answer:`Every point moves ${k>0?'up':'down'} ${units(m)}`,
   explain:`k = ${minus(k)} is added to every output, so every y-value changes by ${minus(k)}: the graph moves ${k>0?'up':'down'} ${units(m)}.`}
 }
 if(sec==='h'){
  const h=index===0?1+Math.floor(rng()*5):-(1+Math.floor(rng()*5)),m=Math.abs(h),inside=h>0?`x − ${m}`:`x + ${m}`
  return {id,prompt:`Question ${n}: Move the h slider to ${minus(h)}. How do the points of g compare with the points of f?`,target:{key:'h',value:h},family,
   choices:textChoices(rng,['right','left','up','down'].map(d=>`Every point moves ${d} ${units(m)}`)),answer:`Every point moves ${h>0?'right':'left'} ${units(m)}`,
   explain:h>0?`g(x) = f(${inside}): h = ${m}. Inside you see a minus sign, but every point moves right ${units(m)}. Inside the parentheses, the sign is the opposite of the direction.`
    :`g(x) = f(${inside}) is f(x − (${minus(h)})): h = ${minus(h)}. Inside you see a plus sign, but every point moves left ${units(m)}. Inside the parentheses, the sign is the opposite of the direction.`}
 }
 if(sec==='r'){
  if(index===0)return {id,prompt:'Question 1: Tap a = −1. How do the points of g compare with the points of f?',target:{key:'a',value:-1,control:'toggle'},family,
   choices:textChoices(rng,['Every y-value changes sign: a reflection in the x-axis','Every x-value changes sign: a reflection in the y-axis','Every point moves down 1 unit','Every point moves left 1 unit']),answer:'Every y-value changes sign: a reflection in the x-axis',
   explain:'a = −1 multiplies every output by −1. Points above the x-axis flip below it and points below flip above: a reflection in the x-axis. Points on the x-axis stay put.'}
  const other=otherParent(family),x=pick(rng,[-3,-2,2,3]),y=parentY(other,x)??0
  const options=[ordered(x,-y),ordered(-x,y),ordered(-x,-y),ordered(x,y-1)]
  return {id,prompt:`Question 2: The parent is now ${parentPlain(other)}. Tap a = −1. The point ${ordered(x,y)} is on f. Which point is on g?`,target:{key:'a',value:-1,control:'toggle'},family:other,
   choices:textChoices(rng,options),answer:options[0],
   explain:`g(x) = −f(x) keeps every x and changes the sign of every y: ${ordered(x,y)} moves to ${ordered(x,-y)}, straight across the x-axis.`}
 }
 // Question 1 a stretch (whole or fraction: magnitude decides), Question 2 a shrink (a quarter or a half)
 const a=index===0?pick(rng,[2,3,1.5,2.5]):pick(rng,[.5,.25,.75]),A=numText(a),shrink=a<1
 const describe=`Every y-value is multiplied by ${A}: a vertical ${shrink?'shrink':'stretch'} by a factor of ${A}`
 const wrongScale=`Every y-value is multiplied by ${A}: a vertical ${shrink?'stretch':'shrink'} by a factor of ${A}`
 const word=a<=1?'unit':'units'
 return {id,prompt:`Question ${n}: Move the a slider to ${A}. How do the points of g compare with the points of f?`,target:{key:'a',value:a,control:'slider'},family,
  choices:textChoices(rng,[describe,wrongScale,`Every point moves up ${A} ${word}`,`Every point moves right ${A} ${word}`]),answer:describe,
  explain:shrink?`a = ${A} multiplies every y-value by ${A}. The graph is pulled toward the x-axis: a vertical shrink. When 0 < |a| < 1, the graph shrinks.`:`a = ${A} multiplies every y-value by ${A}. The graph is pulled away from the x-axis: a vertical stretch. When |a| > 1, the graph stretches${Number.isInteger(a)?'':', even when a is a fraction'}.`}
}

/** What to write after a correct question, and the matching checklist. */
export function writeTask(sec:SectionId,index:0|1,q:LessonQuestion,ownFamily:ExplorerFamily){
 const n=index+1,v=variableOf(sec),value=q.target!.value,f=q.family??ownFamily,label=plainEquation(f,{[v]:value})
 const kind=sec==='k'||sec==='h'?'translated':sec==='r'?'reflected':value>1||value<-1?'stretched':'shrunk'
 const valueText=`${v} = ${numText(value)}`
 const message=sec==='r'&&index===1
  ?`Write a = −1 and the new parent ${parentPlain(f)} in Question 2 on your data sheet, answer the question, and graph the parent function f(x) and the reflected function g(x).`
  :`Write your ${v} value of ${numText(value)} in Question ${n} on your data sheet, answer the question, and graph the parent function f(x) and the ${kind} function g(x).`
 return {message,title:`Question ${n} on your data sheet`,items:[
  sec==='r'&&index===1?`a = −1 and ${parentPlain(f)} written in Question 2`:`${valueText} written in Question ${n}`,
  '“f” notation equation and Equation written',
  'Question answered and the description written',
  `f(x) and g(x) graphed, with g labeled ${label}`,
 ]}
}

// Speed round and warm-ups: parent dashed, g solid. Name the family, then pick the equation.
export type SpeedGraph={id:string;family:ExplorerFamily;vars:Vars;familyChoices:ExplorerFamily[];equationChoices:Choice[];answer:string}
export const speedFamilies:ExplorerFamily[]=['constant','linear','absolute','quadratic']
/** Plain TeX of g for any mix of a, h and k (no colors). */
export function eqTex(f:ExplorerFamily,v:{a?:number;h?:number;k?:number}){
 const a=v.a??1,h=v.h??0,k=v.k??0
 if(f==='constant')return `g(x)=${numTex(a+k)}`
 const inside=h===0?'x':h>0?`x-${numTex(h)}`:`x+${numTex(-h)}`,coefficient=a===1?'':a===-1?'-':numTex(a)
 const base=f==='linear'&&h!==0&&a!==1?`\\left(${inside}\\right)`:familyTex(f,inside)
 return `g(x)=${coefficient}${base}${k===0?'':k>0?`+${numTex(k)}`:`-${numTex(-k)}`}`
}
type Spec={a?:number;h?:number;k?:number}
/** Look-alike distractors, most tempting first: the sign trap, then the other variables with the same number. */
function distractors(f:ExplorerFamily,v:Spec):Spec[]{
 if(v.h){const n=Math.abs(v.h);return [{h:-v.h},{k:v.h>0?-n:n},{k:v.h>0?n:-n}]}
 if(v.a!==undefined&&v.a!==1){const a=v.a;return [{a:-a},{a:Math.abs(a)===.5?2*Math.sign(a):Math.abs(a)>=2?.5*Math.sign(a):2*Math.sign(a)},{k:a===-1?-1:a},f==='linear'?{k:-a}:{h:a===-1?1:-a}]}
 const k=v.k??0,n=Math.abs(k)
 if(f==='absolute'||f==='quadratic')return [{k:-k},{h:k>0?-n:n},{h:k>0?n:-n}]
 if(f==='linear')return [{k:-k},{k:k+(k>0?1:-1)},{k:2*k},{k:k+(k>0?-1:1)},{k:-2*k}]
 return [{k:-k},{k:k>0?k+1:k-1},{k:k-1},{k:k+1},{k:-k-2},{k:k+2}]
}
export function equationChoices(f:ExplorerFamily,v:Spec,count:2|3|4,rng:()=>number):Choice[]{
 const answer=eqTex(f,v),unique=[...new Set(distractors(f,v).map(d=>eqTex(f,d)).filter(o=>o!==answer))].slice(0,count-1)
 return shuffle(rng,[answer,...unique]).map(tex=>({id:tex,tex}))
}
const nonzero=(rng:()=>number,max:number)=>(rng()<.5?1:-1)*(1+Math.floor(rng()*max))
/** Earlier widgets mixed in as review: about one graph in three (one in two for reflections, which have a single value). */
const reviewKinds:Record<SectionId,SectionId[]>={k:[],h:['k'],r:['k','h'],s:['k','h','r']}
function specFor(kind:SectionId,rng:()=>number):Spec{
 if(kind==='k')return {k:nonzero(rng,5)}
 if(kind==='h')return {h:nonzero(rng,5)}
 if(kind==='r')return {a:-1}
 return {a:pick(rng,[2,3,4,.5,2,3,.5,-2])}
}
/** One speed graph. */
export function speedGraph(sec:SectionId,id:string,index:number,rng:()=>number,options:{family?:ExplorerFamily;spec?:Spec;count?:2|3|4}={}):SpeedGraph{
 const count=options.count??(index<2?2:index<4?3:4)
 let family=options.family,spec=options.spec
 if(!spec){
  const earlier=reviewKinds[sec],review=earlier.length>0&&rng()<(sec==='r'?1/2:1/3)
  spec=specFor(review?pick(rng,earlier):sec,rng)
 }
 if(!family)family=spec.h!==undefined?pick(rng,['absolute','quadratic'] as ExplorerFamily[]):spec.a!==undefined?pick(rng,['linear','absolute','quadratic'] as ExplorerFamily[]):pick(rng,speedFamilies)
 const vars={a:spec.a??1,b:1 as const,h:spec.h??0,k:spec.k??0}
 return {id,family,vars,familyChoices:[...speedFamilies],equationChoices:equationChoices(family,spec,count,rng),answer:eqTex(family,spec)}
}
/** Warm-up 1 uses the student's own parent; warm-up 2 uses the other one. Both show four choices. */
export function warmUp(sec:SectionId,which:1|2,ownFamily:ExplorerFamily,rng:()=>number):SpeedGraph{
 const other=otherParent(ownFamily),n=2+Math.floor(rng()*3)
 const spec:Spec=sec==='k'?{k:which===1?n:-n}:sec==='h'?{h:which===1?n:-n}:sec==='r'?{a:-1}:{a:which===1?pick(rng,[2,3]):.5}
 return speedGraph(sec,`warm${which}-${Math.floor(rng()*1e9)}`,9,rng,{family:which===1?ownFamily:other,spec,count:4})
}
/** A different warm-up graph after a family miss: the other parent with this widget's transformation. */
export function warmUpRetry(sec:SectionId,family:ExplorerFamily,id:string,rng:()=>number):SpeedGraph{
 const spec:Spec=sec==='k'?{k:3}:sec==='h'?{h:3}:sec==='r'?{a:-1}:{a:2}
 return speedGraph(sec,id,9,rng,{family,spec,count:4})
}

// Conclusions: the same numbered questions as side 2 of the data sheet (fixed numbers, so paper and app match).
// `sheet` is the data-sheet wording (blanks as ____); the app shows it and the student picks the answer that fills the blanks.
type Fixed={sheet:string;choices:string[];tex?:boolean;explain:string}
const fixed:Record<SectionId,Fixed[]>={
 k:[
  {sheet:'g(x) = f(x) + k is a ____________ of f(x).',choices:['vertical translation','horizontal translation','vertical stretch','reflection in the x-axis'],explain:'Adding k outside f changes every output by k, so the graph slides up or down.'},
  {sheet:'If k > 0, the graph moves ________. If k < 0, the graph moves ________.',choices:['up … down','down … up','right … left','left … right'],explain:'A positive k raises every y-value; a negative k lowers every y-value.'},
  {sheet:'g(x) = f(x) − 4 is a translation ____________.',choices:['4 units down','4 units up','4 units right','4 units left'],explain:'Subtracting 4 outside f lowers every y-value by 4.'},
  {sheet:'g(x) = x − 3 is a vertical translation of y = x, ______ units ________.',choices:['3 units down','3 units up','6 units down','1 unit down'],explain:'g(x) = x − 3 is f(x) = x with 3 subtracted outside: k = −3.'},
  {sheet:'f(x) = 1 and g(x) = −2: g is a vertical translation ______ units ________.',choices:['3 units down','2 units down','3 units up','1 unit down'],explain:'From y = 1 down to y = −2 is 3 units, so k = −3.'},
  {sheet:'Let f(x) = −3x + 4. Write g, a translation 2 units up: g(x) = ____________',choices:['g(x)=-3x+6','g(x)=-3x+2','g(x)=-3(x-2)+4','g(x)=-3(x+2)+4'],tex:true,explain:'Add 2 to the whole function: g(x) = f(x) + 2 = −3x + 4 + 2 = −3x + 6.'},
  {sheet:'f(x) = 6 belongs to the ____________ family.',choices:['Constant','Linear','Absolute value','Quadratic'],explain:'f(x) = 6 has no x: every output is 6, a horizontal line. That is the constant family.'},
 ],
 h:[
  {sheet:'g(x) = f(x − h) is a ____________ of f(x).',choices:['horizontal translation','vertical translation','vertical stretch','reflection in the y-axis'],explain:'Subtracting h inside f moves every point h units sideways.'},
  {sheet:'If h > 0, the graph moves ________. If h < 0, the graph moves ________.',choices:['right … left','left … right','up … down','down … up'],explain:'Positive h moves the graph right; negative h moves it left. The sign inside looks opposite.'},
  {sheet:'g(x) = f(x + 2) is a translation ____________.',choices:['2 units left','2 units right','2 units up','2 units down'],explain:'x + 2 = x − (−2), so h = −2. A plus sign inside moves the graph left.'},
  {sheet:'g(x) = |x + 6| is a horizontal translation of y = |x|, ______ units ________.',choices:['6 units left','6 units right','6 units up','6 units down'],explain:'The 6 is inside the absolute value with a plus sign: h = −6, so the graph moves left 6 units.'},
  {sheet:'g(x) = (x − 5)²:  h = ______, and the graph moves ____________.',choices:['h = 5, right 5 units','h = −5, left 5 units','h = 5, left 5 units','h = −5, right 5 units'],explain:'(x − 5) matches x − h with h = 5. Positive h moves the graph right.'},
  {sheet:'Let f(x) = 3x + 5. Write g, a translation 2 units left: g(x) = ____________',choices:['g(x)=3(x+2)+5','g(x)=3(x-2)+5','g(x)=3x+7','g(x)=3x+3'],tex:true,explain:'Replace x with x + 2 everywhere in f: g(x) = f(x + 2) = 3(x + 2) + 5.'},
  {sheet:'Let f(x) = −4x + 1. Write g, a translation 5 units right: g(x) = ____________',choices:['g(x)=-4(x-5)+1','g(x)=-4(x+5)+1','g(x)=-4x-4','g(x)=-4x+6'],tex:true,explain:'Replace x with x − 5 everywhere in f: g(x) = f(x − 5) = −4(x − 5) + 1.'},
 ],
 r:[
  {sheet:'g(x) = −f(x) is a ____________ of f(x).',choices:['reflection in the x-axis','reflection in the y-axis','vertical translation 1 unit down','vertical shrink'],explain:'a = −1 changes the sign of every y-value, so the graph flips over the x-axis.'},
  {sheet:'When g(x) = −f(x), every point (x, y) on f moves to ____________ on g.',choices:['(x, −y)','(−x, y)','(−x, −y)','(x, y − 1)'],explain:'The x-value stays the same and the y-value changes sign.'},
  {sheet:'The graph of f(x) = x² opens up. The graph of g(x) = −x² opens ________.',choices:['down','up','left','right'],explain:'Every positive y-value of x² becomes negative, so the U flips over and opens down.'},
  {sheet:'Points on the ____________ do not move when a graph is reflected in the x-axis.',choices:['x-axis','y-axis','line y = 1','line y = x'],explain:'A point on the x-axis has y = 0, and −0 = 0, so it stays put.'},
  {sheet:'Let f(x) = 3(x − 2)². Write g, a reflection in the x-axis: g(x) = ____________',choices:['g(x)=-3\\left(x-2\\right)^2','g(x)=3\\left(x+2\\right)^2','g(x)=-3\\left(x+2\\right)^2','g(x)=3\\left(x-2\\right)^2-1'],tex:true,explain:'g(x) = −f(x) = −3(x − 2)². Only the sign of the whole output changes; the inside stays the same.'},
  {sheet:'Let f(x) = 2x − 5. Write g, a reflection in the x-axis: g(x) = ____________',choices:['g(x)=-2x+5','g(x)=-2x-5','g(x)=2x+5','g(x)=-2(x-5)'],tex:true,explain:'g(x) = −f(x) = −(2x − 5) = −2x + 5. Change the sign of every term.'},
  {sheet:'g(x) = −|x| belongs to the ____________ family.',choices:['Absolute value','Linear','Quadratic','Constant'],explain:'A reflection does not change the family: −|x| is still an absolute value graph (a V opening down).'},
 ],
 s:[
  {sheet:'If |a| > 1, the graph is a vertical ________. If 0 < |a| < 1, it is a vertical ________.',choices:['stretch … shrink','shrink … stretch','translation … reflection','reflection … translation'],explain:'Multiplying y-values by more than 1 pulls the graph away from the x-axis; by a number between 0 and 1 pulls it toward the x-axis.'},
  {sheet:'g(x) = 3|x| is a vertical ____________ by a factor of ______.',choices:['stretch, 3','shrink, 3','stretch, 1/3','shrink, 1/3'],explain:'a = 3 and |a| > 1: every y-value is multiplied by 3, a vertical stretch by a factor of 3.'},
  {sheet:'g(x) = (1/4)x² is a vertical ____________ by a factor of ______.',choices:['shrink, 1/4','stretch, 1/4','shrink, 4','stretch, 4'],explain:'a = 1/4 and 0 < a < 1: every y-value is multiplied by 1/4, a vertical shrink by a factor of 1/4.'},
  {sheet:'When g(x) = 2 · f(x), every point (x, y) on f moves to ____________ on g.',choices:['(x, 2y)','(2x, y)','(x, y + 2)','(x + 2, y)'],explain:'The x-value stays the same and the y-value is multiplied by 2.'},
  {sheet:'Let f(x) = 9x + 6. Write g, a vertical shrink by a factor of 1/3: g(x) = ____________',choices:['g(x)=3x+2','g(x)=27x+18','g(x)=9x+2','g(x)=3x+6'],tex:true,explain:'g(x) = (1/3) · f(x) = (1/3)(9x + 6) = 3x + 2. Multiply every term by 1/3.'},
  {sheet:'Let f(x) = x − 1. Write g, a vertical stretch by a factor of 2: g(x) = ____________',choices:['g(x)=2x-2','g(x)=2x-1','g(x)=x-2','g(x)=2x+2'],tex:true,explain:'g(x) = 2 · f(x) = 2(x − 1) = 2x − 2. Multiply every term by 2.'},
  {sheet:'f(x) = x + 5 belongs to the ____________ family.',choices:['Linear','Constant','Absolute value','Quadratic'],explain:'f(x) = x + 5 is the parent y = x translated up 5 units: a straight line, the linear family.'},
 ],
}
/** Data-sheet wording for each conclusion (used by the data-sheet generator test). */
export const conclusionSheet=(sec:SectionId)=>fixed[sec].map(q=>q.sheet)
export function sectionClosing(sec:SectionId,rng:()=>number=Math.random):LessonQuestion[]{
 return fixed[sec].map((q,i)=>({id:`c${i+1}`,prompt:q.sheet,choices:shuffle(rng,q.choices).map(t=>q.tex?{id:t,tex:t}:{id:t,text:t}),answer:q.choices[0],explain:q.explain}))
}

/** Optional checklists for each side of the data sheet (the student may tick them on the last step). */
export function sheetChecklists(sec:SectionId){
 const v=variableOf(sec),q=(n:number)=>[`Question ${n}: ${sec==='r'&&n===2?'a = −1 and the new parent f(x)':`the ${v} value`}`,`Question ${n}: “f” notation equation and Equation`,`Question ${n}: the question answered`,`Question ${n}: f(x) and g(x) graphed, g labeled, and the description written`]
 return {
  side1:['Your name, your partner’s name, class hour and badge at the top','Box 1: the parent f(x) written and graphed with at least 5 points','Box 2: the model',...q(1)],
  side2:[...q(2),'Speed round: your points and best streak',`Conclusions 1–${fixed[sec].length} answered`],
 }
}
// Helpers used by tests
export const parentValue=(f:ExplorerFamily,x:number)=>parentY(f,x)
