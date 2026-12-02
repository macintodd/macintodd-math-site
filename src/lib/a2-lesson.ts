// A2 Transformations Lesson: guided, task-oriented sections that prepare students for the Unit 1B transformation test.
// Section 1 (k, vertical translations) is built; sections 2 (h) and 3 (a) follow. No b section (not on the test).
import {parentY,numberLabel,type ExplorerFamily} from './a2-explorer.ts'

export const lessonSlug='beta/a2-transformations-lesson'
export const lessonTitle='A2 Transformations Lesson'
export const lessonGuideUrl='/materials/algebra-2/a2-transformations-lesson/transformations-guide.pdf'
export const lessonBoardPath='/apps/beta/a2-transformations-lesson/board'
export type SectionId='k'|'h'|'a'
export const sections:Record<SectionId,{number:number;name:string;codePrefix:string}>={k:{number:1,name:'Vertical Translations',codePrefix:'K'},h:{number:2,name:'Horizontal Translations',codePrefix:'H'},a:{number:3,name:'Reflections, Stretches and Shrinks',codePrefix:'A'}}
export const lessonInfo=[
 {label:'Skills',value:'Graph a parent function, connect f(x), the model and g(x), and identify and write vertical translations (k). Sections for horizontal translations (h) and for a (reflections, stretches and shrinks) come next.'},
 {label:'Scoring',value:'Each section: 6 points for completing the guided steps plus up to 4 points from the 60-second speed round (1 point for every 4 speed points).'},
 {label:'Special Features',value:'Partner work with the Transformations Guide, color-coded equations, tappable matching points, anonymous live leaderboard, section access codes.'},
] as const

// Access codes: the letters of the first and last name added (A = 1 … Z = 26), with the section letter. A code opens that section.
export function nameSum(first:string,last:string){return [...`${first}${last}`.toUpperCase()].reduce((sum,c)=>c>='A'&&c<='Z'?sum+c.charCodeAt(0)-64:sum,0)}
export function accessCode(section:SectionId,first:string,last:string){return `${sections[section].codePrefix}-${nameSum(first,last)}`}
export function readAccessCode(code:string,first:string,last:string):SectionId|null{
 const clean=code.trim().toUpperCase().replace(/\s+/g,'').replace(/^([KHA])(\d)/,'$1-$2')
 return (Object.keys(sections) as SectionId[]).find(s=>accessCode(s,first,last)===clean)??null
}
export const nextSection:Partial<Record<SectionId,SectionId>>={k:'h',h:'a'}
// 6 for completing the guided steps, plus 1 for every 4 speed-round points, up to 4
export function sectionScore(stepsDone:boolean,speedPoints:number){return (stepsDone?6:0)+Math.min(4,Math.floor(Math.max(0,speedPoints)/4))}

// Colors shared by the graph, sliders and equations
export const lessonColors={parent:'#245ecb',child:'#b84d13',k:'#1f8a4c',h:'#7a3fb0',a:'#c07a00'}
const c=(color:string,tex:string)=>`\\textcolor{${color}}{${tex}}`
function familyTex(f:ExplorerFamily,input='x'){const simple=input==='x';return f==='constant'?'1':f==='linear'?input:f==='absolute'?`\\left|${input}\\right|`:f==='quadratic'?(simple?'x^2':`\\left(${input}\\right)^2`):f==='cubic'?(simple?'x^3':`\\left(${input}\\right)^3`):f==='squareRoot'?`\\sqrt{${input}}`:`\\frac{1}{${input}}`}
const kPart=(k:number)=>k===0?'':`${k>0?'+':'-'}${c(lessonColors.k,String(Math.abs(k)))}`
/** Color-coded lines for the k section: parent, model, your values, equation. f and the parent rule are blue, g brown-red, k green. */
export function kLines(f:ExplorerFamily,k:number){
 const g=c(lessonColors.child,'g(x)'),fx=c(lessonColors.parent,'f(x)')
 const body=f==='constant'?(k===0?c(lessonColors.parent,'1'):`${c(lessonColors.parent,'1')}${kPart(k)}`):`${c(lessonColors.parent,familyTex(f))}${kPart(k)}`
 return {parent:`${fx}=${c(lessonColors.parent,familyTex(f))}`,model:`${g}=${fx}+${c(lessonColors.k,'k')}`,values:`${g}=${fx}${kPart(k)}`,equation:`${g}=${body}`}
}
export const familyNames:Record<ExplorerFamily,string>={constant:'Constant',linear:'Linear',absolute:'Absolute value',quadratic:'Quadratic',cubic:'Cubic',squareRoot:'Square root',rational:'Rational'}
export const plainEquation=(f:ExplorerFamily,k:number)=>`g(x) = ${f==='constant'?numberLabel(1+k):`${f==='linear'?'x':f==='absolute'?'|x|':'x²'}${k===0?'':k>0?` + ${k}`:` − ${-k}`}`}`

export type Choice={id:string;tex?:string;text?:string}
export type LessonQuestion={id:string;prompt:string;promptTex?:string;target?:{k:number};choices:Choice[];answer:string;explain:string}
const pick=<T,>(rng:()=>number,list:readonly T[])=>list[Math.floor(rng()*list.length)]
function shuffle<T>(rng:()=>number,list:T[]){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const units=(n:number)=>`${n} ${n===1?'unit':'units'}`
const minus=(n:number)=>n<0?`−${-n}`:String(n)

/** Each student's own pair: one positive and one negative k. Both must be right on the first try. */
export function kPair(f:ExplorerFamily,round:number,rng:()=>number=Math.random):LessonQuestion[]{
 const up=1+Math.floor(rng()*6),down=-(1+Math.floor(rng()*6))
 return [up,down].map((k,i)=>{
  const n=Math.abs(k),answer=`Every point moves ${k>0?'up':'down'} ${units(n)}`
  return {id:`r${round}-q${i+1}`,prompt:`Question ${i+1}: Move the green k slider to ${minus(k)}. On your guide, write the values and equation lines for k = ${minus(k)}. How do the points of g compare with the points of f?`,target:{k},
   choices:shuffle(rng,['up','down','right','left'].map(d=>({id:`Every point moves ${d} ${units(n)}`,text:`Every point moves ${d} ${units(n)}`}))),answer,
   explain:`k = ${minus(k)} is added to every output, so every y-value changes by ${minus(k)}: the graph moves ${k>0?'up':'down'} ${units(n)}.`}
 })
}

// Speed round and warm-ups: parent dashed blue, g = f(x) + k solid; name the family, then pick the equation
export type SpeedGraph={id:string;family:ExplorerFamily;k:number;familyChoices:ExplorerFamily[];equationChoices:Choice[];answer:string}
export const speedFamilies:ExplorerFamily[]=['constant','linear','absolute','quadratic']
function eqTex(f:ExplorerFamily,k:number,h=0){const inside=h===0?'x':h>0?`x-${h}`:`x+${-h}`;const base=f==='constant'?'':familyTex(f,inside);if(f==='constant')return `g(x)=${numberLabel(1+k).replace('−','-')}`;return `g(x)=${base}${k===0?'':k>0?`+${k}`:`-${-k}`}`}
/** Equation choices: 2 (±k), then 3, then 4 with horizontal look-alikes; constant and linear use only distinct, unambiguous choices. */
export function equationChoices(f:ExplorerFamily,k:number,count:2|3|4,rng:()=>number):Choice[]{
 const answer=eqTex(f,k),n=Math.abs(k),options=[eqTex(f,-k)]
 if(f==='absolute'||f==='quadratic')options.push(eqTex(f,0,k>0?-n:n),eqTex(f,0,k>0?n:-n))
 else if(f==='linear')options.push(eqTex(f,k+(k>0?1:-1)),eqTex(f,2*k))
 else options.push(eqTex(f,k>0?k+1:k-1),`g(x)=${k}`)
 const unique=[...new Set(options.filter(o=>o!==answer))].slice(0,count-1)
 return shuffle(rng,[answer,...unique]).map(tex=>({id:tex,tex}))
}
export function speedGraph(id:string,index:number,rng:()=>number,options:{family?:ExplorerFamily;sign?:1|-1;count?:2|3|4}={}):SpeedGraph{
 const family=options.family??pick(rng,speedFamilies),k=(options.sign??(rng()<.5?1:-1))*(1+Math.floor(rng()*5))
 const count=options.count??(index<2?2:index<4?3:4)
 return {id,family,k,familyChoices:[...speedFamilies],equationChoices:equationChoices(family,k,count,rng),answer:eqTex(family,k)}
}
/** Warm-up 1 uses the student's own parent; warm-up 2 uses the other one, translated down. Both show four choices. */
export function warmUp(which:1|2,ownFamily:ExplorerFamily,rng:()=>number):SpeedGraph{
 const other:ExplorerFamily=ownFamily==='quadratic'?'absolute':'quadratic'
 return speedGraph(`warm${which}-${Math.floor(rng()*1e9)}`,9,rng,{family:which===1?ownFamily:other,sign:which===1?1:-1,count:4})
}

/** Closing questions: the rule, a numeric example, and test-style items (linear, constant, writing g from a non-parent f, families). */
/** Plain-text form of a TeX linear rule: -2x+5 → −2x + 5 */
const spaced=(t:string)=>t.replace(/-/g,' − ').replace(/\+/g,' + ').replace(/^ − /,'−')
export function kClosing(rng:()=>number=Math.random):LessonQuestion[]{
 const six=2+Math.floor(rng()*6),five=2+Math.floor(rng()*6),down=2+Math.floor(rng()*5),c0=-(1+Math.floor(rng()*4)),m=pick(rng,[-3,-2,2,3]),b=pick(rng,[-4,2,5]),up=1+Math.floor(rng()*4),constant=pick(rng,[-6,4,8,9])
 const lin=(mm:number,bb:number)=>`${mm===1?'':mm===-1?'-':mm}x${bb===0?'':bb>0?`+${bb}`:`-${-bb}`}`
 const qs:LessonQuestion[]=[
  {id:'c1',prompt:'g(x) = f(x) + k is a…',promptTex:'g(x)=f(x)+k',choices:shuffle(rng,['vertical translation of f(x) by k units (up when k > 0, down when k < 0)','horizontal translation of f(x) by k units','vertical stretch of f(x) by a factor of k','reflection of f(x) in the x-axis']).map(t=>({id:t,text:t})),answer:'vertical translation of f(x) by k units (up when k > 0, down when k < 0)',explain:'Adding k outside f changes every output by k, so the graph slides up or down.'},
  {id:'c2',prompt:`g(x) = f(x) − ${six} is a…`,promptTex:`g(x)=f(x)-${six}`,choices:shuffle(rng,[`translation down ${units(six)}`,`translation up ${units(six)}`,`translation right ${units(six)}`,`translation left ${units(six)}`]).map(t=>({id:t,text:t})),answer:`translation down ${units(six)}`,explain:`Subtracting ${six} outside f lowers every y-value by ${six}.`},
  {id:'c3',prompt:`The graph of g(x) = x − ${five} can be described as a…`,promptTex:`g(x)=x-${five}`,choices:shuffle(rng,[`vertical translation ${units(five)} down of the graph of the parent function`,`vertical translation ${units(five)} up of the graph of the parent function`,`horizontal translation ${units(five)} left of the graph of the parent function`,`horizontal stretch by a factor of ${five}`]).map(t=>({id:t,text:t})),answer:`vertical translation ${units(five)} down of the graph of the parent function`,explain:`g(x) = x − ${five} is f(x) = x with ${five} subtracted outside: k = −${five}.`},
  {id:'c4',prompt:`The graph of g(x) = ${minus(c0)} compared with its parent function f(x) = 1 is a…`,promptTex:`g(x)=${c0}`,choices:shuffle(rng,[`vertical translation ${units(1-c0)} down`,`vertical translation ${units(1-c0)} up`,`vertical translation ${units(-c0)} down`,`horizontal translation ${units(-c0)} left`]).map(t=>({id:t,text:t})),answer:`vertical translation ${units(1-c0)} down`,explain:`The constant parent is y = 1. From 1 down to ${minus(c0)} is ${1-c0} units, so k = ${minus(c0-1)}.`},
  {id:'c5',prompt:`Let f(x) = ${spaced(lin(m,b))}. Which function g is a translation ${units(up)} up from the graph of f?`,promptTex:`f(x)=${lin(m,b)}`,choices:shuffle(rng,[`g(x)=${lin(m,b+up)}`,`g(x)=${lin(m,b-up)}`,`g(x)=${m}(x-${up})${b>0?`+${b}`:`-${-b}`}`,`g(x)=${m}(x+${up})${b>0?`+${b}`:`-${-b}`}`]).map(t=>({id:t,tex:t})),answer:`g(x)=${lin(m,b+up)}`,explain:`Add ${up} to the whole function: g(x) = f(x) + ${up} = ${spaced(lin(m,b))} + ${up} = ${spaced(lin(m,b+up))}.`},
  {id:'c6',prompt:`Identify the function family to which f(x) = ${minus(constant)} belongs.`,promptTex:`f(x)=${constant}`,choices:['Constant','Linear','Absolute value','Quadratic'].map(t=>({id:t,text:t})),answer:'Constant',explain:`f(x) = ${minus(constant)} has no x: every output is ${minus(constant)}, a horizontal line. That is the constant family.`},
 ]
 return qs
}
export const kSteps=['ready','plot','record-parent','reveal','pair','paper','speed-intro','warmup','speed','speed-done','closing','summary','checkpoint'] as const
export type KStep=typeof kSteps[number]
// Helpers used by tests
export const parentValue=(f:ExplorerFamily,x:number)=>parentY(f,x)
